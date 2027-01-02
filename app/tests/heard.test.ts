import {
  paragraphsHeard,
  shareSaid,
  spokenPart,
  timedWords,
  withHeard,
  type HeardWord,
} from '@/domain/heard';
import { linesOf, paragraphsOf } from '@/domain/text';

const linesIn = (text: string) => linesOf(paragraphsOf(text), 'a');
/** Each word takes half a second. */
const said = (text: string, from = 0): HeardWord[] =>
  text.split(' ').map((word, at) => [word, from + at / 2, from + at / 2 + 0.4]);
const recordingOf = (words: HeardWord[]) => ({ file: 'x', seconds: words.at(-1)![2] + 2, words });

const text =
  'Le vent se lève sur le port. Orla monte les marches de la tour. Elle compte les tours à voix haute.';

test('each word gets its time, also where the recognizer misheard it', () => {
  const heard = said(
    'le vent se lève sur le porc Orla monte les marches de la tour elle compte les deux tours à voix haute',
  );
  const lines = withHeard(linesIn(text), recordingOf(heard));
  expect(lines.map(({ heard }) => heard?.starts)).toEqual([
    [0, 0.5, 1, 1.5, 2, 2.5, 3],
    [3.5, 4, 4.5, 5, 5.5, 6, 6.5],
    [7, 7.5, 8, 9, 9.5, 10, 10.5],
  ]);
  // Nothing is left out between two lines.
  expect(lines[0].heard!.to).toBe(lines[1].heard!.from);
});

test('what isn’t said is skipped, and what is only in the recording is heard by itself', () => {
  const heard = [
    ...said('bonjour à tous et bienvenue dans ce nouvel épisode'),
    ...said('le vent se lève sur le port orla monte les marches de la tour', 20),
    ...said('elle compte les tours à voix haute', 60),
  ];
  const lines = withHeard(
    linesIn(`# Transcription de la rédaction\n\n${text}\n\nTous droits réservés par la station de radio.`),
    recordingOf(heard),
  );
  expect(lines.map(({ isSkipped }) => !!isSkipped)).toEqual([true, false, false, false, true]);
  expect(lines[1].heard!.from).toBeCloseTo(19.88);
  // A long break is cut short on both sides.
  expect(lines[2].heard!.to).toBeLessThan(29);
  expect(lines[3].heard!.from).toBeGreaterThan(59);
  expect(shareSaid(lines)).toBeGreaterThan(0.5);
});

test('a sentence that was hardly understood is said too, and a heading in a break isn’t', () => {
  const long = 'Personne ne sait pourquoi le vieux phare reste allumé pendant toute la nuit.';
  const heard = [
    ...said('le vent se lève sur le port'),
    ...said('phare nuit', 6),
    ...said('elle compte les tours à voix haute', 9),
  ];
  const lines = withHeard(
    linesIn(`Le vent se lève sur le port.\n\n${long}\n\nElle compte les tours à voix haute.`),
    recordingOf(heard),
  );
  expect(lines.map(({ isSkipped }) => !!isSkipped)).toEqual([false, false, false]);
  const withHead = withHeard(
    linesIn('Le vent se lève sur le port.\n\n# Deux\n\nElle compte les tours à voix haute.'),
    recordingOf([...said('le vent se lève sur le port'), ...said('elle compte les tours à voix haute', 6)]),
  );
  expect(withHead.map(({ isSkipped }) => !!isSkipped)).toEqual([false, true, false]);
});

test('a word that wasn’t heard stays with its sentence, and not in the break before it', () => {
  const heard = [
    ...said('le vent se lève sur le port orla monte les marches de la tour'),
    ...said('compte les tours à voix haute', 12),
  ];
  const [, , last] = withHeard(linesIn(text), recordingOf(heard));
  expect(last.heard!.starts[0]).toBeGreaterThan(11.3);
});

test('another text is not taken for this one', () => {
  const heard = said('la réunion de demain est annulée parce que le directeur est malade depuis lundi matin');
  expect(shareSaid(withHeard(linesIn(text), recordingOf(heard)))).toBe(0);
});

test('numbers and joined words get a time in between', () => {
  const heard = said("il a trente et un ans et l' horloge sonne");
  const [line] = withHeard(linesIn("Il a 31 ans et l'horloge sonne."), recordingOf(heard));
  const { starts, ends } = line.heard!;
  expect(starts[2]).toBeGreaterThanOrEqual(0.9);
  expect(ends[2]).toBeLessThanOrEqual(2.5);
  expect(starts.slice(3)).toEqual([2.5, 3, 3.5, 4.5]);
});

test('a long recording is matched quickly, with one word in six wrong', () => {
  const words = 'le la un vent port lampe tour marche compte soir mer bateau nuit pierre maison vague'.split(
    ' ',
  );
  let seed = 7;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const sentences = Array.from({ length: 1200 }, () =>
    Array.from({ length: 8 }, () => words[Math.floor(next() * words.length)]),
  );
  const written = sentences.map((one) => `X${one.join(' ')}.`.replace('X', 'Et ')).join(' ');
  const flat = sentences.flatMap((one) => ['et', ...one]);
  const heard = flat.map((word, at): HeardWord => [next() < 1 / 6 ? 'zut' : word, at / 2, at / 2 + 0.4]);
  const began = Date.now();
  const lines = withHeard(linesOf([{ text: written, isHead: false }], 'a'), recordingOf(heard));
  expect(Date.now() - began).toBeLessThan(4000);
  const starts = lines.flatMap((line) => line.heard?.starts ?? line.words.map(() => -9));
  const good = starts.filter((start, at) => Math.abs(start - at / 2) < 0.6).length;
  expect(good / starts.length).toBeGreaterThan(0.97);
});

test('subtitles give the times', () => {
  const srt = `1\r\n00:00:01,000 --> 00:00:03,000\r\n<i>- Le vent se lève</i>\r\n\r\n2\r\n00:00:03,000 --> 00:00:05,500\r\nsur le port.\r\n[Musique]\r\n`;
  const words = timedWords(srt)!;
  expect(words.map(([word]) => word).join(' ')).toBe('Le vent se lève sur le port.');
  expect(words[0][1]).toBe(1);
  expect(words[4][1]).toBe(3);
  expect(paragraphsHeard(words)).toEqual([{ text: 'Le vent se lève sur le port.', isHead: false }]);
});

test('rolling subtitles say each line once', () => {
  const vtt = `WEBVTT\n\n00:01.000 --> 00:03.000\n \nle vent<00:02.000><c> se</c>\n\n00:03.000 --> 00:03.010\nle vent se\n\n00:03.010 --> 00:05.000\nle vent se\nlève sur le port\n`;
  expect(
    timedWords(vtt)!
      .map(([word]) => word)
      .join(' '),
  ).toBe('le vent se lève sur le port');
});

test('a text with times in front of its lines is one too, and a text with an hour in it isn’t', () => {
  expect(timedWords('0:01\nle vent\n0:04\nse lève\n1:07\nsur le port')!.map(([, from]) => from)).toEqual([
    1,
    expect.any(Number),
    4,
    expect.any(Number),
    67,
    expect.any(Number),
    expect.any(Number),
  ]);
  expect(timedWords('Le train part.\n14:30\nIl arrive le soir.')).toBeNull();
});

describe('the part where someone speaks', () => {
  const rate = 24_000;
  /** Seconds of a tone, and how loud it is. */
  const sound = (...parts: [seconds: number, loud: number][]) => {
    const all = parts.flatMap(([seconds, loud]) =>
      Array.from({ length: seconds * rate }, (_, at) => Math.round(loud * Math.sin(at / 8))),
    );
    return new Uint8Array(Int16Array.from(all).buffer);
  };
  test('leaves out the quiet around it, and a click', () => {
    const part = spokenPart(sound([0.5, 30], [0.02, 9000], [0.5, 30], [1.5, 5000], [1, 30]), rate)!;
    expect(part.from).toBeCloseTo(0.87, 1);
    expect(part.to).toBeCloseTo(2.77, 1);
  });
  test('is nothing when nobody speaks', () => expect(spokenPart(sound([2, 40]), rate)).toBeNull());
});
