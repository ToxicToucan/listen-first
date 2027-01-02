/** "Noun" and "feminine" as small keys. A tap says what that is, right under it. */

import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { labelsOf, termOf, type Term } from '@/domain/grammar';
import type { Entry } from '@/domain/dictionary';
import { buzz } from '@/state/buzz';

import { Key, Words } from './parts';
import { gap, useTheme } from './theme';

type Props = {
  entries: Entry[];
  /** What stands before them, such as the base form. */
  before?: string | false;
  /** The sentence that is heard now. */
  talks: string | null;
  onHear: (french: string) => void;
  /** The box with the explanation takes room from what is below it. */
  onTurn?: (isOpen: boolean) => void;
};

export function KindLabels({ entries, before, talks, onHear, onTurn }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  const { labels, isMixed } = labelsOf(entries);
  if (labels.length === 0 && !before) return null;
  const term = open ? termOf(open) : undefined;
  const turn = (name: string) => {
    buzz('pick');
    setOpen(open === name ? null : name);
    onTurn?.(open !== name);
  };
  const one = (name: string) => {
    const isOpen = open === name;
    return (
      <Pressable
        key={name}
        accessibilityRole="button"
        accessibilityLabel={name}
        accessibilityHint="Says what that is"
        accessibilityState={{ expanded: isOpen }}
        hitSlop={{ top: 8, bottom: 8, left: 3, right: 3 }}
        onPress={() => turn(name)}
        style={[styles.label, { borderColor: theme.onBarMuted }, isOpen && { backgroundColor: theme.onBar }]}>
        <Words kind="small" color={isOpen ? theme.bar : theme.onBar}>
          {name}
        </Words>
      </Pressable>
    );
  };
  const said = (text: string, key?: string) => (
    <Words key={key} kind="small" color={theme.onBarMuted}>
      {text}
    </Words>
  );
  return (
    <View style={styles.all}>
      <View style={styles.labels}>
        {before && said(before)}
        {labels.flatMap(({ kind, genders }, at) => [
          at > 0 && said('or', `or ${kind}`),
          one(kind),
          ...genders.flatMap((gender, place) => [place > 0 && said('or', `or ${gender}`), one(gender)]),
        ])}
        {isMixed && said('by meaning')}
      </View>
      {term && <TermBox term={term} talks={talks} onHear={onHear} />}
    </View>
  );
}

/** What a word of grammar means, in plain words, with French to hear. */
export function TermBox({ term, talks, onHear }: { term: Term } & Pick<Props, 'talks' | 'onHear'>) {
  const theme = useTheme();
  return (
    <View style={[styles.about, { borderColor: theme.onBarMuted }]}>
      <Words color={theme.onBar}>{term.about}</Words>
      <View style={styles.example}>
        <View style={styles.grow}>
          <Words color={theme.onBar}>{term.french}</Words>
          <Words color={theme.onBarMuted}>{term.english}</Words>
        </View>
        <Key
          icon="speaker"
          says={`Hear ${term.french}`}
          isOn={talks === term.french}
          onPress={() => onHear(term.french)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.sm },
  labels: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  label: { borderWidth: 1, paddingHorizontal: 7, paddingVertical: 2 },
  about: { borderWidth: 2, padding: gap.sm + 2, gap: gap.sm },
  example: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, paddingRight: 3 },
  grow: { flex: 1 },
});
