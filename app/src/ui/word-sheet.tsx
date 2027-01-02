/** A small dictionary that comes up for one word: what it is, all it can mean, and what it means in this sentence. */

import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isOnCard } from '@/domain/deck';
import { bareWord, kindOf, type Entry } from '@/domain/dictionary';
import { merged } from '@/domain/merged';
import { meaningsIn, type Meaning, type Translation } from '@/domain/translation';
import { mediaOf, playCard, stopCard } from '@/state/deck';
import { narrator } from '@/state/desk';
import { isKept, keepWord } from '@/state/study';

import { Key, Words } from './parts';
import { Beside, Sheet } from './sheet';
import { gap, useTheme } from './theme';
import { useDeck, useStudy } from './use-store';

type WordSheetProps = {
  found: Translation;
  /** The word that was tapped, or null while it is closed. */
  word: Meaning | null;
  onClose: () => void;
  onHear: (text: string) => void;
  /** Reads on from this word. */
  onRead?: () => void;
};

export function WordSheet({ found, word, onClose, onHear, onRead }: WordSheetProps) {
  const insets = useSafeAreaInsets();
  // What it said stays readable while it slides away.
  const [last, setLast] = useState(word);
  if (word && word !== last) setLast(word);
  return (
    <>
      {word && <Beside onClose={onClose} />}
      <Sheet isOpen={!!word} onClose={onClose} isAtBottom>
        <View
          style={{
            paddingLeft: insets.left,
            paddingRight: insets.right,
            paddingBottom: Math.max(gap.md, insets.bottom),
          }}>
          {last && <Entries key={last.from} found={found} word={last} onHear={onHear} onRead={onRead} />}
        </View>
      </Sheet>
    </>
  );
}

function Entries({
  found,
  word,
  onHear,
  onRead,
}: {
  found: Translation;
  word: Meaning;
  onHear: (text: string) => void;
  onRead?: () => void;
}) {
  const theme = useTheme();
  const { words: kept } = useStudy();
  const most = useWindowDimensions().height * 0.42;
  const [inside, setInside] = useState(0);
  const isThere = isKept(kept, word.word);
  const { entries, own, here, short, card } = word;
  const { deck } = useDeck();
  const both = card && merged(card.meaning, entries);
  const [picture, setPicture] = useState<string | null>(null);
  useEffect(() => {
    let isHere = true;
    void mediaOf(card?.picture).then((file) => isHere && setPicture(file));
    return () => {
      isHere = false;
      stopCard();
    };
  }, [card]);
  /** What the deck has recorded comes before a voice. */
  const hear = async (text: string, what: 'sound' | 'lineSound') => {
    narrator.hush();
    if (!card || (what === 'sound' && !isOnCard(card, text)) || !(await playCard(card, what))) onHear(text);
  };
  const aboutIt = (entry: Entry) =>
    [bareWord(word.word) !== entry.base && entry.base, kindOf(entry)].filter(Boolean).join(' · ');
  // Our own list is only for words that the dictionary doesn't have.
  const alone = own.length > 0 ? own : [short];
  return (
    <View style={styles.all}>
      <View style={styles.head}>
        <Words kind="title" color={theme.onBar} numberOfLines={2} style={styles.grow}>
          {word.word}
        </Words>
        <Key icon="speaker" says={`Hear ${word.word}`} onPress={() => void hear(word.word, 'sound')} />
        <Key
          label={isThere ? 'Kept' : 'Keep'}
          says={isThere ? 'In your words' : `Keep ${word.word} in your words`}
          isDisabled={isThere}
          isMain
          onPress={() =>
            void keepWord({
              word: word.word,
              meaning: meaningsIn(word) || (here ?? short),
              line: found.french,
              english: found.english,
            })
          }
        />
      </View>
      {here && <Words color={theme.onBar}>{`In this sentence: “${here}”`}</Words>}
      <ScrollView
        style={{ maxHeight: most }}
        contentContainerStyle={styles.entries}
        // Without anything to scroll, a swipe down closes it wherever it starts.
        scrollEnabled={inside > most}
        onContentSizeChange={(_, tall) => setInside(tall)}>
        {card && both && (
          <View>
            <Words kind="small" color={theme.onBarMuted}>
              <Text style={{ color: theme.onBarDeck }}>{deck?.file.name ?? 'Your deck'}</Text>
              {both.same && ` · ${aboutIt(both.same)}`}
            </Words>
            <View style={styles.example}>
              <View style={styles.grow}>
                {both.lines.map(({ text, added }, at) => (
                  <Words key={text} color={theme.onBar}>
                    <Text style={{ color: theme.onBarDeck }}>
                      {both.lines.length > 1 ? `${at + 1}. ${text}` : text}
                    </Text>
                    {added}
                  </Words>
                ))}
                {card.forms.length > 0 && (
                  <Words kind="small" color={theme.onBarDeck}>{`Also: ${card.forms.join(', ')}`}</Words>
                )}
              </View>
              {picture && (
                <Image
                  source={{ uri: picture }}
                  resizeMode="contain"
                  accessibilityIgnoresInvertColors
                  style={[styles.picture, { borderColor: theme.onBarMuted }]}
                />
              )}
            </View>
            {!!card.line && (
              <View style={styles.example}>
                <View style={styles.grow}>
                  <Words color={theme.onBarDeck}>{card.line}</Words>
                  {!!card.english && <Words color={theme.onBarDeck}>{card.english}</Words>}
                </View>
                <Key
                  icon="speaker"
                  says="Hear the example"
                  onPress={() => void hear(card.line, 'lineSound')}
                />
              </View>
            )}
          </View>
        )}
        {(both?.rest ?? entries).map((entry) => (
          <View key={`${entry.base} ${entry.kind} ${entry.meanings[0]}`}>
            <Words kind="small" color={theme.onBarMuted}>
              {aboutIt(entry)}
            </Words>
            {entry.meanings.map((meaning, at) => (
              <Words key={meaning} color={theme.onBar}>
                {entry.meanings.length > 1 ? `${at + 1}. ${meaning}` : meaning}
              </Words>
            ))}
          </View>
        ))}
        {!card && entries.length === 0 && alone[0] !== here && alone[0] !== word.word && (
          <Words color={theme.onBar}>{alone.join(', ')}</Words>
        )}
      </ScrollView>
      {/* Beside the speaker, which only says the word, it wasn't clear which of them does what. */}
      {onRead && <Key icon="play" label="Read on from here" onPress={onRead} style={styles.read} />}
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, paddingRight: 3 },
  grow: { flex: 1 },
  example: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, paddingRight: 3 },
  picture: { width: 84, height: 84, borderWidth: 2 },
  read: { marginRight: 3, marginBottom: 3 },
  entries: { gap: gap.md, paddingBottom: gap.sm },
});
