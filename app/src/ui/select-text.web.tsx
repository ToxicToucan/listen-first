/** In a browser the held word only gets a color, because a browser selects by itself. */

import { Text } from 'react-native';

import type { SelectTextProps } from './select-text.types';
import { fonts, useTheme } from './theme';

export function SelectText({ text, size, lineHeight, color, start, end, style }: SelectTextProps) {
  const theme = useTheme();
  return (
    <Text style={[{ fontFamily: fonts.body, fontSize: size, lineHeight, color }, style]}>
      {text.slice(0, start)}
      <Text testID="held" style={{ backgroundColor: theme.selected, color: theme.onSelected }}>
        {text.slice(start, end)}
      </Text>
      {text.slice(end)}
    </Text>
  );
}
