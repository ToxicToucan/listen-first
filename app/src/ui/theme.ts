/** The theme in use, with what is worked out from its colors, and the sizes that all themes share. */

import { useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';

import { getDesk, subscribeDesk } from '@/state/desk';

import { palettes, type Palette, type ThemeId } from './palettes';

export type Theme = Palette & {
  /** Titles on the background, and titles on a surface. */
  pageTitle: string;
  heading: string;
  /** Title in the bar of the main box. */
  barTitle: string;
  /** Quiet words behind the keys for listening. */
  onBarMuted: string;
  /** The light: behind the sentence that is read, and behind the word that is said. */
  lit: string;
  onLit: string;
  word: string;
  onWord: string;
  /** Words that belong together in two languages, on a surface. */
  phrases: string[];
  /** The light behind a phrase that is said, in both languages. Its color stays readable. */
  phraseLit: string;
  /** What comes from the player's own deck, behind the same words as `onBar`. */
  onBarDeck: string;
};
export type ThemeChoice = ThemeId | 'auto';
export const themeIds = Object.keys(palettes) as ThemeId[];

const channels = (color: string) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

/** How well two colors can be told apart, from 1 to 21. Words need 4.5. */
export function contrast(one: string, other: string): number {
  const [dark, light] = [one, other]
    .map((color) => {
      const [r, g, b] = channels(color).map((value) => {
        const part = value / 255;
        return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    })
    .sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

const mix = (one: string, other: string, share: number) => {
  const others = channels(other);
  const mixed = channels(one).map((value, at) => Math.round(value * (1 - share) + others[at] * share));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
};

/** Orange, blue, green, pink, violet, teal and gold. An eighth looked too much like one of these. */
const hues = ['#d2620a', '#1f78c8', '#2f8f3a', '#c93a7c', '#7d55d0', '#00908c', '#9a8200'];
/** They are made darker or lighter until they can be read on this background. */
export const phrasesOn = (surface: string): string[] => {
  const end = contrast('#000000', surface) > contrast('#ffffff', surface) ? '#000000' : '#ffffff';
  return hues.map((hue) => readable(hue, surface, end));
};
function readable(hue: string, surface: string, end: string): string {
  let share = 0;
  while (contrast(mix(hue, end, share), surface) < 4.6 && share < 0.9) share += 0.04;
  return mix(hue, end, share);
}

/** How far apart two colors are, from 0 to 441. */
export const distance = (one: string, other: string): number =>
  Math.hypot(...channels(one).map((value, at) => value - channels(other)[at]));
/** Teal, brown and red, for the words of a deck in their popup. The one that stands out most is taken. */
const deckHues = ['#0b8a8f', '#8a6414', '#c22f2f'];
function deckOn({ bar, onBar }: Palette): string {
  const end = contrast('#000000', bar) > contrast('#ffffff', bar) ? '#000000' : '#ffffff';
  const all = deckHues.map((hue) => readable(hue, bar, end));
  return all.find((color) => distance(color, onBar) >= 90) ?? all[0];
}

/** The sentence gets a breath of the accent. The word gets all of it, or a stronger color where that is too faint. */
function finish(palette: Palette): Theme {
  const { surface, background, title, text, accent, onAccent, selected, onSelected, bar } = palette;
  const lit = mix(surface, accent, 0.26);
  const isClear = contrast(accent, lit) >= 2.5;
  const under = palette.isSolid ? palette.stripe : palette.header;
  const phrases = phrasesOn(surface);
  let share = 0.45;
  while (share > 0.14 && phrases.some((color) => contrast(color, mix(surface, accent, share)) < 3.2))
    share -= 0.03;
  const reads = (color: string, on: string, other: string) => (contrast(color, on) >= 4.5 ? color : other);
  return {
    ...palette,
    pageTitle: reads(title, background, palette.onBackground),
    heading: reads(title, surface, text),
    barTitle: contrast(title, under) >= 3 ? title : palette.onHeader,
    onBarMuted: reads(palette.muted, bar, palette.onBar),
    lit,
    onLit: text,
    word: isClear ? accent : selected,
    onWord: isClear ? onAccent : onSelected,
    phrases,
    phraseLit: mix(surface, accent, share),
    onBarDeck: deckOn(palette),
  };
}
export const themes = Object.fromEntries(themeIds.map((id) => [id, finish(palettes[id])])) as Record<
  ThemeId,
  Theme
>;

/** `auto` follows the iPhone, and so does the name of a theme that is gone. */
export const resolveTheme = (choice: string, phoneIsDark: boolean): Theme =>
  themes[themeIds.find((id) => id === choice) ?? (phoneIsDark ? 'midnight' : 'beige')];
export const choiceName = (choice: string) =>
  palettes[themeIds.find((id) => id === choice)!]?.name ?? 'Match iPhone';

export function useTheme(): Theme {
  const phoneIsDark = useColorScheme() !== 'light';
  const choice = useSyncExternalStore(subscribeDesk, () => getDesk().theme);
  return resolveTheme(choice, phoneIsDark);
}

const lineOf = ({ isHeavy }: Theme) => (isHeavy ? 3 : 2);

/** Edges of something that stands out, or is pressed in. */
function edges(theme: Theme, isIn: boolean, line: string) {
  const { bevel } = theme;
  if (!bevel) return { borderColor: line, borderWidth: lineOf(theme) };
  const [first, last] = isIn ? [bevel.dark, bevel.light] : [bevel.light, bevel.dark];
  return {
    borderWidth: 2,
    borderTopColor: first,
    borderLeftColor: first,
    borderBottomColor: last,
    borderRightColor: last,
  };
}
export const keyLook = (theme: Theme, isPressed = false) => ({
  ...edges(theme, isPressed, theme.edge),
  ...(theme.keyShadow && {
    boxShadow: isPressed ? 'none' : `2px 2px 0 ${theme.keyShadow}`,
    ...(isPressed && { transform: [{ translateX: 2 }, { translateY: 2 }] }),
  }),
  ...(isPressed && !theme.keyShadow && !theme.bevel && { opacity: 0.6 }),
});
export const boxLook = (theme: Theme, isMain = false) => {
  const depth = theme.isHeavy ? 5 : 3;
  return {
    backgroundColor: theme.surface,
    ...edges(theme, false, isMain ? theme.mainLine : theme.line),
    ...(!theme.bevel && { boxShadow: `${depth}px ${depth}px 0 ${theme.shadow}` }),
  };
};

/** The pixel font is sharp only at multiples of 11 halves. */
export const fonts = { head: 'DepartureMono', body: 'PlexMono', sounds: 'Sounds' } as const;
export const gap = { sm: 8, md: 12, lg: 18 } as const;
/** Longer lines are hard to read. */
export const widestText = 640;
