import { fileBehind, looksLikeFile, nameBehind } from '@/domain/address';
import { lettersOf } from '@/domain/letters';

test('reads text that is written in another way than usual', () => {
  const utf8 = new TextEncoder().encode('Déjà vu — “oui”');
  expect(lettersOf(utf8)).toBe('Déjà vu — “oui”');
  // The same from an older Windows, where "é" is one byte and the long dash is 0x97.
  expect(lettersOf(new Uint8Array([0x44, 0xe9, 0x6a, 0xe0, 0x20, 0x97, 0x20, 0x93, 0x6f, 0x94]))).toBe(
    'Déjà — “o”',
  );
  expect(lettersOf(new Uint8Array([0xff, 0xfe, 0xe9, 0x00, 0x74, 0x00]))).toBe('ét');
  expect(lettersOf(new Uint8Array([0xfe, 0xff, 0x00, 0xe9, 0x00, 0x74]))).toBe('ét');
  // One broken letter stays the only one.
  expect(lettersOf(new Uint8Array([...utf8, 0xe9]))).toBe('Déjà vu — “oui”\ufffd');
});

test('a link to a file is told from a link to a page', () => {
  expect(fileBehind('application/pdf', 'https://a.com/get?id=3')).toBe('pdf');
  expect(fileBehind('application/octet-stream', 'https://a.com/b/Lamps.epub?x=1')).toBe('epub');
  expect(fileBehind('text/html; charset=utf-8', 'https://a.com/b.pdf')).toBeNull();
  expect(nameBehind('https://a.com/b/Old%20lamps.pdf?x=1', 'pdf')).toBe('Old%20lamps.pdf');
  expect(nameBehind('https://arxiv.org/pdf/1706.03762', 'pdf')).toBe('1706.03762.pdf');
  expect(looksLikeFile('https://arxiv.org/pdf/1706.03762')).toBe(true);
  expect(looksLikeFile('https://a.com/pdf-tips')).toBe(false);
});
