/** What a lesson is made of: a French sentence with its literal and its usual English and a speaker, and a remark set apart. */

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Key, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';

type Light = { side: 'french' | 'english'; from: number; to: number };
type SayProps = {
  french: string;
  literal: string;
  english: string;
  /** The word that is said. */
  light?: Light | null;
  onHear: (french: string) => void;
};

/** The literal line is left out where it says the same. */
export function Say({ french, literal, english, light, onHear }: SayProps) {
  const theme = useTheme();
  const shown = (text: string, side: Light['side']) =>
    light?.side === side ? (
      <>
        {text.slice(0, light.from)}
        <Words color={theme.onWord} style={{ backgroundColor: theme.word }}>
          {text.slice(light.from, light.to)}
        </Words>
        {text.slice(light.to)}
      </>
    ) : (
      text
    );
  return (
    <View style={styles.say}>
      <View style={styles.grow}>
        <Words color={theme.heading}>{shown(french, 'french')}</Words>
        {literal !== '' && literal !== english && (
          <Words kind="small" color={theme.muted}>
            {literal}
          </Words>
        )}
        <Words>{shown(english, 'english')}</Words>
      </View>
      <Key icon="speaker" says={`Hear ${french}`} onPress={() => onHear(french)} />
    </View>
  );
}

/** Set apart by a line, so it is found at a glance. */
export function Aside({ name, text, children }: { name: string; text?: string; children?: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.aside, { borderColor: theme.accent }]}>
      <Words kind="small" color={theme.muted}>
        {name}
      </Words>
      {children ?? <Words>{text}</Words>}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  aside: { borderLeftWidth: 4, paddingLeft: gap.md },
  say: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
});
