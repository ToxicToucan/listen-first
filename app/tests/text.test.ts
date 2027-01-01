import { linesOf, paragraphsOf, sentencesOf, speechOf, titleOf, wordsOf } from '@/domain/text';

test('puts lines that were broken at one width back together', () => {
  const pasted = `The harbor board has written to her twice to say so. She keeps
the letters in the oil cupboard, where they stay dry, and she won-
ders whether anyone else has ever read them at all or if it was

only her.
- one
- two`;
  const found = paragraphsOf(pasted).map(({ text }) => text);
  expect(found[0]).toContain('She keeps the letters');
  expect(found[0]).toContain('she wonders whether');
  expect(found.slice(1)).toEqual(['only her.', '• one', '• two']);
});

test('keeps the lines of a list or a poem apart', () => {
  expect(paragraphsOf('Roses are red\nViolets are blue\nMilk')).toHaveLength(3);
});

test('knows headings and leaves out the signs of Markdown', () => {
  expect(
    paragraphsOf('## The **last** lamp\n\nSee [the site](https://a.example/x) and `code`.\n\n---'),
  ).toEqual([
    { text: 'The last lamp', isHead: true },
    { text: 'See the site and code.', isHead: false },
  ]);
});

test('keeps names with a dash or an underscore', () => {
  expect(paragraphsOf('Use snake_case_names and 2*3*4 here.')[0].text).toBe(
    'Use snake_case_names and 2*3*4 here.',
  );
});

test('cuts sentences, and not after short words', () => {
  expect(
    sentencesOf('Dr. Finch came at 4 p.m. on Friday. “Why?” she asked. It cost $3.50. J. Smith paid.'),
  ).toEqual(['Dr. Finch came at 4 p.m. on Friday.', '“Why?” she asked.', 'It cost $3.50.', 'J. Smith paid.']);
});

test('cuts a very long sentence and loses no letter', () => {
  const long = Array.from({ length: 120 }, (_, number) => `word${number}${number % 9 === 0 ? ',' : ''}`).join(
    ' ',
  );
  const parts = sentencesOf(long);
  expect(parts.length).toBeGreaterThan(2);
  expect(parts.join(' ')).toBe(long);
  expect(Math.max(...parts.map(({ length }) => length))).toBeLessThanOrEqual(320);
});

test('says an address as its site and skips marks and sources', () => {
  const text = 'Look ★ at https://www.example.com/a/b?c=1, it is true.[12] 🙂 Yes';
  const { text: said, wordAt } = speechOf(wordsOf(text));
  expect(said).toBe('Look at link to example dot com, it is true. Yes');
  const words = wordsOf(text).map(({ from, to }) => text.slice(from, to));
  expect(words[wordAt(said.indexOf('to example'))]).toBe('https://www.example.com/a/b?c=1,');
  expect(words[wordAt(said.indexOf('Yes'))]).toBe('Yes');
});

test('starts in the middle of a line', () => {
  const { text, wordAt } = speechOf(wordsOf('one two three four'), 2);
  expect(text).toBe('three four');
  expect(wordAt(6)).toBe(3);
});

test('makes lines with IDs of their own, and a title', () => {
  const paragraphs = paragraphsOf('# Cabin\n\nLeave early. Bring oil.');
  expect(linesOf(paragraphs, 's1').map(({ id }) => id)).toEqual(['s1.0:0', 's1.1:0', 's1.1:13']);
  expect(titleOf(paragraphs)).toBe('Cabin');
  expect(
    titleOf(
      paragraphsOf(
        'A long text that goes on and on without any stop until it has far more than sixty letters.',
      ),
    ),
  ).toMatch(/…$/);
});

test('reads what ChatGPT and mail programs give: a table, steps and a quote that was cut', () => {
  const pasted = `| Name | Price |
|------|------:|
| Lamp | $4 |

1. Fill the lamp. Then wait.

> The crank is broken again and we need to get a new one before the storm that
> is coming on Friday.
> Thanks,
> Orla`;
  expect(linesOf(paragraphsOf(pasted), 'x').map(({ text }) => text)).toEqual([
    'Name, Price',
    'Lamp, $4',
    '1. Fill the lamp.',
    'Then wait.',
    'The crank is broken again and we need to get a new one before the storm that is coming on Friday.',
    'Thanks,',
    'Orla',
  ]);
});

it('goes on after initials and stops after a country', () => {
  expect(
    sentencesOf('J.R.R. Tolkien left the U.S. The U.N. General Assembly met at 5 P.M. He spoke.'),
  ).toEqual(['J.R.R. Tolkien left the U.S.', 'The U.N. General Assembly met at 5 P.M.', 'He spoke.']);
});

it('names a picture or a key that came as letters once', () => {
  const letters = Array.from({ length: 90 }, (_, at) => `aB${at % 10}xQ7/Zk+`).join('');
  const said = (text: string) => linesOf(paragraphsOf(text), 'a').map((line) => speechOf(line.words).text);
  expect(said(`Look ${letters} here.`).filter(Boolean)).toEqual(['Look a long code', 'here.']);
  expect(said('Open GL-iNet-MT3000-Travel-Router-User-Manual-2024 now.')).toEqual([
    'Open GL-iNet-MT3000-Travel-Router-User-Manual-2024 now.',
  ]);
});
