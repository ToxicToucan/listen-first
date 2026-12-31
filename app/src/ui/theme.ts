/** Colors and sizes. Midnight in the dark and Beige in the light, the same as in Press Pause. */

import { useColorScheme } from 'react-native';

const midnight = {
  isDark: true,
  background: '#15151c',
  surface: '#202029',
  header: '#2c2c38',
  bar: '#202029',
  key: '#2c2c38',
  edge: '#777790',
  keyShadow: '#3b5270',
  line: '#505061',
  title: '#91bded',
  text: '#e8e6f0',
  muted: '#adabbd',
  accent: '#91bded',
  onAccent: '#15151c',
  selected: '#e8e6f0',
  onSelected: '#15151c',
  done: '#9ccf6a',
  danger: '#ff8a80',
};
export type Theme = typeof midnight;
const beige: Theme = {
  isDark: false,
  background: '#cbc3ae',
  surface: '#f3eee1',
  header: '#e0d9c7',
  bar: '#e0d9c7',
  key: '#f3eee1',
  edge: '#26221c',
  keyShadow: '#26221c',
  line: '#797365',
  title: '#26221c',
  text: '#26221c',
  muted: '#4f493d',
  accent: '#b23a24',
  onAccent: '#fff9ec',
  selected: '#26221c',
  onSelected: '#f3eee1',
  done: '#2f6b43',
  danger: '#8c2413',
};
export const useTheme = (): Theme => (useColorScheme() === 'light' ? beige : midnight);

/** The pixel font is sharp only at multiples of 11 halves. */
export const fonts = { head: 'DepartureMono', body: 'PlexMono' } as const;
export const gap = { sm: 8, md: 12, lg: 18 } as const;
/** Longer lines are hard to read. */
export const widestText = 640;
