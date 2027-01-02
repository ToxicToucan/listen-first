/** Finding words, and the parts of a text. */
import { findIn, partsOf } from '@/domain/find';
import { linesOf } from '@/domain/text';

const text = (all: string[]) =>
  all.map((one) => ({ text: one.replace(/^# /, ''), isHead: one.startsWith('# ') }));

test('finds words without their accents, at the right word', () => {
  const lines = linesOf(text(['The door is shut.', 'Le garçon mange à l’école. Une école est fermée.']), 'a');
  const hits = findIn(lines, 'ECOLE');
  expect(hits.map(({ found }) => found)).toEqual(['école', 'école']);
  const { text: sentence, words } = lines[hits[1].line];
  expect(sentence.slice(words[hits[1].word].from)).toMatch(/^école/);
  expect(findIn(lines, "l'école")).toHaveLength(1);
  expect(findIn(lines, 'd')).toEqual([]);
  expect(findIn(lines, 'window')).toEqual([]);
});

test('the parts are sections and headings, and a section’s own heading isn’t there twice', () => {
  const one = text(['# One', 'It starts.', '# Inside', 'It goes on.']);
  const two = text(['No heading here.']);
  const lines = [...linesOf(one, 'a'), ...linesOf(two, 'b')];
  const sections = [
    { id: 'a', title: 'One', paragraphs: one },
    { id: 'b', title: 'No heading', paragraphs: two },
  ];
  expect(partsOf(lines, sections).map(({ name }) => name)).toEqual(['One', 'Inside', 'No heading']);
});
