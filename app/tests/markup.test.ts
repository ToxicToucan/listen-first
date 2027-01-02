import { strToU8, zipSync } from 'fflate';

import { articleIn, bookIn, wordFileIn } from '@/domain/markup';

const long = 'The harbor board has written to her twice to say so, and she keeps the letters.';

test('finds the article of a page and leaves out what stands around it', () => {
  const html = `<html><head><title>Lamp | News</title><meta property="og:title" content="The last lamp"></head><body>
  <nav><p>${long} Menu.</p></nav><div class="social-share"><p>Share this with everybody you know, right now, please do.</p></div>
  <article><h1>The last lamp</h1><p>${long}<sup>[1]</sup></p><script>bad()</script><h2>Later</h2><p>${long}</p><ul><li>Oil</li></ul></article>
  <footer><p>${long} Footer.</p></footer></body></html>`;
  const { title, paragraphs } = articleIn(html);
  expect(title).toBe('The last lamp');
  expect(paragraphs).toEqual([
    { text: 'The last lamp', isHead: true },
    { text: long, isHead: false },
    { text: 'Later', isHead: true },
    { text: long, isHead: false },
    { text: '• Oil', isHead: false },
  ]);
});

test('reads a Word file', () => {
  const xml = `<w:document><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Cabin</w:t></w:r></w:p>
  <w:p><w:r><w:t xml:space="preserve">Leave </w:t></w:r><w:r><w:t>early &amp; bring oil.</w:t></w:r></w:p><w:p/></w:body></w:document>`;
  expect(wordFileIn(zipSync({ 'word/document.xml': strToU8(xml) }))).toEqual([
    { text: 'Cabin', isHead: true },
    { text: 'Leave early & bring oil.', isHead: false },
  ]);
});

test('reads the chapters of a book in order', () => {
  const file = zipSync({
    'META-INF/container.xml': strToU8(
      '<container><rootfiles><rootfile full-path="OPS/book.opf"/></rootfiles></container>',
    ),
    'OPS/book.opf': strToU8(
      '<package><metadata><dc:title>Lamps</dc:title></metadata><manifest><item id="b" href="two.xhtml"/><item id="a" href="one.xhtml"/></manifest><spine><itemref idref="a"/><itemref idref="b"/></spine></package>',
    ),
    'OPS/one.xhtml': strToU8('<html><body><h1>One</h1><p>First.</p></body></html>'),
    'OPS/two.xhtml': strToU8('<html><body><h1>Two</h1><p>Second.</p></body></html>'),
  });
  const { title, chapters } = bookIn(file);
  expect(title).toBe('Lamps');
  expect(chapters.map(([head]) => head.text)).toEqual(['One', 'Two']);
});

test('an article in parts is read as a whole, without its lists of sources', () => {
  const part = (name: string, text: string) =>
    `<h2>${name}</h2><section class="part-${name}">${text}</section>`;
  const html = `<html><head><title>Lamp - Encyclopedia</title></head><body><h1>Lamp</h1><div id="text">
  <section><p>${long}</p></section>${part('History', `<p>${long}</p><p>${long}</p><p>${long}</p>`)}${part('Use', `<p>${long}</p>`)}
  ${part('See also', '<ul><li>Candle</li></ul>')}<h3>Papers</h3><ul><li>On oil</li></ul>${part('References', '<ul><li>A book about lamps</li></ul>')}</div></body></html>`;
  const { title, paragraphs } = articleIn(html);
  expect(title).toBe('Lamp');
  expect(paragraphs.map(({ text }) => text)).toEqual([
    'Lamp',
    long,
    'History',
    long,
    long,
    long,
    'Use',
    long,
  ]);
});

test('columns with the same name belong together, and a list of other stories does not', () => {
  const column = `<div class="column"><div>${`<p>${long}</p>`.repeat(3)}</div></div>`;
  const html = `<html><body><h1>Lamp</h1><div id="story">${column.repeat(2)}</div><div class="more"><p>${long}</p></div></body></html>`;
  expect(articleIn(html).paragraphs.map(({ text }) => text)).toEqual([
    'Lamp',
    ...Array<string>(6).fill(long),
  ]);
});

test('a Word file from another country keeps its headings, and a text box is read once', () => {
  const style = (id: string, name: string) =>
    `<w:style w:styleId="${id}"><w:name w:val="${name}"/></w:style>`;
  const line = (id: string, text: string) =>
    `<w:p><w:pPr><w:pStyle w:val="${id}"/></w:pPr><w:r><w:t>${text}</w:t></w:r></w:p>`;
  const box = line('Normal', 'In a box.');
  const xml = `<w:document><w:body>${line('TM1', 'Le phare 3')}${line('Titre1', 'Le phare')}<w:p><w:r><w:t>La lampe.</w:t></w:r><w:r><mc:AlternateContent><mc:Choice>${box}</mc:Choice><mc:Fallback>${box}</mc:Fallback></mc:AlternateContent></w:r></w:p></w:body></w:document>`;
  const styles = `<w:styles>${style('Titre1', 'heading 1')}${style('TM1', 'toc 1')}${style('Normal', 'Normal')}</w:styles>`;
  const file = zipSync({ 'word/document.xml': strToU8(xml), 'word/styles.xml': strToU8(styles) });
  expect(wordFileIn(file)).toEqual([
    { text: 'Le phare', isHead: true },
    { text: 'La lampe.', isHead: false },
    { text: 'In a box.', isHead: false },
  ]);
});

const bookOf = (page: string, more: Record<string, Uint8Array> = {}) =>
  zipSync({
    'META-INF/container.xml': strToU8('<container><rootfile full-path="book.opf"/></container>'),
    'book.opf': strToU8(
      '<package><manifest><item id="a" href="one.xhtml"/></manifest><spine><itemref idref="a"/></spine></package>',
    ),
    'one.xhtml': strToU8(page),
    ...more,
  });

test('a book is read without its page numbers, and an empty tag takes nothing with it', () => {
  const page =
    '<html><body><p>The lamp <span epub:type="pagebreak" id="p9"/>burns.<a epub:type="noteref" href="#n">1</a></p><div role="doc-pagebreak">10</div><script src="a.js"/><p>All night.</p><video>No video.</video></body></html>';
  expect(bookIn(bookOf(page)).chapters).toEqual([
    [
      { text: 'The lamp burns.', isHead: false },
      { text: 'All night.', isHead: false },
    ],
  ]);
});

test('a book that is locked says so', () => {
  const lock = (file: string) => ({
    'META-INF/encryption.xml': strToU8(
      `<encryption><enc:CipherData><enc:CipherReference URI="${file}"/></enc:CipherData></encryption>`,
    ),
  });
  expect(() => bookIn(bookOf('\u0001\u0002', lock('one.xhtml')))).toThrow('locked');
  expect(bookIn(bookOf('<p>Free.</p>', lock('fonts/a.otf'))).chapters).toHaveLength(1);
});

test('an old page without paragraphs is read, and a list of versions does not win from it', () => {
  const row = '<p>February 14, 2011, 1 release file, no provenance</p>';
  const html = `<html><head><title>Old site | Lamps</title></head><body><h1>Old site</h1><h1>Lamps</h1><div class="versions">${row.repeat(6)}</div><div id="text">${long}<br><br>${long} <b>Always.</b></div></body></html>`;
  const { title, paragraphs } = articleIn(html);
  expect(title).toBe('Old site');
  expect(paragraphs.map(({ text }) => text)).toEqual(['Old site', long, `${long} Always.`]);
});
