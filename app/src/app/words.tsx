/** The words and sentences that were kept: the ones to practice today first, and then all of them. */

import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { dueNow, type StudyWord } from '@/domain/study';
import { linesIn } from '@/domain/text';
import { dropDeck, openDeck, putFirst, setLine } from '@/state/deck';
import { narrator, tell } from '@/state/desk';
import { openBooks } from '@/state/browsing';
import { answerWord, dropWord, readStudy, sendToAnki } from '@/state/study';
import { Page } from '@/ui/page';
import { Box, Icon, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { pickFile } from '@/ui/pick';
import { deckLine } from '@/ui/translation-view';
import { useBrowsing, useDeck, useExtras, useStudy } from '@/ui/use-store';

const hear = (text: string) => narrator.preview(linesIn(text, 'fr', 'heard'));

export default function StudyWords() {
  const theme = useTheme();
  const { words: all } = useStudy();
  const { sayFirst, known: hasMarks } = useExtras();
  const toLearn = all.filter(({ isKnown }) => !isKnown);
  const words = toLearn.filter(({ isSentence }) => !isSentence);
  const sentences = toLearn.filter(({ isSentence }) => isSentence);
  const known = all.filter(({ isKnown }) => isKnown);
  const [isKnownOpen, setKnownOpen] = useState(false);
  // The day doesn't change while this page is open, so an answered word doesn't come back at once.
  const [now] = useState(Date.now);
  const due = dueNow(all, now);
  const { all: decks } = useDeck();
  const { books } = useBrowsing();
  const common = books?.basics.length ?? 0;
  useEffect(() => {
    void readStudy();
    void openDeck();
    void openBooks();
  }, []);
  return (
    <Page title="My words">
      {(sayFirst || hasMarks) && (
        <View style={[styles.keys, styles.wrap]}>
          {sayFirst && (
            <Key label="Say it first" isMain onPress={() => router.push('/say-first')} style={styles.wide} />
          )}
          {hasMarks && (
            <Key label="Words on the page" onPress={() => router.push('/known')} style={styles.wide} />
          )}
        </View>
      )}
      {toLearn.length === 0 && (
        <Words color={theme.onBackgroundMuted}>
          Nothing here yet. Open a French sentence with Translate, tap a word twice, and keep it or the whole
          sentence.
        </Words>
      )}
      {due[0] && <Card key={`${due[0].id} ${due[0].due}`} word={due[0]} left={due.length} />}
      {toLearn.length > 0 && due.length === 0 && (
        <Words color={theme.onBackground}>
          Nothing to practice right now. What you knew comes back later.
        </Words>
      )}
      {words.length > 0 && (
        <Box
          title={words.length === 1 ? 'One word' : `All ${words.length} words`}
          right={
            <Key
              label="Anki"
              says="Send all words and sentences to Anki"
              icon="send"
              onPress={() => void sendToAnki()}
            />
          }>
          {words.map((word) => (
            <WordRow key={word.id} word={word} />
          ))}
        </Box>
      )}
      {sentences.length > 0 && (
        <Box title={sentences.length === 1 ? 'One sentence' : `${sentences.length} sentences`}>
          {sentences.map((word) => (
            <WordRow key={word.id} word={word} />
          ))}
        </Box>
      )}
      {known.length > 0 && (
        <Box
          title={known.length === 1 ? 'One word you know' : `${known.length} words you know`}
          right={
            <Key
              label={isKnownOpen ? 'Hide' : 'Show'}
              says="Show the words you know"
              onPress={() => setKnownOpen(!isKnownOpen)}
            />
          }>
          {isKnownOpen && known.map((word) => <WordRow key={word.id} word={word} />)}
        </Box>
      )}
      <Box title="Verbs">
        <Row onPress={() => router.push('/verb')} says="Look up all tenses of a verb">
          <View style={styles.grow}>
            <Words>All tenses of a verb</Words>
            <Words kind="small" color={theme.muted}>
              Each form with its sound and its English. Any form finds its verb.
            </Words>
          </View>
          <Icon name="open" color={theme.muted} />
        </Row>
      </Box>
      {common > 0 && (
        <Box title="Common words">
          <Row
            onPress={() => router.push({ pathname: '/deck', params: { list: 'common' } })}
            says="Look through the common words">
            <View style={styles.grow}>
              <Words>{`Look through ${common} common words`}</Words>
              <Words kind="small" color={theme.muted}>
                Words like “un”, “se” and “que” that decks leave out. Each has a small lesson.
              </Words>
            </View>
            <Icon name="open" color={theme.muted} />
          </Row>
        </Box>
      )}
      {decks.map((deck, at) => {
        const { name, words } = deck.file;
        return (
          <Box
            key={name}
            title={name}
            right={
              <>
                {at > 0 && (
                  <Key label="First" says={`Put ${name} before the others`} onPress={() => putFirst(deck)} />
                )}
                <Key
                  icon="bin"
                  says={`Take out ${name}`}
                  onPress={() => tell(`${name} is out`, dropDeck(deck))}
                />
              </>
            }>
            <Row
              onPress={() => router.push({ pathname: '/deck', params: { list: at } })}
              says={`Look through ${name}`}>
              <View style={styles.grow}>
                <Words>{`Look through all ${words.length.toLocaleString('en')} words`}</Words>
                <Words kind="small" color={theme.muted}>
                  {at === 0
                    ? decks.length > 1
                      ? 'Comes first when both decks have a word.'
                      : 'Their cards show when you tap a word of a translation.'
                    : `Adds what ${decks[0].file.name} doesn’t have.`}
                </Words>
              </View>
              <Icon name="open" color={theme.muted} />
            </Row>
            <View style={[styles.line, { borderColor: theme.line }]}>
              <Words style={styles.grow}>
                {'Its words '}
                <Words style={deckLine(at)}>look like this</Words>
              </Words>
              <Key
                label="Off"
                says={`No line under words of ${name}`}
                isOn={!!deck.file.isPlain}
                onPress={() => setLine(deck, false)}
              />
              <Key
                label="On"
                says={`A line under words of ${name}`}
                isOn={!deck.file.isPlain}
                onPress={() => setLine(deck, true)}
              />
            </View>
          </Box>
        );
      })}
      <Box
        title={decks.length > 0 ? 'Another deck' : 'A deck from Anki'}
        right={<Key label="Add" says="Add a deck from Anki" onPress={() => void pickFile()} />}>
        {decks.length === 0 && (
          <Words color={theme.muted} style={styles.deck}>
            Export a deck from Anki as an .apkg file, and add it here. Its words get a line when you
            translate. It stays on this iPhone.
          </Words>
        )}
      </Box>
    </Page>
  );
}

function WordRow({ word }: { word: StudyWord }) {
  const theme = useTheme();
  return (
    <Row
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
        {word.isSentence ? (
          <Words color={theme.heading} style={styles.sentence}>
            {word.word}
          </Words>
        ) : (
          <>
            <Words kind="title" color={theme.heading}>
              {word.word}
            </Words>
            <Words>{word.line}</Words>
          </>
        )}
        {isOpen ? (
          <>
            <Words style={{ color: theme.done }}>{word.meaning}</Words>
            {!word.isSentence && <Words color={theme.muted}>{word.english}</Words>}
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
  line: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, padding: gap.md, borderTopWidth: 1 },
  keys: { flexDirection: 'row', gap: gap.sm },
  wrap: { flexWrap: 'wrap' },
  wide: { flexGrow: 1 },
  card: { padding: gap.md, gap: gap.md },
  sentence: { fontSize: 20, lineHeight: 30 },
  side: { paddingRight: gap.md },
});
