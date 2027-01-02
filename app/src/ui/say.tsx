/** What a lesson is made of: a French sentence with its literal and its usual English and a speaker, and a remark set apart. */

import { StyleSheet, View } from 'react-native';

import { Key, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';

type SayProps = { french: string; literal: string; english: string; onHear: (french: string) => void };

/** The literal line is left out where it says the same. */
export function Say({ french, literal, english, onHear }: SayProps) {
  const theme = useTheme();
  return (
    <View style={styles.say}>
      <View style={styles.grow}>
        <Words color={theme.heading}>{french}</Words>
        {literal !== '' && literal !== english && (
          <Words kind="small" color={theme.muted}>
            {literal}
          </Words>
        )}
        <Words>{english}</Words>
      </View>
      <Key icon="speaker" says={`Hear ${french}`} onPress={() => onHear(french)} />
    </View>
  );
}

/** Set apart by a line, so it is found at a glance. */
export function Aside({ name, text }: { name: string; text: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.aside, { borderColor: theme.accent }]}>
      <Words kind="small" color={theme.muted}>
        {name}
      </Words>
      <Words>{text}</Words>
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  aside: { borderLeftWidth: 4, paddingLeft: gap.md },
  say: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
});
