/**
 * Light-blue Material palette.
 * Core brand colors requested:
 *   #E3F2FD  light blue   (app background / surfaces)
 *   #2196F3  primary blue (actions, brand accent, "match")
 *   #0D47A1  navy         (text, headings, deep accent)
 * Neutrals (white) and a single functional red are derived for contrast and
 * for the "reject" affordance, which needs to read as distinct from "match".
 */
const brand = {
  lightBlue: '#E3F2FD',
  blue: '#2196F3',
  navy: '#0D47A1',
};

export const colors = {
  background: brand.lightBlue,
  card: '#FFFFFF',
  cardBorder: '#BBDEFB', // lighter tint of the primary blue
  shadow: brand.navy,

  primary: brand.blue,
  accent: brand.navy,
  onPrimary: '#FFFFFF',

  like: brand.blue, // "match" — on-brand blue
  nope: '#EF5350', // functional red for clear reject affordance

  text: brand.navy,
  textMuted: '#5B7BA6', // desaturated navy for secondary text

  avatarBg: brand.lightBlue,
  tagBg: brand.lightBlue,
  tagText: brand.navy,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  card: 24,
  pill: 999,
};
