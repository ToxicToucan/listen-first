/** One verb in all its tenses, each form with its sound and its English. Without a verb, one can be asked for. */

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { baseIn } from '@/domain/known';
import { linesIn } from '@/domain/text';
import { alike, verbOf, verbTable, withSelf, type Verb } from '@/domain/verbs';
import { soundOfForm, soundOfWord } from '@/domain/word-sounds';
import { openBooks } from '@/state/browsing';
import { narrator } from '@/state/desk';
import { readStudy } from '@/state/study';
import { Field } from '@/ui/field';
import { WordLine } from '@/ui/lesson-parts';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useNarrationPart } from '@/ui/use-desk';
import { useBrowsing, useStudy } from '@/ui/use-store';

const sample = 'verb';
const most =
  'être avoir aller faire pouvoir vouloir devoir savoir dire venir voir prendre mettre parler finir'.split(
    ' ',
  );
const open = (verb: string) => router.setParams({ verb });

export default function VerbPage() {
  const { verb: asked } = useLocalSearchParams<{ verb?: string }>();
  const { books } = useBrowsing();
  useEffect(() => {
    void openBooks();
    void readStudy();
    return () => narrator.hush();
  }, []);
  const table = useMemo(() => (asked && books ? verbTable(asked, books.dictionary) : null), [asked, books]);
  return (
    <Page title={table ? table.verb : 'Verbs'}>
      {table && <Table key={table.verb} table={table} />}
      <Finder key={`find ${asked}`} isFirst={!table} />
    </Page>
  );
}

/** Any form finds its verb: "mange" opens "manger". */
function Finder({ isFirst }: { isFirst: boolean }) {
  const theme = useTheme();
  const { books } = useBrowsing();
  const { words: kept } = useStudy();
  const [text, setText] = useState('');
  const found = useMemo(
    () => (books && text.trim() ? verbOf(text.trim(), books.dictionary) : null),
    [books, text],
  );
  const own = useMemo(() => {
    if (!books) return [];
    const bases = kept
      .filter(({ isSentence }) => !isSentence)
      .map((word) => baseIn(word, books.dictionary))
      .filter((base) => books.dictionary.of(base)[0]?.kind === 'v' && verbTable(base, books.dictionary));
    return [...new Set(bases)].slice(0, 15);
  }, [books, kept]);
  const keysOf = (verbs: string[]) => (
    <View style={styles.keys}>
      {verbs.map((verb) => (
        <Key key={verb} label={verb} onPress={() => open(verb)} />
      ))}
    </View>
  );
  return (
    <Box title={isFirst ? 'Find a verb' : 'Another verb'} isMain={isFirst}>
      <View style={styles.inside}>
        <Field
          label="A verb in any form, such as “mange”"
          value={text}
          onChangeText={setText}
          onSubmitEditing={() => found && open(found)}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {found && <Key label={found} isMain onPress={() => open(found)} />}
        {text.trim() !== '' && !found && books && (
          <Words color={theme.muted}>No verb like that, or one whose forms aren’t sure.</Words>
        )}
        {own.length > 0 && (
          <>
            <Words kind="small" color={theme.muted}>
              In my words
            </Words>
            {keysOf(own)}
          </>
        )}
        {isFirst && (
          <>
            <Words kind="small" color={theme.muted}>
              The most used
            </Words>
            {keysOf(most)}
          </>
        )}
      </View>
    </Box>
  );
}

/** One tense at a time, so there is no long way to scroll. */
function Table({ table: { verb, meaning, tenses } }: { table: Verb }) {
  const theme = useTheme();
  const { books } = useBrowsing();
  const other = withSelf(verb);
  const [picked, setPicked] = useState('now');
  const tense = tenses.find(({ id }) => id === picked) ?? tenses[0];
  const at = useNarrationPart((now) => (now.sample === sample ? now.sampleLine : -1));
  const lines = useMemo(
    () => tense.rows.map(({ who, form }) => ({ ...linesIn(who + form, 'fr', sample)[0], rest: 0.5 })),
    [tense],
  );
  const sounds = useMemo(() => {
    const list = books?.sounds;
    if (!list) return new Map<string, string>();
    // The forms of one tense ask for the same words again and again, and the list is long.
    const asked = new Map<string, string | null>();
    const known = (word: string) => {
      if (!asked.has(word)) asked.set(word, soundOfWord(list, word, 'v'));
      return asked.get(word) ?? null;
    };
    return new Map(
      tense.rows.flatMap(({ form }) => {
        const signs = form.split(' ').map((word) => soundOfForm(list, word, known));
        return signs.includes(null) ? [] : [[form, signs.join(' ')] as const];
      }),
    );
  }, [books, tense]);
  const same = alike(tense.rows, (form) => sounds.get(form) ?? null);
  const hear = (from: number, isAll: boolean) =>
    narrator.previewFrom(sample, from, (line) => (isAll || line === from ? (lines[line] ?? null) : null));
  return (
    <>
      {(meaning || other) && (
        <View style={styles.meaning}>
          <Words color={theme.onBackground} style={styles.grow}>
            {meaning}
          </Words>
          {other && <Key label={other} says={`All tenses of ${other}`} onPress={() => open(other)} />}
        </View>
      )}
      <View style={styles.keys}>
        {tenses.map(({ id, name, french }) => (
          <Key
            key={id}
            label={name}
            says={`${name}, ${french}`}
            isOn={id === tense.id}
            onPress={() => {
              narrator.hush();
              setPicked(id);
            }}
            style={styles.key}
          />
        ))}
      </View>
      <Box
        title={`${tense.name} · ${tense.french}`}
        isMain
        right={
          <Key
            icon={at >= 0 ? 'pause' : 'play'}
            says={at >= 0 ? 'Stop' : `Hear all of ${verb}, ${tense.french}`}
            onPress={() => (at >= 0 ? narrator.hush() : hear(0, true))}
          />
        }>
        <View style={styles.inside}>
          <Words>{tense.use}</Words>
          <View>
            {tense.rows.map(({ who, form, english }, row) => (
              <WordLine
                key={who + form}
                french={who + form}
                english={english ?? ''}
                signs={sounds.get(form) ?? null}
                lit={at === row ? 'french' : null}
                onPress={() => hear(row, false)}
              />
            ))}
          </View>
          {same.length > 1 && (
            <Words color={theme.muted}>
              {`The verb sounds the same with ${same.slice(0, -1).join(', ')} and ${same.at(-1)}.`}
            </Words>
          )}
          {tense.note && <Words>{tense.note}</Words>}
        </View>
      </Box>
    </>
  );
}

const styles = StyleSheet.create({
  inside: { padding: gap.md, gap: gap.md },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.sm },
  key: { flexGrow: 1 },
  grow: { flex: 1 },
  meaning: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
});
