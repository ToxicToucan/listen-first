/** The words that were kept: the ones to practice today first, and then all of them. */

import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { dueNow, type StudyWord } from '@/domain/study';
import { linesOf } from '@/domain/text';
import { narrator } from '@/state/desk';
import { answerWord, dropWord, readStudy, sendToAnki } from '@/state/study';
import { Page } from '@/ui/page';
import { Box, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useStudy } from '@/ui/use-store';

const hear = (text: string) => {
  const [line] = linesOf([{ text, isHead: false }], 'heard');
  if (line) narrator.preview({ ...line, language: 'fr' });
};

export default function StudyWords() {
  const theme = useTheme();
  const { words } = useStudy();
  // The day doesn't change while this page is open, so an answered word doesn't come back at once.
  const [now] = useState(Date.now);
  const due = dueNow(words, now);
  useEffect(() => void readStudy(), []);
  return (
    <Page title="My words">
      {words.length === 0 && (
        <Words color={theme.onBackgroundMuted}>
          Nothing here yet. Open a French sentence with Translate, tap a word and then Keep.
        </Words>
      )}
      {due[0] && <Card key={`${due[0].id} ${due[0].due}`} word={due[0]} left={due.length} />}
      {words.length > 0 && due.length === 0 && (
        <Words color={theme.onBackground}>Nothing to practice right now. Known words come back later.</Words>
      )}
      {words.length > 0 && (
        <Box
          title={`All ${words.length}`}
          right={
            <Key label="Anki" says="Send all words to Anki" icon="send" onPress={() => void sendToAnki()} />
          }>
          {words.map((word) => (
            <Row
              key={word.id}
              onPress={() => hear(word.word)}
              says={`Hear ${word.word}, ${word.meaning}`}
              side={
                <View style={styles.side}>
                  <Key icon="bin" says={`Delete ${word.word}`} onPress={() => void dropWord(word)} />
                </View>
              }>
              <View style={styles.grow}>
                <Words>{word.word}</Words>
                <Words kind="small" color={theme.muted}>
                  {word.meaning}
                </Words>
              </View>
            </Row>
          ))}
        </Box>
      )}
    </Page>
  );
}

function Card({ word, left }: { word: StudyWord; left: number }) {
  const theme = useTheme();
  const [isOpen, setOpen] = useState(false);
  return (
    <Box
      title={`Practice, ${left} left`}
      isMain
      right={<Key icon="speaker" says="Hear the sentence" onPress={() => hear(word.line || word.word)} />}>
      <View style={styles.card}>
        <Words kind="title" color={theme.heading}>
          {word.word}
        </Words>
        <Words>{word.line}</Words>
        {isOpen ? (
          <>
            <Words style={{ color: theme.done }}>{word.meaning}</Words>
            <Words color={theme.muted}>{word.english}</Words>
            <View style={styles.keys}>
              <Key label="Not yet" onPress={() => void answerWord(word, false)} style={styles.grow} />
              <Key label="Knew it" isMain onPress={() => void answerWord(word, true)} style={styles.grow} />
            </View>
          </>
        ) : (
          <Key label="Show what it means" isMain onPress={() => setOpen(true)} />
        )}
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  keys: { flexDirection: 'row', gap: gap.sm },
  card: { padding: gap.md, gap: gap.md },
  side: { paddingRight: gap.md },
});
