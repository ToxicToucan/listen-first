/** A box to write in. */

import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { fonts, useTheme } from './theme';

export function Field({ label, style, ...rest }: TextInputProps & { label: string }) {
  const theme = useTheme();
  return (
    <TextInput
      {...rest}
      accessibilityLabel={label}
      placeholder={rest.placeholder ?? label}
      placeholderTextColor={theme.muted}
      selectionColor={theme.accent}
      style={[
        styles.field,
        { color: theme.text, backgroundColor: theme.surface, borderColor: theme.line },
        rest.multiline && styles.large,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 46,
    borderWidth: 2,
    paddingHorizontal: 10,
    paddingVertical: 9,
    fontFamily: fonts.body,
    fontSize: 17,
  },
  large: { minHeight: 92, textAlignVertical: 'top' },
});
