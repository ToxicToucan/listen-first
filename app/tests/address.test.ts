/** The bar of the browser takes addresses and words to look for. */
import { mayOpen, pageFor, shortAddress } from '@/domain/address';
import { pageIn } from '@/ui/page-script';

test('an address opens, and anything else is looked for', () => {
  expect(pageFor('  en.wikipedia.org/wiki/Lamp ')).toBe('https://en.wikipedia.org/wiki/Lamp');
  expect(pageFor('http://example.com')).toBe('https://example.com');
  expect(pageFor('how a lamp works')).toBe('https://duckduckgo.com/?q=how%20a%20lamp%20works');
  expect(pageFor('3.14')).toContain('?q=');
  expect(pageFor('javascript:alert(1)')).toContain('?q=');
  expect(pageFor(' ')).toBeNull();
  expect(shortAddress('https://www.example.com/')).toBe('example.com');
});

test('a page can’t open other apps, or answer what nobody asked', () => {
  expect(['https://a.com', 'about:blank', 'itms-apps://a', 'http://a.com', 'file:///a'].map(mayOpen)).toEqual(
    [true, true, false, false, false],
  );
  expect(pageIn('{"ask":"1","html":"<p>a</p>"}', '1')).toBe('<p>a</p>');
  expect(pageIn('{"ask":"2","html":"<p>a</p>"}', '1')).toBeNull();
  expect(pageIn('nonsense', '1')).toBeNull();
});
