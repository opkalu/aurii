import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getSupabaseClient } from '@/integrations/supabase/client';
import type {
  ProfileRow,
  ProfileVisibility,
  PublicProfileLookupResult,
  ReducedMotionOverride,
  UserSettingsRow,
} from '@/integrations/supabase/database.types';
import { useAuth } from '@/features/auth';
import {
  DEFAULT_HOME_LAYOUT,
  homeLayoutSchema,
  type HomeLayoutConfig,
} from '@/shared/validation/identity';
import { prepareAvatarUpload } from './avatarUpload';

export const profileKeys = {
  profile: (userId: string) => ['profile', userId] as const,
  settings: (userId: string) => ['user_settings', userId] as const,
};

function normalizeHomeLayout(raw: unknown): HomeLayoutConfig {
  const parsed = homeLayoutSchema.safeParse(raw);
  return parsed.success ? parsed.data : DEFAULT_HOME_LAYOUT;
}

export function useProfileQuery() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: profileKeys.profile(user?.id ?? 'anon'),
    enabled: Boolean(user && supabase),
    queryFn: async (): Promise<ProfileRow> => {
      if (!user || !supabase) {
        throw new Error('Authentication required');
      }
      const { data, error } = await supabase
        .from('profiles')
        .select(
          'id, auri_id, username, display_name, avatar_id, avatar_url, visibility, allow_auri_id_lookup, username_updated_at, created_at, updated_at',
        )
        .eq('id', user.id)
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return data;
    },
  });
}

export function useUserSettingsQuery() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: profileKeys.settings(user?.id ?? 'anon'),
    enabled: Boolean(user && supabase),
    queryFn: async (): Promise<UserSettingsRow> => {
      if (!user || !supabase) {
        throw new Error('Authentication required');
      }
      const { data, error } = await supabase
        .from('user_settings')
        .select(
          'user_id, timezone, week_start, sound_enabled, reduced_motion_override, notifications_enabled, home_layout, created_at, updated_at',
        )
        .eq('user_id', user.id)
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return {
        ...data,
        home_layout: normalizeHomeLayout(data.home_layout),
      };
    },
  });
}

export function useUpdateProfileMutation() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patch: {
      display_name?: string;
      avatar_id?: string | null;
      avatar_url?: string | null;
      visibility?: ProfileVisibility;
      allow_auri_id_lookup?: boolean;
    }) => {
      if (!user || !supabase) {
        throw new Error('Authentication required');
      }
      const { data, error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', user.id)
        .select(
          'id, auri_id, username, display_name, avatar_id, avatar_url, visibility, allow_auri_id_lookup, username_updated_at, created_at, updated_at',
        )
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return data;
    },
    onMutate: async (patch) => {
      if (!user) return undefined;
      const key = profileKeys.profile(user.id);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<ProfileRow>(key);
      if (previous) {
        queryClient.setQueryData<ProfileRow>(key, { ...previous, ...patch });
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (user && context?.previous) {
        queryClient.setQueryData(profileKeys.profile(user.id), context.previous);
      }
    },
    onSuccess: (updated) => {
      if (user) {
        queryClient.setQueryData(profileKeys.profile(user.id), updated);
      }
    },
  });
}

export function useUpdateUsernameMutation() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (username: string) => {
      if (!user || !supabase) {
        throw new Error('Authentication required');
      }
      const { data, error } = await supabase.rpc('update_username', {
        p_username: username,
      });
      if (error) {
        throw new Error(error.message);
      }
      return data;
    },
    onSuccess: (nextUsername) => {
      if (!user) return;
      const key = profileKeys.profile(user.id);
      const current = queryClient.getQueryData<ProfileRow>(key);
      if (current) {
        queryClient.setQueryData<ProfileRow>(key, {
          ...current,
          username: nextUsername,
          username_updated_at: new Date().toISOString(),
        });
      }
    },
  });
}

export function useUploadAvatarMutation() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      if (!user || !supabase) {
        throw new Error('Authentication required');
      }
      const { blob, ext, contentType } = await prepareAvatarUpload(file);
      const objectPath = `${user.id}/avatar.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(objectPath, blob, {
          upsert: true,
          contentType,
          cacheControl: '3600',
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(objectPath);
      const cacheBustedUrl = `${urlData.publicUrl}?v=${String(Date.now())}`;

      const { data, error: profileError } = await supabase
        .from('profiles')
        .update({ avatar_url: cacheBustedUrl })
        .eq('id', user.id)
        .select(
          'id, auri_id, username, display_name, avatar_id, avatar_url, visibility, allow_auri_id_lookup, username_updated_at, created_at, updated_at',
        )
        .single();

      if (profileError) {
        throw new Error(profileError.message);
      }
      return data;
    },
    onSuccess: (updated) => {
      if (user) {
        queryClient.setQueryData(profileKeys.profile(user.id), updated);
      }
    },
  });
}

export function useUpdateUserSettingsMutation() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (patch: {
      timezone?: string;
      week_start?: number;
      sound_enabled?: boolean;
      reduced_motion_override?: ReducedMotionOverride;
      notifications_enabled?: boolean;
    }) => {
      if (!user || !supabase) {
        throw new Error('Authentication required');
      }
      const { data, error } = await supabase
        .from('user_settings')
        .update(patch)
        .eq('user_id', user.id)
        .select(
          'user_id, timezone, week_start, sound_enabled, reduced_motion_override, notifications_enabled, home_layout, created_at, updated_at',
        )
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return { ...data, home_layout: normalizeHomeLayout(data.home_layout) };
    },
    onMutate: async (patch) => {
      if (!user) return undefined;
      const key = profileKeys.settings(user.id);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<UserSettingsRow>(key);
      if (previous) {
        queryClient.setQueryData<UserSettingsRow>(key, { ...previous, ...patch });
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (user && context?.previous) {
        queryClient.setQueryData(profileKeys.settings(user.id), context.previous);
      }
    },
    onSuccess: (updated) => {
      if (user) {
        queryClient.setQueryData(profileKeys.settings(user.id), updated);
      }
    },
  });
}

export function useUpdateHomeLayoutMutation() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (layout: HomeLayoutConfig) => {
      if (!user || !supabase) {
        throw new Error('Authentication required');
      }
      const validated = homeLayoutSchema.parse(layout);
      const { data, error } = await supabase
        .from('user_settings')
        .update({ home_layout: validated })
        .eq('user_id', user.id)
        .select(
          'user_id, timezone, week_start, sound_enabled, reduced_motion_override, notifications_enabled, home_layout, created_at, updated_at',
        )
        .single();

      if (error) {
        throw new Error(error.message);
      }
      return { ...data, home_layout: normalizeHomeLayout(data.home_layout) };
    },
    onMutate: async (layout) => {
      if (!user) return undefined;
      const key = profileKeys.settings(user.id);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<UserSettingsRow>(key);
      if (previous) {
        queryClient.setQueryData<UserSettingsRow>(key, {
          ...previous,
          home_layout: layout,
        });
      }
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (user && context?.previous) {
        queryClient.setQueryData(profileKeys.settings(user.id), context.previous);
      }
    },
    onSuccess: (updated) => {
      if (user) {
        queryClient.setQueryData(profileKeys.settings(user.id), updated);
      }
    },
  });
}

export async function lookupPublicProfile(
  query: string,
): Promise<PublicProfileLookupResult | null> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }
  const { data, error } = await supabase.rpc('lookup_public_profile', {
    p_query: query,
  });
  if (error) {
    throw new Error(error.message);
  }
  const rows = data as PublicProfileLookupResult[] | null;
  return rows && rows.length > 0 ? (rows[0] ?? null) : null;
}

export async function exportPersonalData(): Promise<Record<string, unknown>> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }
  const { data, error } = await supabase.rpc('export_my_data');
  if (error) {
    throw new Error(error.message);
  }
  return data;
}

export async function deleteAccountServerSide(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase is not configured');
  }
  const result = await supabase.functions.invoke<{ deleted: boolean }>('delete-account', {
    method: 'POST',
  });
  if (result.error) {
    const msg = result.error instanceof Error ? result.error.message : 'Could not delete account';
    throw new Error(msg);
  }
}
