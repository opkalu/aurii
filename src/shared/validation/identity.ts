import { z } from 'zod';

export const CROCKFORD_AURI_ID_REGEX = /^AURI-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;

export const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'auri',
  'nyri',
  'support',
  'help',
  'system',
  'root',
  'moderator',
  'mod',
  'staff',
  'api',
  'auth',
  'null',
  'undefined',
  'me',
  'profile',
  'settings',
  'home',
  'companion',
  'everyday',
  'play',
  'official',
]);

export const HOME_SECTION_IDS = ['rituals', 'tasks', 'focus', 'memories', 'games'] as const;
export type HomeSectionId = (typeof HOME_SECTION_IDS)[number];

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'Username must be at least 3 characters.')
  .max(20, 'Username must be at most 20 characters.')
  .regex(/^[a-z0-9_]+$/, 'Use only lowercase letters, numbers, and underscores.')
  .refine((value) => !RESERVED_USERNAMES.has(value), 'This username is reserved.');

export const displayNameSchema = z
  .string()
  .trim()
  .max(60, 'Display name must be at most 60 characters.');

export const homeLayoutSchema = z.object({
  order: z
    .array(z.enum(HOME_SECTION_IDS))
    .refine(
      (arr) => new Set(arr).size === HOME_SECTION_IDS.length && arr.length === HOME_SECTION_IDS.length,
      'Home section order must contain each section once.',
    ),
  hidden: z.array(z.enum(HOME_SECTION_IDS)),
});

export type HomeLayoutConfig = z.infer<typeof homeLayoutSchema>;

export const DEFAULT_HOME_LAYOUT: HomeLayoutConfig = {
  order: ['rituals', 'tasks', 'focus', 'memories', 'games'],
  hidden: [],
};

const emailSchema = z.string().trim().pipe(z.email('Enter a valid email address.'));

export const signInSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

export const magicLinkSchema = z.object({
  email: emailSchema,
});

export const signUpSchema = z.object({
  email: emailSchema,
  password: z
    .string()
    .min(8, 'Use at least 8 characters.')
    .max(128, 'Password is too long.'),
  displayName: displayNameSchema,
});

export const passwordChangeSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, 'Use at least 8 characters.')
      .max(128, 'Password is too long.'),
    confirmPassword: z.string(),
  })
  .refine((val) => val.newPassword === val.confirmPassword, {
    error: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const profileDetailsSchema = z.object({
  displayName: displayNameSchema,
  visibility: z.enum(['public', 'friends', 'private']),
  allowAuriIdLookup: z.boolean(),
});

export const userSettingsSchema = z.object({
  timezone: z.string().trim().min(1).max(64),
  weekStart: z.number().int().min(0).max(6),
  soundEnabled: z.boolean(),
  reducedMotionOverride: z.enum(['system', 'reduce', 'allow']),
  notificationsEnabled: z.boolean(),
});
