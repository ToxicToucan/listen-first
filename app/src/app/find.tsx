/** Finds words in what is open, and lists its marks and its parts. Each is a tap away. */

import { router } from 'expo-router';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { findIn, partsOf } from '@/domain/find';
import { jumpTo, tell } from '@/state/desk';
import { dropMark, placed, sendMarks, setNote, type Placed } from '@/state/marks';
import { Field } from '@/ui/field';
import { goBack } from '@/ui/back';
import { Page } from '@/ui/page';
import { Box, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useDesk, useNarrationPart } from '@/ui/use-desk';
import { useMarks } from '@/ui/use-store';

const go = (line: number, word = 0) => {
  jumpTo(line, word);
  goBack();
};
/** So many parts show at first. */
const few = 40;

export default function Find() {
  const theme = useTheme();
  const { lines, sections, doc } = useDesk();
  const { all } = useMarks();
  const now = useNarrationPart(({ line }) => line);
  const [asked, setAsked] = useState('');
  const [isWhole, setWhole] = useState(false);
  // "Marked. Find has all marks" has done its job here, and lay over the list.
  useEffect(() => tell(null), []);
  const wanted = useDeferredValue(asked);
  const hits = useMemo(() => findIn(lines, wanted), [lines, wanted]);
  const parts = useMemo(() => partsOf(lines, sections), [lines, sections]);
  const marks = useMemo(() => placed(all, lines), [all, lines]);
  const here = parts.findLastIndex(({ line }) => line <= now);
  const isAsking = wanted.trim().length > 1;
  // In a long book the part that is read now is among those that show.
  const first = isWhole ? 0 : Math.max(0, here - 5);
  const shown = isWhole ? parts : parts.slice(first, first + few);
  return (
    <Page title="Find">
      <Field
        label="Words in this text"
        // Given back with each letter, what was typed while a long text was searched got lost.
        defaultValue=""
        onChangeText={setAsked}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {isAsking && (
        <Box
          title={
            hits.length === 0
              ? 'Not in this text'
              : `Found ${hits.length}${hits.length === 100 ? ' or more' : ''}`
          }
          isMain>
          {hits.map(({ line, word, before, found, after }, at) => (
            <Row key={at} onPress={() => go(line, word)} says={`Read from: ${before}${found}${after}`}>
              <Words style={styles.grow}>
                {before}
                <Text style={{ backgroundColor: theme.lit, color: theme.onLit }}>{found}</Text>
                {after}
              </Words>
            </Row>
          ))}
        </Box>
      )}
      {isAsking && (
        <Key
          label="Look in all texts"
          icon="search"
          onPress={() => router.push({ pathname: '/search', params: { asked: wanted.trim() } })}
        />
      )}
      {!isAsking && marks.length > 0 && (
        <Box
          title={marks.length === 1 ? 'One mark' : `${marks.length} marks`}
          right={<Key icon="send" says="Send all marks and notes" onPress={() => void sendMarks()} />}>
          {marks.map((mark) => (
            <MarkRow key={mark.id} mark={mark} />
          ))}
        </Box>
      )}
      {!isAsking && parts.length > 1 && (
        <Box title="Contents" isMain>
          {shown.map(({ line, name, page }, at) => (
            <Row key={line} onPress={() => go(line)} isOn={first + at === here} says={`Read from ${name}`}>
              <Words
                numberOfLines={2}
                style={styles.grow}
                color={first + at === here ? theme.done : theme.text}>
                {name}
              </Words>
              {page !== null && (
                <Words kind="small" color={theme.muted}>
                  {page + 1}
                </Words>
              )}
            </Row>
          ))}
          {shown.length < parts.length && (
            <View style={styles.more}>
              <Key label={`Show all ${parts.length}`} onPress={() => setWhole(true)} />
            </View>
          )}
        </Box>
      )}
      {!isAsking && parts.length < 2 && marks.length === 0 && (
        <Words color={theme.onBackgroundMuted}>
          {doc
            ? 'This text has no headings to jump to. The flag beside it marks the line you hear, and marks show up here.'
            : 'Nothing is open.'}
        </Words>
      )}
    </Page>
  );
}

function MarkRow({ mark }: { mark: Placed }) {
  const theme = useTheme();
  const [isWriting, setWriting] = useState(false);
  const [note, setText] = useState(mark.note);
  return (
    <View>
      <Row
        onPress={() => go(mark.line)}
        says={`Read from the mark: ${mark.text}`}
        side={
          <View style={styles.side}>
            <Key
              icon="pen"
              says="Write a note on it"
              isOn={isWriting}
              onPress={() => setWriting(!isWriting)}
            />
            <Key icon="bin" says="Take the mark away" onPress={() => dropMark(mark)} />
          </View>
        }>
        <View style={styles.grow}>
          <Words numberOfLines={3}>{mark.text}</Words>
          {mark.note !== '' && !isWriting && <Words color={theme.accent}>{mark.note}</Words>}
        </View>
      </Row>
      {isWriting && (
        <View style={styles.more}>
          <Field
            label="Your note"
            defaultValue={mark.note}
            onChangeText={setText}
            autoFocus
            multiline
            onBlur={() => setNote(mark.id, note)}
          />
          <Key
            label="Done"
            isMain
            onPress={() => {
              setNote(mark.id, note);
              setWriting(false);
            }}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  side: { flexDirection: 'row', gap: gap.sm, paddingRight: gap.md },
  more: { padding: gap.md, gap: gap.sm },
});
