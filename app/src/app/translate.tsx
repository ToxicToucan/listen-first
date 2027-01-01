/** The sentence that was being read, in both languages. Without one, any sentence can be written or pasted here. */

import { getStringAsync } from 'expo-clipboard';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Meaning, Translation } from '@/domain/translation';
import { linesOf } from '@/domain/text';
import { narrator, translateDone, translateShows } from '@/state/desk';
import { askFor, getLanguages, lookAtTranslator, translationIn, typedLanguage } from '@/state/translating';
import { readStudy } from '@/state/study';
import { Field } from '@/ui/field';
import { goBack, Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { SendKeys } from '@/ui/send-keys';
import { gap, useTheme } from '@/ui/theme';
import { WordSheet } from '@/ui/word-sheet';
import { TranslationView } from '@/ui/translation-view';
import { useDesk } from '@/ui/use-desk';
import { useTranslating } from '@/ui/use-store';

const hear = (text: string, isSlow: boolean) => {
  const [line] = linesOf([{ text, isHead: false }], 'heard');
  if (line) narrator.preview({ ...line, language: 'fr' }, isSlow ? 0.75 : 1);
};

export default function Translate() {
  const theme = useTheme();
  const { lines } = useDesk();
  const { line: asked, text: given } = useLocalSearchParams<{ line?: string; text?: string }>();
  const [line, setLine] = useState(asked === undefined ? -1 : Number(asked));
  const [written, setWritten] = useState(given ?? '');
  const [typed, setTyped] = useState(given ?? '');
  const isReading = line >= 0 && !!lines[line] && !given;
  const text = isReading ? lines[line].text : typed.trim();
  // What is read keeps the language it was read in, and a hold or a typed sentence is looked at.
  const language = isReading ? lines[line].language : typedLanguage(text);
  const known = useTranslating();
  const { state } = known;
  const found = translationIn(known, text, language);

  // The sentence it belongs to goes along, so another sentence closes it.
  const [picked, setPicked] = useState<{ in: Translation; word: Meaning } | null>(null);
  const word = picked && picked.in === found ? picked.word : null;

  useEffect(() => {
    void lookAtTranslator();
    void readStudy();
  }, []);
  useEffect(() => {
    if (state === 'ready') askFor(text, { language });
  }, [text, language, state]);
  useEffect(() => translateShows(isReading ? line : -1), [isReading, line]);
  // The voice goes on when this page goes away.
  useEffect(() => translateDone, []);

  const paste = async () => {
    const copied = (await getStringAsync().catch(() => '')).trim();
    if (!copied) return;
    setWritten(copied);
    setTyped(copied);
  };

  return (
    <Page
      title="Translate"
      right={isReading && <Key label="Read on" icon="play" isMain onPress={goBack} />}
      over={
        found && (
          <WordSheet
            found={found}
            word={word}
            onClose={() => setPicked(null)}
            onHear={(said) => hear(said, false)}
          />
        )
      }>
      {isReading ? (
        <View style={styles.keys}>
          <Key
            label="Before"
            says="The sentence before"
            isDisabled={line === 0}
            onPress={() => setLine(line - 1)}
            style={styles.grow}
          />
          <Key
            label="Next"
            says="The next sentence"
            isDisabled={line >= lines.length - 1}
            onPress={() => setLine(line + 1)}
            style={styles.grow}
          />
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
            <Key label="Paste" icon="paste" onPress={() => void paste()} />
            <Key
              label="Translate"
              isMain
              isDisabled={!written.trim()}
              onPress={() => setTyped(written)}
              style={styles.grow}
            />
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
          picked={word}
          onPick={(one) => setPicked({ in: found, word: one })}
          onHear={hear}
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

const styles = StyleSheet.create({
  keys: { flexDirection: 'row', gap: gap.sm },
  write: { gap: gap.sm },
  grow: { flex: 1 },
  words: { padding: gap.md, gap: gap.md },
  large: { fontSize: 21, lineHeight: 32 },
});
