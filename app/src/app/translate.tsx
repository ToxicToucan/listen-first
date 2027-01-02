/** The sentence that was being read, in both languages. Without one, any sentence can be written or pasted here. */

import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type ScrollViewInstance, StyleSheet, useWindowDimensions, View } from 'react-native';

import { fitSteps, type Translation } from '@/domain/translation';
import type { Language } from '@/domain/language';
import { isLit, soundOf, startOn, tapsOn, type Tapped } from '@/domain/taps';
import { lettersOf, placeOf } from '@/domain/both';
import { linesIn, startOf } from '@/domain/text';
import {
  changeBothSteps,
  narrator,
  setWhole,
  takeToTranslate,
  translateDone,
  translateShows,
} from '@/state/desk';
import { askFor, getLanguages, lookAtTranslator, translationIn, typedLanguage } from '@/state/translating';
import { buzz } from '@/state/buzz';
import { openBooks } from '@/state/browsing';
import { readStudy } from '@/state/study';
import { forgetRest, linesOfOne, placeIn, restOf, sayOne, stopOne } from '@/state/one';
import {
  goBy,
  goOn,
  goToPlace,
  isReading as isTalking,
  lineBeside,
  lineNow,
  partNow,
  saidNow,
  sayFrom,
  sayPart,
  stopSaying,
} from '@/state/whole';
import { BothBar, HeldBar } from '@/ui/both-bar';
import { Field } from '@/ui/field';
import { MyVoice } from '@/ui/my-voice';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { KeepSentence } from '@/ui/keep-sentence';
import { PasteKey } from '@/ui/paste';
import { SendKeys } from '@/ui/send-keys';
import { gap, useTheme } from '@/ui/theme';
import { WordSheet } from '@/ui/word-sheet';
import { ShareKey } from '@/ui/share-key';
import { Track } from '@/ui/track';
import { TranslationView, wideEnough, type BoxName, type Held } from '@/ui/translation-view';
import { WholeView } from '@/ui/whole-view';
import { useDesk, useNarrationPart } from '@/ui/use-desk';
import { useExtras, useTranslating } from '@/ui/use-store';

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
    setGiven('');
  }
  const isReading = line >= 0 && !!lines[line] && !given;
  const isWhole = isReading && wantsWhole;
  const text = isReading ? lines[line].text : given.trim();
  // What is read keeps the language it was read in, and a hold or a typed sentence is looked at.
  const language = isReading ? lines[line].language : typedLanguage(text);
  const { myVoice } = useExtras();
  const known = useTranslating();
  const { state } = known;
  const found = translationIn(known, text, language);

  // The sentence it belongs to goes along, so another sentence puts out the light.
  const [last, setTapped] = useState<Tapped | null>(null);
  const tapped = last && (isWhole || last.found === found) ? last : null;
  // A tap on a word takes its box too.
  const [used, setUsed] = useState<BoxName | null>(null);
  const [isOpen, setOpen] = useState(false);
  const word = isOpen && tapped ? tapped.tap.word : null;
  const close = () => setOpen(false);
  /**
   * The first tap lights a word in both languages, and the second opens its meanings. Both say it, but two quick ones
   * only once. What is being read isn't cut off for it.
   */
  const tap = (one: Tapped, box: BoxName = one.tap.side) => {
    buzz('tap');
    setUsed(box);
    setHeld(null);
    const opens = isLit(tapped, one) && one.tap.word !== null;
    setTapped(one);
    setOpen(opens);
    const isSaid = opens && narrator.now.sample !== null;
    if (!isTalking() && !isSaid) hearWord(soundOf(one), one.tap.side);
  };

  // Held words are of their sentence too.
  const [lastHeld, setHeld] = useState<(Held & { found: Translation }) | null>(null);
  const held = lastHeld && (isWhole || lastHeld.found === found) ? lastHeld : null;
  const [loops, setLoops] = useState(false);
  const stop = isWhole ? stopSaying : stopOne;
  const hold = ({ found, tap, line }: Tapped) => {
    buzz('hold');
    stop();
    setTapped(null);
    setUsed(tap.side);
    close();
    const range = { from: tap.from, to: tap.to };
    setHeld({ ...range, start: range, side: tap.side, line, found, number: (lastHeld?.number ?? 0) + 1 });
  };
  const reach = (range: { from: number; to: number } | null) => {
    if (!range || !held) return setHeld(null);
    if (range.from === held.from && range.to === held.to) return;
    // What is said isn't what is held any more.
    stop();
    setHeld({ ...held, ...range });
  };

  useEffect(() => {
    void lookAtTranslator();
    void readStudy();
    void openBooks();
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
    setHeld(null);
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
  const playing = said || (held?.side ?? tapped?.tap.side ?? heard ?? language);
  const place = (one: number) => `${(one + 1).toLocaleString('en')}/${lines.length.toLocaleString('en')}`;

  const oneText = found ? (playing === 'fr' ? found.french : found.english) : '';
  /**
   * From the word that is lit. With none, Play goes on where it stopped, and the key of a box starts its sentence
   * again.
   */
  const start = (side: Language, goesOn = false) => {
    const letter = tapped ? startOn(tapped, side) : null;
    setTapped(null);
    setHeld(null);
    if (isWhole) {
      if (letter !== null) sayFrom(tapped?.line ?? at, side, letter);
      else if (goesOn) goOn(side);
      else sayFrom(at, side);
    } else if (found) {
      const text = side === 'fr' ? found.french : found.english;
      sayOne(text, side, { from: letter ?? (goesOn ? restOf(text) : 0) });
    }
  };
  const readOn = (from?: number) => {
    if (!tapped) return;
    const { side, from: first } = tapped.tap;
    setTapped(null);
    if (isWhole) sayFrom(tapped.line ?? 0, side, from ?? first);
    else sayOne(side === 'fr' ? tapped.found.french : tapped.found.english, side, { from: from ?? first });
  };
  const heldText = held ? (held.side === 'fr' ? held.found.french : held.found.english) : '';
  const playHeld = (isAgain: boolean) => {
    if (!held) return;
    setLoops(isAgain);
    const { side, from, to } = held;
    if (isWhole) sayPart(held.line ?? 0, side, from, to, isAgain);
    else sayOne(heldText, side, { from, to, loops: isAgain });
  };
  // The sentences that are touched, as a whole.
  const around = linesOfOne(heldText, held?.side ?? 'fr')
    .map((one) => ({ from: startOf(one), to: startOf(one) + one.text.length }))
    .filter((one) => !!held && one.from < held.to && one.to > held.from);
  const sentence = { from: around[0]?.from ?? 0, to: around.at(-1)?.to ?? 0 };

  // The line in the bar goes through all that Play reads: the text, or the one sentence.
  const letters = useMemo(() => (isWhole ? lettersOf(lines) : [0, 1]), [isWhole, lines]);
  const [jumps, setJumps] = useState(0);
  const oneLines = useMemo(() => linesOfOne(oneText, playing), [oneText, playing]);
  const shareOne = useNarrationPart(
    () => (placeIn(oneLines, playing)?.from ?? restOf(oneText)) / Math.max(1, oneText.length),
  );
  const shareWhole = useNarrationPart(() => {
    const now = lineNow();
    const from = letters[now] ?? 0;
    return (
      (from + partNow() * ((letters[now + 1] ?? from) - from)) / Math.max(1, letters[letters.length - 1])
    );
  });
  const shareTapped = () => {
    if (said || !tapped) return null;
    const { side, from } = tapped.tap;
    const part = from / Math.max(1, (side === 'fr' ? tapped.found.french : tapped.found.english).length);
    const line = tapped.line ?? 0;
    return isWhole
      ? (letters[line] + part * (letters[line + 1] - letters[line])) / letters[letters.length - 1]
      : part;
  };
  /** The word at a place of the line in the bar. It is null where nothing is translated yet. */
  const tappedAt = (share: number): Tapped | null => {
    const to = placeOf(letters, share);
    const own = isWhole ? translationIn(known, lines[to.line].text, lines[to.line].language) : found;
    if (!own) return null;
    const letter = to.part * (playing === 'fr' ? own.french : own.english).length;
    const taps = tapsOn(own, playing);
    const tap = taps.find((one) => one.to > letter) ?? taps.at(-1);
    return tap ? { found: own, tap, line: isWhole ? to.line : undefined } : null;
  };
  const textAt = (share: number): string => {
    const one = tappedAt(share);
    const to = placeOf(letters, share);
    const text = one ? (playing === 'fr' ? one.found.french : one.found.english) : lines[to.line]?.text;
    return `${isWhole ? `${place(to.line)} · ` : ''}${(text ?? '').slice(one?.tap.from ?? 0)}`;
  };
  /** Goes there. While it is quiet the word is lit, and Play starts with it. */
  const drop = (share: number) => {
    const one = tappedAt(share);
    const to = placeOf(letters, share);
    setHeld(null);
    setJumps(jumps + 1);
    if (isWhole) goToPlace(to.line, to.part);
    else if (said && one) sayOne(oneText, playing, { from: one.tap.from });
    else forgetRest();
    setTapped(said || (isWhole && lines[to.line]?.isSkipped) ? null : one);
  };
  const toStart = () => {
    setTapped(null);
    setJumps(jumps + 1);
    if (isWhole) goToPlace(0, 0);
    else if (said) sayOne(oneText, playing);
    else forgetRest();
  };
  const step = (by: 1 | -1) => {
    setTapped(null);
    setJumps(jumps + 1);
    goBy(by);
  };
  const track = (
    <Track
      at={shareTapped() ?? (isWhole ? shareWhole : shareOne)}
      says={isWhole ? 'Place in the text' : 'Place in the sentence'}
      textAt={textAt}
      onDrop={drop}
    />
  );
  const heldBar = held && (
    <HeldBar
      text={heldText.slice(held.from, held.to)}
      isPlaying={said !== ''}
      isLooping={loops && said !== ''}
      isAll={held.from <= sentence.from && held.to >= sentence.to}
      // Only all of it has an English of its own.
      whole={held.from === 0 && held.to >= heldText.trimEnd().length ? held.found : null}
      onPlay={() => playHeld(false)}
      onLoop={() => playHeld(true)}
      onStop={stop}
      onAll={() => {
        stop();
        setHeld({ ...held, ...sentence, start: sentence, number: held.number + 1 });
      }}
      onLetGo={() => {
        stop();
        setHeld(null);
      }}
    />
  );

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
    sayOne(next === 'fr' ? found.french : found.english, next);
  }, [found]);

  // The one that is in view is lit, so nobody has to guess where they are.
  const viewKeys = [false, true].map((one) => (
    <Key
      key={String(one)}
      label={one ? (isRoomy ? 'All text' : 'All') : isRoomy ? 'One sentence' : 'One'}
      says={one ? 'The whole text' : 'One sentence'}
      isOn={isWhole === one}
      onPress={() => isWhole !== one && turn()}
      style={!isRoomy && styles.turn}
    />
  ));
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
            {viewKeys}
            <SizeKeys />
          </>
        }
        bar={
          heldBar || (
            <BothBar
              language={playing}
              isPlaying={said !== ''}
              place={place(at)}
              track={track}
              onStart={toStart}
              onPlay={() => start(playing, true)}
              onPause={stopSaying}
              onBack={at > 0 || said ? () => step(-1) : undefined}
              onForward={lineBeside(at, 1) === null ? undefined : () => step(1)}
            />
          )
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
              onRead={readOn}
            />
          )
        }>
        <WholeView
          tapped={tapped}
          onTap={tap}
          held={held}
          onHold={hold}
          onReach={reach}
          onHear={start}
          jumps={jumps}
          used={used}
          onUse={setUsed}
        />
      </Page>
    );
  }

  return (
    <Page
      title={isRoomy || !isReading ? 'Translate' : ''}
      scroller={page}
      isWide
      onEmpty={() => setUsed(null)}
      right={
        isReading && (
          <>
            <PasteKey isSmall onText={take} />
            {viewKeys}
            {found && <SizeKeys />}
          </>
        )
      }
      bar={
        heldBar || (
          <BothBar
            language={playing}
            isPlaying={said !== ''}
            place={isReading ? place(line) : undefined}
            isDisabled={!found}
            track={found && track}
            onStart={toStart}
            onPlay={() => start(playing, true)}
            onPause={stopOne}
            onBack={before === null ? undefined : () => goTo(before)}
            onForward={after === null ? undefined : () => goTo(after)}
          />
        )
      }
      over={
        found && (
          <WordSheet
            found={found}
            word={word}
            inside={tapped?.tap.inside}
            side={tapped?.tap.side}
            onRead={readOn}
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
          onTap={(one, box) => tap({ found, tap: one }, box)}
          onHear={start}
          held={held}
          onHold={(one) => hold({ found, tap: one })}
          onReach={reach}
          page={page}
          used={used}
          onUse={setUsed}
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
      {found && (
        <View style={styles.keys}>
          {isReading && <ShareKey />}
          <KeepSentence found={found} style={styles.grow} />
        </View>
      )}
      {myVoice && found && <MyVoice key={`me ${text}`} french={found.french} />}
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
