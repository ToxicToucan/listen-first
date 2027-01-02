/** A small dictionary that comes up for one word: what it is, all it can mean, and what it means in this sentence. */

import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { isOnCard, nameOf, plainName, type DeckWord } from '@/domain/deck';
import { labelsOf } from '@/domain/grammar';
import { bareWord } from '@/domain/dictionary';
import { baseOf } from '@/domain/known';
import type { Language } from '@/domain/language';
import { addedBy, merged } from '@/domain/merged';
import { plainSpelling } from '@/domain/sound';
import { verbTable } from '@/domain/verbs';
import { soundOfWord } from '@/domain/word-sounds';
import { briefOf, meaningsIn, type Meaning, type Translation } from '@/domain/translation';
import { browsing, lessonFor, pageFor } from '@/state/browsing';
import { deckWith, mediaOf, playCard, stopCard, useRecorded } from '@/state/deck';
import { buzz } from '@/state/buzz';
import { narrator } from '@/state/desk';
import { isKept, keepWord } from '@/state/study';

import { KeepSentence } from './keep-sentence';
import { KindLabels } from './kind-labels';
import { MarkKeys } from './mark-keys';
import { Icon, Key, Words } from './parts';
import { Signs } from './signs';
import { Beside, Sheet } from './sheet';
import { gap, useTheme } from './theme';
import { useBrowsing, useExtras, useStudy } from './use-store';
import { useNarrationPart } from './use-desk';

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
                onPress={() => {
                  buzz('tap');
                  setOne(each);
                }}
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
  const [isExplained, setExplained] = useState(false);
  const most = useWindowDimensions().height * (isExplained ? 0.25 : 0.42);
  const [inside, setInside] = useState(0);
  const isThere = isKept(kept, word.word);
  const { known: hasMarks } = useExtras();
  const { entries, own, here, short, card, more } = word;
  const both = card && merged(card.meaning, entries);
  // What any of the decks says isn't said again by the dictionary.
  const rest = more.reduce((left, { meaning }) => merged(meaning, left).rest, both?.rest ?? entries);
  const [picture, setPicture] = useState<string | null>(null);
  useEffect(() => {
    let isHere = true;
    void mediaOf(card, 'picture').then((file) => isHere && setPicture(file));
    return () => {
      isHere = false;
      stopCard();
    };
  }, [card]);
  // The speaker that talks is lit. Only a second tap talks by itself while this opens, and that says the word.
  const [heard, setHeard] = useState<string>('word');
  const isVoice = useNarrationPart(({ sample }) => sample === 'word.0');
  const isRecorded = useRecorded();
  const talks = isVoice || isRecorded ? heard : null;
  /** What the deck has recorded comes before a voice. */
  const hearCard = async (text: string, what: 'sound' | 'lineSound', from = card) => {
    // An example is known by its own words, because there can be several.
    setHeard(what === 'sound' ? what : (from?.line ?? what));
    narrator.hush();
    if (!from || !(await playCard(from, what))) onHear(text);
  };
  /** The word as it is in the sentence, always by the voice. On its own page a card is all there is. */
  const hearWord = () => {
    if (part === 'card' && card && isOnCard(card, word.word)) return void hearCard(word.word, 'sound');
    setHeard('word');
    stopCard();
    onHear(word.word);
  };
  const cardWord = card && plainName(card);
  /** "Être", where the sentence has "est". */
  const isOther = !part && !!cardWord && bareWord(cardWord) !== bareWord(word.word);
  /** With more than one, each meaning says its own. */
  const { isMixed } = labelsOf(entries);
  const labels = {
    talks,
    onHear: (french: string) => {
      setHeard(french);
      stopCard();
      onHear(french);
    },
  };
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
  const { books } = useBrowsing();
  // A deck only says how a word sounds where our own list doesn't.
  const signsOf = (text: string, kind?: string) =>
    soundOfWord(books?.sounds ?? '', text, kind) ??
    [card, ...more].find((one) => one?.signs && bareWord(nameOf(one)) === bareWord(text))?.signs ??
    null;
  const signs = signsOf(word.word, entries[0]?.kind);
  const cardSigns = isOther && card ? signsOf(nameOf(card)) : null;
  // On its own page it is already.
  const page = part ? null : pageFor(word);
  const hasLesson = !!page && !!lessonFor(nameOf(page.shown[page.at]));
  const first = entries[0];
  const verb =
    !part && first?.kind === 'v' && books && verbTable(first.base, books.dictionary) ? first.base : null;
  const isOurs = card?.isOurs;
  const cardColor = isOurs ? theme.onBar : theme.onBarDeck;
  const deckName = isOurs ? 'Alter Vox' : ((card && deckWith(card)?.file.name) ?? 'Your deck');
  return (
    <View style={styles.all}>
      {part !== 'dictionary' && (
        <View style={styles.head}>
          <Words kind="title" color={theme.onBar} numberOfLines={2} style={styles.grow}>
            {word.word}
          </Words>
          <Key
            icon="speaker"
            says={`Hear ${word.word}`}
            isOn={part === 'card' && talks === 'sound' ? true : talks === 'word'}
            onPress={hearWord}
          />
          {!hasMarks && (
            <Key
              label={isThere ? 'Kept' : 'Keep'}
              says={isThere ? 'In your words' : `Keep ${word.word} in your words`}
              isDisabled={isThere}
              // It stays as clear as it was, so it is seen at a glance.
              isMain={!isThere}
              isOn={isThere}
              style={isThere && styles.kept}
              feel="done"
              onPress={() => void keepWord(toKeep)}
            />
          )}
        </View>
      )}
      {part !== 'dictionary' && <Sounds signs={signs} />}
      {part !== 'dictionary' && <KindLabels entries={entries} onTurn={setExplained} {...labels} />}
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
                <Words kind="small" color={cardColor}>
                  {deckName}
                </Words>
                {isMixed && both.same && <KindLabels entries={[both.same]} {...labels} />}
                {isOther && (
                  <Words kind="title" color={cardColor}>
                    {cardWord}
                  </Words>
                )}
                {cardSigns !== signs && <Sounds signs={cardSigns} />}
              </View>
              {!part && cardWord && (isOther || card.sound) && (
                <Key
                  icon="speaker"
                  says={`Hear ${cardWord} from ${deckName}`}
                  isOn={talks === 'sound'}
                  onPress={() => void hearCard(cardWord, 'sound')}
                />
              )}
            </View>
            <View style={styles.example}>
              <View style={styles.grow}>
                {both.lines.map(({ text, added }, at) => (
                  <Words key={text} color={theme.onBar}>
                    <Text style={{ color: cardColor }}>
                      {both.lines.length > 1 ? `${at + 1}. ${text}` : text}
                    </Text>
                    {added}
                  </Words>
                ))}
                {card.forms.length > 0 && (
                  <Words kind="small" color={cardColor}>{`Also: ${card.forms.join(', ')}`}</Words>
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
            {!!card.line && <Example card={card} color={cardColor} talks={talks} onHear={hearCard} />}
          </View>
        )}
        {part !== 'dictionary' &&
          more.map((other) => {
            const adds = addedBy(other.meaning, card?.meaning ?? '');
            const name = deckWith(other)?.file.name ?? 'Your deck';
            if (adds.length === 0 && !other.line) return null;
            return (
              <View key={name}>
                <Words kind="small" color={cardColor}>
                  {name}
                </Words>
                {adds.map((line) => (
                  <Words key={line} color={cardColor}>
                    {line}
                  </Words>
                ))}
                {!!other.line && <Example card={other} color={cardColor} talks={talks} onHear={hearCard} />}
              </View>
            );
          })}
        {part !== 'card' &&
          rest.map((entry, number) => (
            <View key={`${entry.base} ${entry.kind} ${entry.meanings[0]}`}>
              {number === 0 && card && !part && (
                <Words kind="small" color={theme.onBarMuted}>
                  Also in the dictionary
                </Words>
              )}
              <KindLabels
                entries={isMixed ? [entry] : []}
                before={bareWord(word.word) !== entry.base && entry.base}
                {...labels}
              />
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
      <View style={styles.read}>
        {onRead && (
          <Key
            icon="play"
            label={side === 'en' ? 'Read on in English' : 'Read on from here'}
            onPress={onRead}
            style={styles.wide}
          />
        )}
        {/* On a page of its own there is no sentence. */}
        {!part && found.words.length > 1 && <KeepSentence found={found} />}
        {verb && (
          <Key
            label="Tenses"
            says={`All tenses of ${verb}`}
            onPress={() => router.push({ pathname: '/verb', params: { verb } })}
          />
        )}
        {page && (
          <Key
            label={hasLesson ? 'Lesson' : 'Card'}
            says={`The ${hasLesson ? 'lesson on' : 'card of'} ${nameOf(page.shown[page.at])}`}
            onPress={() => {
              browsing.set({ shown: page.shown });
              router.push({ pathname: '/card', params: { at: page.at } });
            }}
          />
        )}
      </View>
    </View>
  );
}

/** A sentence of a card, with what it means and a speaker. */
function Example({
  card,
  color,
  talks,
  onHear,
}: {
  card: DeckWord;
  color: string;
  talks: string | null;
  onHear: (text: string, what: 'lineSound', from: DeckWord) => Promise<void>;
}) {
  return (
    <View style={styles.example}>
      <View style={styles.grow}>
        <Words color={color}>{card.line}</Words>
        {!!card.english && <Words color={color}>{card.english}</Words>}
      </View>
      <Key
        icon="speaker"
        says="Hear the example"
        isOn={talks === card.line}
        onPress={() => void onHear(card.line, 'lineSound', card)}
      />
    </View>
  );
}

/** How it sounds: the signs of a dictionary, and the same for English eyes. */
function Sounds({ signs }: { signs: string | null }) {
  const theme = useTheme();
  if (!signs) return null;
  return (
    <View style={styles.sounds}>
      <Signs color={theme.onBar}>{`/${signs}/`}</Signs>
      <Signs color={theme.onBarMuted}>{plainSpelling(signs)}</Signs>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.sm },
  kept: { opacity: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, paddingRight: 3 },
  grow: { flex: 1 },
  wide: { flexGrow: 1 },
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
  read: { flexDirection: 'row', flexWrap: 'wrap', gap: gap.sm, marginRight: 3, marginBottom: 3 },
  sounds: { flexDirection: 'row', flexWrap: 'wrap', columnGap: gap.md, marginTop: -4 },
  entries: { gap: gap.md, paddingBottom: gap.sm },
});

/** If the dictionary says more than the card of the deck. */
export const hasMore = ({ card, entries, inside }: Meaning): boolean =>
  inside.length > 0 || (card ? merged(card.meaning, entries).rest : entries).length > 0;
