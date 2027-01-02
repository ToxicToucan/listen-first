/** A small dictionary that comes up for one word: what it is, all it can mean, and what it means in this sentence. */

import { useEffect, useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isOnCard, plainName } from '@/domain/deck';
import { bareWord, kindOf, type Entry } from '@/domain/dictionary';
import { baseOf } from '@/domain/known';
import type { Language } from '@/domain/language';
import { merged } from '@/domain/merged';
import { briefOf, meaningsIn, type Meaning, type Translation } from '@/domain/translation';
import { mediaOf, playCard, stopCard } from '@/state/deck';
import { narrator } from '@/state/desk';
import { isKept, keepWord } from '@/state/study';

import { MarkKeys } from './mark-keys';
import { Icon, Key, Words } from './parts';
import { Beside, Sheet } from './sheet';
import { gap, useTheme } from './theme';
import { useDeck, useExtras, useStudy } from './use-store';

type WordSheetProps = {
  found: Translation;
  /** The word that was tapped, or null while it is closed. */
  word: Meaning | null;
  onClose: () => void;
  /** Which word of an expression was tapped. */
  inside?: Meaning;
  onHear: (text: string) => void;
  /** Reads on from the word that was tapped, in its language, or from another word of its expression. */
  onRead?: (from?: number) => void;
  side?: Language;
};

export function WordSheet({ word, onClose, ...rest }: WordSheetProps) {
  const insets = useSafeAreaInsets();
  // What it said stays readable while it slides away.
  const [last, setLast] = useState(word);
  if (word && word !== last) setLast(word);
  // Opened again, it starts with the whole phrase.
  const [times, setTimes] = useState({ isOpen: !!word, number: 0 });
  if (times.isOpen !== !!word) setTimes({ isOpen: !!word, number: times.number + (word ? 1 : 0) });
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
          {last && <WordCard key={`${last.from} ${times.number}`} {...rest} word={last} />}
        </View>
      </Sheet>
    </>
  );
}

type WordCardProps = Omit<WordSheetProps, 'word' | 'onClose'> & {
  word: Meaning;
  /** On a page of its own, in two parts: the word with the card of the deck, and what the dictionary has. */
  part?: Part;
};
type Part = 'card' | 'dictionary';

/** All about a word. An expression has its words under it, and a tap on one opens that. */
export function WordCard({ found, word, inside, onHear, onRead, side, part }: WordCardProps) {
  const theme = useTheme();
  const [one, setOne] = useState<Meaning | null>(null);
  return (
    <>
      {one && (
        <View style={styles.back}>
          <Key icon="back" label={word.word} says={`Back to ${word.word}`} onPress={() => setOne(null)} />
        </View>
      )}
      <Entries
        key={one ? `in ${one.from}` : 'all'}
        found={found}
        word={one ?? word}
        onHear={onHear}
        onRead={onRead && (() => onRead(one && side === 'fr' ? one.from : undefined))}
        side={side}
        part={one ? undefined : part}>
        {!one &&
          part !== 'card' &&
          word.inside.length > 0 &&
          word.inside.map((each) => {
            const { base, text } = briefOf(each);
            const isTapped = each === inside;
            return (
              <Pressable
                key={each.from}
                accessibilityRole="button"
                accessibilityLabel={`${each.word}, ${text}`}
                accessibilityHint="Opens all its meanings"
                accessibilityState={{ selected: isTapped }}
                onPress={() => setOne(each)}
                style={[
                  styles.one,
                  { borderColor: theme.onBarMuted },
                  isTapped && [styles.tapped, { borderLeftColor: theme.onBar }],
                ]}>
                <Words color={theme.onBar} style={styles.grow}>
                  <Text style={styles.strong}>{each.word}</Text>
                  {base && <Text style={{ color: theme.onBarMuted }}>{` (${base})`}</Text>}
                  {text && `: ${text}`}
                </Words>
                <Icon name="open" color={theme.onBarMuted} />
              </Pressable>
            );
          })}
      </Entries>
    </>
  );
}

function Entries({
  found,
  word,
  onHear,
  onRead,
  side,
  part,
  children,
}: {
  found: Translation;
  word: Meaning;
  onHear: (text: string) => void;
  onRead?: () => void;
  side?: Language;
  part?: Part;
  /** The words of an expression. */
  children?: ReactNode;
}) {
  const theme = useTheme();
  const { words: kept } = useStudy();
  const most = useWindowDimensions().height * 0.42;
  const [inside, setInside] = useState(0);
  const isThere = isKept(kept, word.word);
  const { known: hasMarks } = useExtras();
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
  const hearCard = async (text: string, what: 'sound' | 'lineSound') => {
    narrator.hush();
    if (!card || !(await playCard(card, what))) onHear(text);
  };
  /** The word as it is in the sentence, always by the voice. On its own page a card is all there is. */
  const hearWord = () => {
    if (part === 'card' && card && isOnCard(card, word.word)) return void hearCard(word.word, 'sound');
    stopCard();
    onHear(word.word);
  };
  const cardWord = card && plainName(card);
  /** "Être", where the sentence has "est". */
  const isOther = !part && !!cardWord && bareWord(cardWord) !== bareWord(word.word);
  const aboutIt = (entry: Entry) =>
    [bareWord(word.word) !== entry.base && entry.base, kindOf(entry)].filter(Boolean).join(' · ');
  const isPlain =
    found.englishPieces.length > 0 && !found.englishPieces.some(({ phrase }) => phrase === word.phrase);
  // Our own list is only for words that the dictionary doesn't have.
  const alone = own.length > 0 ? own : [short];
  const toKeep = {
    word: word.word,
    base: baseOf(word.word, entries),
    meaning: meaningsIn(word) || (here ?? short),
    line: found.french,
    english: found.english,
  };
  return (
    <View style={styles.all}>
      {part !== 'dictionary' && (
        <View style={styles.head}>
          <Words kind="title" color={theme.onBar} numberOfLines={2} style={styles.grow}>
            {word.word}
          </Words>
          <Key icon="speaker" says={`Hear ${word.word}`} onPress={hearWord} />
          {!hasMarks && (
            <Key
              label={isThere ? 'Kept' : 'Keep'}
              says={isThere ? 'In your words' : `Keep ${word.word} in your words`}
              isDisabled={isThere}
              isMain
              onPress={() => void keepWord(toKeep)}
            />
          )}
        </View>
      )}
      {part !== 'dictionary' && hasMarks && <MarkKeys word={toKeep} />}
      {here ? (
        <Words color={theme.onBar}>{`In this sentence: “${here}”`}</Words>
      ) : (
        isPlain && <Words color={theme.onBarMuted}>The English has no word of its own for it.</Words>
      )}
      <ScrollView
        style={!part && { maxHeight: most }}
        contentContainerStyle={styles.entries}
        // Without anything to scroll, a swipe down closes it wherever it starts.
        scrollEnabled={!part && inside > most}
        onContentSizeChange={(_, tall) => setInside(tall)}>
        {part !== 'dictionary' && card && both && (
          <View>
            <View style={styles.example}>
              <View style={styles.grow}>
                <Words kind="small" color={theme.onBarMuted}>
                  <Text style={{ color: theme.onBarDeck }}>{deck?.file.name ?? 'Your deck'}</Text>
                  {both.same && ` · ${kindOf(both.same)}`}
                </Words>
                {isOther && (
                  <Words kind="title" color={theme.onBarDeck}>
                    {cardWord}
                  </Words>
                )}
              </View>
              {!part && cardWord && (isOther || card.sound) && (
                <Key
                  icon="speaker"
                  says={`Hear ${cardWord} from ${deck?.file.name ?? 'your deck'}`}
                  onPress={() => void hearCard(cardWord, 'sound')}
                />
              )}
            </View>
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
                  onPress={() => void hearCard(card.line, 'lineSound')}
                />
              </View>
            )}
          </View>
        )}
        {part !== 'card' &&
          (both?.rest ?? entries).map((entry) => (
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
        {children && <View>{children}</View>}
      </ScrollView>
      {/* Beside the speaker, which only says the word, it wasn't clear which of them does what. */}
      {onRead && (
        <Key
          icon="play"
          label={side === 'en' ? 'Read on in English' : 'Read on from here'}
          onPress={onRead}
          style={styles.read}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, paddingRight: 3 },
  grow: { flex: 1 },
  example: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, paddingRight: 3 },
  back: { flexDirection: 'row', marginBottom: gap.sm },
  one: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingLeft: gap.sm + 6,
    paddingRight: gap.sm,
    gap: gap.sm,
    borderWidth: 2,
    marginTop: -2,
  },
  tapped: { borderLeftWidth: 8, paddingLeft: gap.sm },
  strong: { fontWeight: '700' },
  picture: { width: 84, height: 84, borderWidth: 2 },
  read: { marginRight: 3, marginBottom: 3 },
  entries: { gap: gap.md, paddingBottom: gap.sm },
});

/** If the dictionary says more than the card of the deck. */
export const hasMore = ({ card, entries, inside }: Meaning): boolean =>
  inside.length > 0 || (card ? merged(card.meaning, entries).rest : entries).length > 0;
