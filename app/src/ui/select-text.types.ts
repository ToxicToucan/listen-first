/** What the native text gets. It has to look exactly like the paragraph it lies over. */

import type { ColorValue, ViewProps } from 'react-native';

export type SelectTextProps = ViewProps & {
  text: string;
  /** The name of the font inside its file. */
  font: string;
  size: number;
  lineHeight: number;
  color: ColorValue;
  tint: ColorValue;
  /** What is selected at first, by its letters. */
  start: number;
  end: number;
  /** Nothing is selected when both are the same. */
  onSelect: (event: { nativeEvent: { from: number; to: number } }) => void;
};
