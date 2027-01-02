/** Signs for sounds, as in /bɔ̃ʒuʁ/, in a font that has them all and puts the wave on the right letter. */

import { Text, type TextProps } from 'react-native';

import { fonts, useTheme } from './theme';

export function Signs({ style, ...rest }: TextProps) {
  const theme = useTheme();
  return (
    <Text
      {...rest}
      style={[{ fontFamily: fonts.sounds, fontSize: 16, lineHeight: 23, color: theme.accent }, style]}
    />
  );
}
