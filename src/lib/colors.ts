// A rotation of colors for categorizing envelopes visually (charts, accents).
// Anchored on the three brand colors (Space Cadet navy, Gargoyle Gas yellow,
// Alice Blue), extended with a few harmonious tones so 6+ categories stay
// visually distinct.
export const CATEGORY_COLORS = [
  '#192853', // space cadet (navy)
  '#FFE14E', // gargoyle gas (yellow)
  '#5B7FBF', // periwinkle
  '#3D8B7D', // teal
  '#D97757', // coral
  '#8A6FB0', // soft violet
];

export function colorForIndex(i: number): string {
  return CATEGORY_COLORS[i % CATEGORY_COLORS.length];
}

// Single flat accent used for every icon across the app (cards, modal titles,
// icon picker), so icon color no longer varies per category.
export const ICON_ACCENT = '#3E63A6';

// Interpolates n distinct shades of blue, darkest (Space Cadet navy) first,
// lightest (icy periwinkle) last. Used for the breakdown chart and its
// legend dots, where rank (biggest share first) maps to darkest shade.
export function blueShades(n: number): string[] {
  const dark = { r: 0x19, g: 0x28, b: 0x53 }; // #192853
  const light = { r: 0xb8, g: 0xd4, b: 0xee }; // #B8D4EE
  if (n <= 1) return ['#192853'];
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const r = Math.round(dark.r + (light.r - dark.r) * t);
    const g = Math.round(dark.g + (light.g - dark.g) * t);
    const b = Math.round(dark.b + (light.b - dark.b) * t);
    return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  });
}
