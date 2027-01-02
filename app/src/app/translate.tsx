/** The sentence that was being read, in both languages. Without one, any sentence can be written or pasted here. */

import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';

import { fitSteps } from '@/domain/translation';
import type { Language } from '@/domain/language';
import { isLit, soundOf, type Tapped } from '@/domain/taps';
import { linesIn } from '@/domain/text';
import {
  changeBothSteps,
  narrator,
  setWhole,
  takeToTranslate,
  translateDone,
  translateShows,
} from '@/state/desk';
import { askFor, getLanguages, lookAtTranslator, translationIn, typedLanguage } from '@/state/translating';
import { readStudy } from '@/state/study';
import {
  goBy,
  goOn,
  isReading as isTalking,
  lineBeside,
  lineNow,
  saidNow,
  sayFrom,
  stopSaying,
} from '@/state/whole';
import { BothBar } from '@/ui/both-bar';
import { Field } from '@/ui/field';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { PasteKey } from '@/ui/paste';
import { SendKeys } from '@/ui/send-keys';
import { gap, useTheme } from '@/ui/theme';
import { WordSheet } from '@/ui/word-sheet';
import { TranslationView, wideEnough } from '@/ui/translation-view';
import { WholeView } from '@/ui/whole-view';
import { useDesk, useNarrationPart } from '@/ui/use-desk';
import { useTranslating } from '@/ui/use-store';

const hear = (text: string, language: Language) => narrator.preview(linesIn(text, language, language));
/** A word of the dictionary. It has a name of its own, so nothing of the sentence is lit. */
const hearWord = (text: string, language: Language = 'fr') =>
  narrator.preview(linesIn(text, language, 'word'), 1);

export default function Translate() {
  const theme = useTheme();
  const page = useRef<ScrollViewInstance>(null);
  const isRoomy = useWindowDimensions().width >= wideEnough;
  const { doc, lines, isWhole: wantsWhole } = useDesk();
  const { line: asked, text: wantedText } = useLocalSearchParams<{ line?: string; text?: string }>();
  const [line, setLine] = useState(asked === undefined ? -1 : Number(asked));
  // Some words that were selected. They are only looked at, and the text they are from stays open.
  const [given, setGiven] = useState(wantedText ?? '');
  const [written, setWritten] = useState(given);
  // Another text was pasted here, or the next one began.
  const [docHere, setDocHere] = useState(doc?.id);
  if (doc?.id !== docHere) {
    setDocHere(doc?.id);
    setLine(doc ? 0 : -1);
  }
  const isReading = line >= 0 && !!lines[line] && !given;
  const isWhole = isReading && wantsWhole;
  const text = isReading ? lines[line].text : given.trim();
  // What is read keeps the language it was read in, and a hold or a typed sentence is looked at.
  const language = isReading ? lines[line].language : typedLanguage(text);
  const known = useTranslating();
  const { state } = known;
  const found = translationIn(known, text, language);

  // The sentence it belongs to goes along, so another sentence puts out the light.
  const [last, setTapped] = useState<Tapped | null>(null);
  const tapped = last && (isWhole || last.found === found) ? last : null;
  const [isOpen, setOpen] = useState(false);
  const word = isOpen && tapped ? tapped.tap.word : null;
  const close = () => setOpen(false);
  /**
   * The first tap lights a word in both languages, and the second opens its meanings. Both say it, but two quick ones
   * only once. What is being read isn't cut off for it.
   */
  const tap = (one: Tapped) => {
    const opens = isLit(tapped, one) && one.tap.word !== null;
    setTapped(one);
    setOpen(opens);
    const isSaid = opens && narrator.now.sample !== null;
    if (!isTalking() && !isSaid) hearWord(soundOf(one), one.tap.side);
  };

  useEffect(() => {
    void lookAtTranslator();
    void readStudy();
  }, []);
  useEffect(() => {
    if (state === 'ready' && !isWhole) askFor(text, { language });
  }, [text, language, state, isWhole]);
  useEffect(() => translateShows(isReading ? line : -1), [isReading, line]);
  // The voice goes on when this page goes away.
  useEffect(() => translateDone, []);
  // Another sentence makes this one quiet.
  useEffect(() => () => narrator.hush(), [text]);

  /** From one sentence to all of it and back, at the same place. */
  const turn = () => {
    setTapped(null);
    close();
    if (isWhole) {
      setLine(lineNow());
      stopSaying();
    } else {
      narrator.seek(line);
    }
    setWhole(!isWhole);
  };
  /** It gets a place in Recent, like everything that comes in, and stays on this page. */
  const take = (next: string) => {
    if (!next.trim()) return;
    setGiven('');
    setTapped(null);
    narrator.hush();
    void takeToTranslate(next);
  };

  // Play says the language that was heard last, and at first the one of the text.
  const saidOne = useNarrationPart<Language | ''>(({ sample }) =>
    sample === 'fr.0' ? 'fr' : sample === 'en.0' ? 'en' : '',
  );
  const saidWhole = useNarrationPart<Language | ''>(() => saidNow()?.language ?? '');
  const said = isWhole ? saidWhole : saidOne;
  const at = useNarrationPart(lineNow);
  const [heard, setHeard] = useState<Language | null>(null);
  if (said && said !== heard) setHeard(said);
  const playing = said || (heard ?? language);
  const place = (one: number) => `sentence ${one + 1} of ${lines.length}`;

  /** What was being said when another sentence was asked for. That one is said too, once it is translated. */
  const wanted = useRef<Language | null>(null);
  const goTo = (to: number | null) => {
    if (to === null) return;
    wanted.current = saidOne || null;
    setLine(to);
  };
  const [before, after] = isReading ? [lineBeside(line, -1), lineBeside(line, 1)] : [null, null];
  useEffect(() => {
    const next = wanted.current;
    if (!next || !found) return;
    wanted.current = null;
    hear(next === 'fr' ? found.french : found.english, next);
  }, [found]);

  const wholeKey = (
    <Key
      label={isWhole ? (isRoomy ? 'One sentence' : 'Sentence') : 'All text'}
      says={isWhole ? 'Show one sentence' : 'Translate the whole text'}
      onPress={turn}
      style={(!isWhole || !isRoomy) && styles.turn}
    />
  );
  if (isWhole && state === 'ready') {
    return (
      <Page
        // On a narrow screen the keys need this row, and the two texts the next one.
        title={isRoomy ? 'Translate' : ''}
        isFixed
        isWide
        right={
          <>
            <PasteKey isSmall onText={take} />
            {wholeKey}
            <SizeKeys />
          </>
        }
        bar={
          <BothBar
            language={playing}
            isPlaying={said !== ''}
            place={place(at)}
            onPlay={() => goOn(playing)}
            onPause={stopSaying}
            onBack={at > 0 || said ? () => goBy(-1) : undefined}
            onForward={lineBeside(at, 1) === null ? undefined : () => goBy(1)}
          />
        }
        over={
          tapped && (
            <WordSheet
              found={tapped.found}
              word={word}
              inside={tapped.tap.inside}
              side={tapped.tap.side}
              onClose={close}
              onHear={(text) => hearWord(text)}
              onRead={(from) => {
                sayFrom(tapped.line ?? 0, tapped.tap.side, from ?? tapped.tap.from);
                setTapped(null);
              }}
            />
          )
        }>
        <WholeView tapped={tapped} onTap={tap} />
      </Page>
    );
  }

  return (
    <Page
      title={isRoomy || !isReading ? 'Translate' : ''}
      scroller={page}
      isWide
      right={
        isReading && (
          <>
            <PasteKey isSmall onText={take} />
            {wholeKey}
            {found && <SizeKeys />}
          </>
        )
      }
      bar={
        <BothBar
          language={playing}
          isPlaying={said !== ''}
          place={isReading ? place(line) : undefined}
          isDisabled={!found}
          onPlay={() => found && hear(playing === 'fr' ? found.french : found.english, playing)}
          onPause={() => narrator.hush()}
          onBack={before === null ? undefined : () => goTo(before)}
          onForward={after === null ? undefined : () => goTo(after)}
        />
      }
      over={
        found && (
          <WordSheet
            found={found}
            word={word}
            inside={tapped?.tap.inside}
            onClose={close}
            onHear={(text) => hearWord(text)}
          />
        )
      }>
      {!isReading && (
        <View style={styles.write}>
          <Field label="A text in French or English" value={written} onChangeText={setWritten} multiline />
          <View style={styles.keys}>
            {/* The keys for the size need its room. */}
            <PasteKey isSmall={!!found} onText={take} />
            <Key
              label="Translate"
              isMain
              isDisabled={!written.trim()}
              onPress={() => take(written)}
              style={styles.grow}
            />
            {found && <SizeKeys />}
          </View>
        </View>
      )}
      {state === 'download' && <Download isLoading={known.isLoading} />}
      {(state === 'old' || state === 'never' || state === 'none') && (
        <Words color={theme.onBackground}>
          {state === 'old'
            ? 'Apple’s translator needs iOS 26.4 or later. “Send to other apps” in Extras works on any.'
            : 'Apple’s translator isn’t there on this device.'}
        </Words>
      )}
      {found ? (
        <TranslationView
          key={text}
          found={found}
          tapped={tapped}
          onTap={(one) => tap({ found, tap: one })}
          onHear={hear}
          page={page}
        />
      ) : (
        text !== '' && (
          <Box title={language === 'fr' ? 'French' : 'English'} isMain>
            <View style={styles.words}>
              <Words selectable style={styles.large}>
                {text}
              </Words>
              {state === 'ready' && (
                <Words kind="small" color={theme.muted}>
                  {found === null ? 'That one couldn’t be translated.' : 'Translating…'}
                </Words>
              )}
            </View>
          </Box>
        )
      )}
      <SendKeys text={text} language={language} />
    </Page>
  );
}

function Download({ isLoading }: { isLoading: boolean }) {
  return (
    <Box title="One download first">
      <View style={styles.words}>
        <Words>Apple’s French and English for translating. After that it works without internet.</Words>
        <Key
          label={isLoading ? 'Getting it…' : 'Get French'}
          isMain
          isDisabled={isLoading}
          onPress={() => void getLanguages()}
        />
      </View>
    </Box>
  );
}

/** The same keys as on the page that reads. What fits is the middle. */
function SizeKeys() {
  const { bothSteps } = useDesk();
  return (
    <>
      <Key
        label="A−"
        says="Smaller"
        isDisabled={bothSteps <= fitSteps.least}
        onPress={() => changeBothSteps(-1)}
      />
      <Key
        label="A+"
        says="Larger"
        isDisabled={bothSteps >= fitSteps.most}
        onPress={() => changeBothSteps(1)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: 'row', gap: gap.sm },
  write: { gap: gap.sm },
  grow: { flex: 1 },
  // Eight letters have room on a closed iPhone Duo only without an edge.
  turn: { flex: 1, paddingHorizontal: 0 },
  words: { padding: gap.md, gap: gap.md },
  large: { fontSize: 21, lineHeight: 32 },
});
