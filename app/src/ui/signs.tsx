/** How a word sounds, as /bɔ̃ʒuʁ/ or as bohⁿ-zhoor, in a font that has them all and puts the wave on the right letter. */

import { Text, type TextProps } from 'react-native';

import { fonts, useTheme } from './theme';

export function Signs({ color, style, ...rest }: TextProps & { color?: string }) {
  const theme = useTheme();
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: fonts.sounds, fontSize: 15, lineHeight: 22, color: color ?? theme.accent },
        style,
      ]}
    />
  );
}
