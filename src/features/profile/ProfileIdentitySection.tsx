import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { ProfileRow, PublicProfileLookupResult } from '@/integrations/supabase/database.types';
import {
  Avatar,
  Button,
  DEFAULT_AVATARS,
  InlineFeedback,
  SelectInput,
  TextInput,
} from '@/shared/components';
import { CopyIcon, SearchIcon } from '@/shared/icons';
import { profileDetailsSchema, usernameSchema } from '@/shared/validation/identity';
import {
  lookupPublicProfile,
  useUpdateProfileMutation,
  useUpdateUsernameMutation,
  useUploadAvatarMutation,
} from './queries';

const usernameFormSchema = z.object({ username: usernameSchema });
type UsernameFormValues = z.infer<typeof usernameFormSchema>;
type DetailsFormValues = z.infer<typeof profileDetailsSchema>;

export function ProfileIdentitySection({ profile }: { profile: ProfileRow }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const updateProfile = useUpdateProfileMutation();
  const updateUsername = useUpdateUsernameMutation();
  const uploadAvatar = useUploadAvatarMutation();

  const [copiedId, setCopiedId] = useState(false);
  const [identityMessage, setIdentityMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null);
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResult, setLookupResult] = useState<PublicProfileLookupResult | null | undefined>(undefined);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupPending, setLookupPending] = useState(false);

  const usernameForm = useForm<UsernameFormValues>({
    resolver: zodResolver(usernameFormSchema),
    values: { username: profile.username ?? '' },
  });

  const detailsForm = useForm<DetailsFormValues>({
    resolver: zodResolver(profileDetailsSchema),
    values: {
      displayName: profile.display_name,
      visibility: profile.visibility,
      allowAuriIdLookup: profile.allow_auri_id_lookup,
    },
  });

  const handleCopyAuriId = async () => {
    try {
      await navigator.clipboard.writeText(profile.auri_id);
      setCopiedId(true);
      window.setTimeout(() => {
        setCopiedId(false);
      }, 2000);
    } catch {
      setIdentityMessage({ tone: 'danger', text: 'Clipboard access was blocked by the browser.' });
    }
  };

  const handleSelectAvatar = async (avatarId: string) => {
    setIdentityMessage(null);
    try {
      await updateProfile.mutateAsync({ avatar_id: avatarId, avatar_url: null });
      setIdentityMessage({ tone: 'success', text: 'Avatar updated.' });
    } catch (err) {
      setIdentityMessage({ tone: 'danger', text: err instanceof Error ? err.message : 'Could not update avatar.' });
    }
  };

  const handleUploadFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setIdentityMessage(null);
    try {
      await uploadAvatar.mutateAsync(file);
      setIdentityMessage({ tone: 'success', text: 'Custom profile photo uploaded.' });
    } catch (err) {
      setIdentityMessage({ tone: 'danger', text: err instanceof Error ? err.message : 'Upload failed.' });
    }
  };

  const handleUsernameSubmit = async (values: UsernameFormValues) => {
    setIdentityMessage(null);
    try {
      await updateUsername.mutateAsync(values.username);
      setIdentityMessage({ tone: 'success', text: `Username saved as @${values.username}.` });
    } catch (err) {
      setIdentityMessage({ tone: 'danger', text: err instanceof Error ? err.message : 'Could not update username.' });
    }
  };

  const handleDetailsSubmit = async (values: DetailsFormValues) => {
    setIdentityMessage(null);
    try {
      await updateProfile.mutateAsync({
        display_name: values.displayName,
        visibility: values.visibility,
        allow_auri_id_lookup: values.allowAuriIdLookup,
      });
      setIdentityMessage({ tone: 'success', text: 'Profile details and privacy saved.' });
    } catch (err) {
      setIdentityMessage({ tone: 'danger', text: err instanceof Error ? err.message : 'Could not save profile.' });
    }
  };

  const handleLookup = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = lookupQuery.trim();
    if (!q) return;
    setLookupPending(true);
    setLookupError(null);
    try {
      const res = await lookupPublicProfile(q);
      setLookupResult(res);
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : 'Lookup failed.');
    } finally {
      setLookupPending(false);
    }
  };

  return (
    <>
      {/* Summary & Avatar */}
      <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-4)' }}>
          <Avatar
            avatarId={profile.avatar_id}
            avatarUrl={profile.avatar_url}
            displayName={profile.display_name || profile.username}
            size={64}
          />
          <div style={{ display: 'grid', gap: '4px', flex: '1 1 200px' }}>
            <h2 className="auri-heading-md">
              {profile.display_name || (profile.username ? `@${profile.username}` : 'Unnamed traveler')}
            </h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-2)' }}>
              <code className="auri-tabular" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                {profile.auri_id}
              </code>
              <Button
                variant="ghost"
                onClick={() => {
                  void handleCopyAuriId();
                }}
                style={{ minHeight: '32px', padding: '2px 8px', fontSize: 'var(--text-xs)' }}
              >
                <CopyIcon size={14} />
                <span>{copiedId ? 'Copied' : 'Copy ID'}</span>
              </Button>
            </div>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif"
              className="auri-sr-only"
              aria-label="Upload custom avatar"
              onChange={(e) => {
                void handleUploadFile(e);
              }}
            />
            <Button
              variant="secondary"
              loading={uploadAvatar.isPending}
              onClick={() => {
                fileInputRef.current?.click();
              }}
            >
              {uploadAvatar.isPending ? 'Uploading…' : 'Upload photo'}
            </Button>
          </div>
        </div>

        {identityMessage ? (
          <InlineFeedback tone={identityMessage.tone}>{identityMessage.text}</InlineFeedback>
        ) : null}

        <div>
          <p className="auri-field__label" style={{ margin: '0 0 var(--space-2)' }}>
            Default AURI portraits
          </p>
          <div className="auri-avatar-grid" role="group" aria-label="Choose a default avatar">
            {DEFAULT_AVATARS.map((item) => {
              const selected = !profile.avatar_url && profile.avatar_id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={item.label}
                  aria-pressed={selected}
                  className={`auri-avatar-choice ${selected ? 'auri-avatar-choice--selected' : ''}`}
                  onClick={() => {
                    void handleSelectAvatar(item.id);
                  }}
                >
                  <img src={item.path} alt="" width={44} height={44} style={{ borderRadius: 'var(--radius-round)' }} />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Username */}
      <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
        <h2 className="auri-heading-md">Username</h2>
        <form
          onSubmit={(e) => {
            void usernameForm.handleSubmit(handleUsernameSubmit)(e);
          }}
          noValidate
          style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 'var(--space-3)' }}
        >
          <div style={{ flex: '1 1 220px' }}>
            <TextInput
              label="Username"
              hint="3–20 lowercase letters, numbers, or underscores."
              error={usernameForm.formState.errors.username?.message}
              {...usernameForm.register('username')}
            />
          </div>
          <Button type="submit" loading={updateUsername.isPending}>
            {updateUsername.isPending ? 'Saving…' : 'Save username'}
          </Button>
        </form>
      </section>

      {/* Details & Privacy */}
      <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
        <h2 className="auri-heading-md">Identity &amp; Privacy</h2>
        <form
          onSubmit={(e) => {
            void detailsForm.handleSubmit(handleDetailsSubmit)(e);
          }}
          noValidate
          style={{ display: 'grid', gap: 'var(--space-4)' }}
        >
          <TextInput
            label="Display name"
            error={detailsForm.formState.errors.displayName?.message}
            {...detailsForm.register('displayName')}
          />

          <SelectInput
            label="Profile visibility"
            hint="Controls who can find your profile via lookup."
            error={detailsForm.formState.errors.visibility?.message}
            {...detailsForm.register('visibility')}
          >
            <option value="private">Private — only visible to you</option>
            <option value="friends">Friends — discoverable by AURI ID only</option>
            <option value="public">Public — discoverable by username or AURI ID</option>
          </SelectInput>

          <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
            <input type="checkbox" {...detailsForm.register('allowAuriIdLookup')} />
            <span>Allow lookup using my public AURI ID</span>
          </label>

          <div>
            <Button type="submit" loading={updateProfile.isPending}>
              {updateProfile.isPending ? 'Saving…' : 'Save details'}
            </Button>
          </div>
        </form>
      </section>

      {/* Public Profile Lookup */}
      <section className="auri-surface" style={{ padding: 'var(--space-6)', display: 'grid', gap: 'var(--space-4)' }}>
        <h2 className="auri-heading-md">Find someone</h2>
        <form
          onSubmit={(e) => {
            void handleLookup(e);
          }}
          style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', gap: 'var(--space-3)' }}
        >
          <div style={{ flex: '1 1 220px' }}>
            <TextInput
              label="Username or AURI ID"
              placeholder="e.g. AURI-7K3M-Q9XD"
              value={lookupQuery}
              onChange={(e) => {
                setLookupQuery(e.target.value);
              }}
            />
          </div>
          <Button type="submit" variant="secondary" loading={lookupPending}>
            <SearchIcon size={16} />
            <span>{lookupPending ? 'Searching…' : 'Look up'}</span>
          </Button>
        </form>

        {lookupError ? <InlineFeedback tone="danger">{lookupError}</InlineFeedback> : null}
        {lookupResult === null ? (
          <p className="auri-text-muted" style={{ margin: 0, fontSize: 'var(--text-sm)' }}>
            No visible profile matched that username or AURI ID.
          </p>
        ) : null}
        {lookupResult ? (
          <div className="auri-row-item" style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: 'var(--space-3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <Avatar
                avatarId={lookupResult.avatar_id}
                avatarUrl={lookupResult.avatar_url}
                displayName={lookupResult.display_name || lookupResult.username}
                size={40}
              />
              <div>
                <div style={{ fontWeight: 600 }}>
                  {lookupResult.display_name || lookupResult.username || 'AURI member'}
                </div>
                <div className="auri-text-muted auri-tabular" style={{ fontSize: 'var(--text-xs)' }}>
                  {lookupResult.username ? `@${lookupResult.username} · ` : ''}
                  {lookupResult.auri_id}
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}
