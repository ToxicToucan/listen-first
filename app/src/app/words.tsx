/** The words that were kept: the ones to practice today first, and then all of them. */

import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { dueNow, type StudyWord } from '@/domain/study';
import { linesIn } from '@/domain/text';
import { dropDeck, openDeck } from '@/state/deck';
import { narrator, tell } from '@/state/desk';
import { answerWord, dropWord, readStudy, sendToAnki } from '@/state/study';
import { Page } from '@/ui/page';
import { Box, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { pickFile } from '@/ui/pick';
import { useDeck, useStudy } from '@/ui/use-store';

const hear = (text: string) => narrator.preview(linesIn(text, 'fr', 'heard'));

export default function StudyWords() {
  const theme = useTheme();
  const { words } = useStudy();
  // The day doesn't change while this page is open, so an answered word doesn't come back at once.
  const [now] = useState(Date.now);
  const due = dueNow(words, now);
  const { deck } = useDeck();
  useEffect(() => {
    void readStudy();
    void openDeck();
  }, []);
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
          title={words.length === 1 ? 'One word' : `All ${words.length} words`}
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
      <Box
        title={deck ? deck.file.name : 'A deck from Anki'}
        right={
          deck ? (
            <Key
              icon="bin"
              says={`Take out ${deck.file.name}`}
              onPress={() => tell(`${deck.file.name} is out`, dropDeck())}
            />
          ) : (
            <Key label="Add" says="Add a deck from Anki" onPress={() => void pickFile()} />
          )
        }>
        <Words color={theme.muted} style={styles.deck}>
          {deck
            ? `${deck.file.words.length.toLocaleString('en')} words. They are underlined when you translate, and a tap shows the card, with its own sound and picture.`
            : 'Export a deck from Anki as an .apkg file, and add it here. Its words get a line when you translate. It stays on this iPhone.'}
        </Words>
      </Box>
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
  deck: { padding: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm },
  card: { padding: gap.md, gap: gap.md },
  side: { paddingRight: gap.md },
});
