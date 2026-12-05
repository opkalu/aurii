export const DEFAULT_AVATARS = [
  { id: 'moss-sprout', label: 'Moss sprout', path: '/assets/avatars/moss-sprout.svg' },
  { id: 'hearth-lantern', label: 'Hearth lantern', path: '/assets/avatars/hearth-lantern.svg' },
  { id: 'river-pebble', label: 'River pebble', path: '/assets/avatars/river-pebble.svg' },
  { id: 'pine-cone', label: 'Pine cone', path: '/assets/avatars/pine-cone.svg' },
  { id: 'night-owl', label: 'Night owl', path: '/assets/avatars/night-owl.svg' },
  { id: 'field-fox', label: 'Field fox', path: '/assets/avatars/field-fox.svg' },
  { id: 'teacup-steam', label: 'Teacup steam', path: '/assets/avatars/teacup-steam.svg' },
  { id: 'crescent-hill', label: 'Crescent hill', path: '/assets/avatars/crescent-hill.svg' },
  { id: 'pressed-fern', label: 'Pressed fern', path: '/assets/avatars/pressed-fern.svg' },
  { id: 'compass-rose', label: 'Compass rose', path: '/assets/avatars/compass-rose.svg' },
  { id: 'acorn-cap', label: 'Acorn cap', path: '/assets/avatars/acorn-cap.svg' },
  { id: 'nyri-badge', label: 'Nyri badge', path: '/assets/avatars/nyri-badge.svg' },
] as const;

export type DefaultAvatarId = (typeof DEFAULT_AVATARS)[number]['id'];
