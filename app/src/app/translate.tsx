/** The sentence that was being read, in both languages. Without one, any sentence can be written or pasted here. */

import { getStringAsync } from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';

import { fitSteps } from '@/domain/translation';
import type { Language } from '@/domain/language';
import { isLit, type Tapped } from '@/domain/taps';
import { linesIn } from '@/domain/text';
import { changeBothSteps, narrator, setWhole, translateDone, translateShows } from '@/state/desk';
import { askFor, getLanguages, lookAtTranslator, translationIn, typedLanguage } from '@/state/translating';
import { readStudy } from '@/state/study';
import { lineNow, sayFrom, stopSaying } from '@/state/whole';
import { Field } from '@/ui/field';
import { goBack, Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { SendKeys } from '@/ui/send-keys';
import { gap, useTheme } from '@/ui/theme';
import { WordSheet } from '@/ui/word-sheet';
import { TranslationView, wideEnough } from '@/ui/translation-view';
import { WholeView } from '@/ui/whole-view';
import { useDesk } from '@/ui/use-desk';
import { useTranslating } from '@/ui/use-store';

const hear = (text: string, language: Language, isSlow: boolean) =>
  narrator.preview(linesIn(text, language, language), isSlow ? 0.75 : 1);
/** A word of the dictionary. It has a name of its own, so nothing of the sentence is lit. */
const hearWord = (text: string) => narrator.preview(linesIn(text, 'fr', 'word'), 1);

export default function Translate() {
  const theme = useTheme();
  const page = useRef<ScrollViewInstance>(null);
  const isRoomy = useWindowDimensions().width >= wideEnough;
  const { lines, isWhole: wantsWhole } = useDesk();
  const { line: asked, text: given } = useLocalSearchParams<{ line?: string; text?: string }>();
  const [line, setLine] = useState(asked === undefined ? -1 : Number(asked));
  const [written, setWritten] = useState(given ?? '');
  const [typed, setTyped] = useState(given ?? '');
  const isReading = line >= 0 && !!lines[line] && !given;
  const isWhole = isReading && wantsWhole;
  const text = isReading ? lines[line].text : typed.trim();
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
  /** The first tap lights a word in both languages, and the second opens its meanings. */
  const tap = (one: Tapped) => {
    setTapped(one);
    setOpen(isLit(tapped, one) && one.tap.word !== null);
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
  const paste = async () => {
    const copied = (await getStringAsync().catch(() => '')).trim();
    if (!copied) return;
    setWritten(copied);
    setTyped(copied);
  };

  const wholeKey = (
    <Key
      label={isWhole ? 'One sentence' : 'All text'}
      says={isWhole ? 'Show one sentence' : 'Translate the whole text'}
      onPress={turn}
      style={(!isWhole || !isRoomy) && styles.grow}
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
            {wholeKey}
            <SizeKeys />
          </>
        }
        over={
          tapped && (
            <WordSheet
              found={tapped.found}
              word={word}
              inside={tapped.tap.inside}
              side={tapped.tap.side}
              onClose={close}
              onHear={hearWord}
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
      title="Translate"
      scroller={page}
      isWide
      right={isReading && <Key label="Read on" icon="play" isMain onPress={goBack} />}
      over={
        found && (
          <WordSheet
            found={found}
            word={word}
            inside={tapped?.tap.inside}
            onClose={close}
            onHear={hearWord}
          />
        )
      }>
      {isReading ? (
        <View style={styles.keys}>
          <Key
            icon="rewind"
            says="The sentence before"
            isDisabled={line === 0}
            onPress={() => setLine(line - 1)}
          />
          <Key
            icon="skip"
            says="The next sentence"
            isDisabled={line >= lines.length - 1}
            onPress={() => setLine(line + 1)}
          />
          {wholeKey}
          {found && <SizeKeys />}
        </View>
      ) : (
        <View style={styles.write}>
          <Field
            label="A sentence in French or English"
            value={written}
            onChangeText={setWritten}
            multiline
          />
          <View style={styles.keys}>
            {/* The keys for the size need its room. */}
            <Key label={found ? undefined : 'Paste'} says="Paste" icon="paste" onPress={() => void paste()} />
            <Key
              label="Translate"
              isMain
              isDisabled={!written.trim()}
              onPress={() => setTyped(written)}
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
  words: { padding: gap.md, gap: gap.md },
  large: { fontSize: 21, lineHeight: 32 },
});
