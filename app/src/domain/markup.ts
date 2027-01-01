/** Finds the text in a web page, a Word file and a book. */

import { strFromU8, unzipSync } from 'fflate';
import { parseDocument } from 'htmlparser2';
import { isTag, isText, type ChildNode, type Document, type Element } from 'domhandler';

import type { Paragraph } from './text';

const skipped = new Set(
  'script style noscript template svg math nav footer aside form button select textarea iframe figure sup head video audio object canvas'.split(
    ' ',
  ),
);
const blocks = new Set(
  'p div li h1 h2 h3 h4 h5 h6 blockquote pre section article main header td th dt dd br hr tr table ul ol figcaption'.split(
    ' ',
  ),
);
const unwanted =
  /\b(comments?|share|social|related|sidebar|promo|newsletter|subscribe|cookie|advert|breadcrumbs?|navbox|reflist|mw-editsection|toc|infobox|hatnote)\b/i;

const tidy = (text: string) => text.replace(/[\s\u00a0]+/g, ' ').trim();

function isSkipped(tag: Element): boolean {
  if (skipped.has(tag.name)) return true;
  // `data-unseen` is what our own browser says isn't shown.
  if ('hidden' in tag.attribs || 'data-unseen' in tag.attribs || tag.attribs['aria-hidden'] === 'true')
    return true;
  // A printed book's page numbers, and the numbers of its notes.
  const kind = `${tag.attribs['epub:type'] ?? ''} ${tag.attribs.role ?? ''}`;
  if (/\b(pagebreak|noteref)\b/.test(kind)) return true;
  if (['body', 'html', 'article', 'main'].includes(tag.name)) return false;
  return unwanted.test(`${tag.attribs.class ?? ''} ${tag.attribs.id ?? ''}`.replace(/_/g, ' '));
}

/** Everything that is said in a part of a page, cut where the page starts a new block. */
export function paragraphsIn(node: Document | Element): Paragraph[] {
  const found: Paragraph[] = [];
  let text = '';
  const flush = (isHead = false) => {
    const said = tidy(text);
    if (/[\p{L}\p{N}]/u.test(said)) found.push({ text: said, isHead });
    text = '';
  };
  const walk = (children: ChildNode[]) => {
    for (const child of children) {
      if (isText(child)) text += child.data;
      if (!isTag(child) || isSkipped(child)) continue;
      const isBlock = blocks.has(child.name);
      if (isBlock) flush();
      if (child.name === 'li') text = '• ';
      walk(child.children);
      if (isBlock) flush(/^h[1-6]$/.test(child.name));
    }
  };
  walk(node.children);
  flush();
  return found;
}

function* tagsIn(node: Document | Element): Generator<Element> {
  for (const child of node.children) {
    if (!isTag(child)) continue;
    yield child;
    yield* tagsIn(child);
  }
}

const find = (node: Document | Element, name: string) => {
  for (const tag of tagsIn(node)) if (tag.name === name) return tag;
  return null;
};

const isInside = (tag: Element, name: string): boolean => {
  for (let { parent } = tag; parent && isTag(parent); { parent } = parent)
    if (parent.name === name) return true;
  return false;
};

const wordsIn = (tag: Element): string =>
  tidy(tag.children.map((one) => (isText(one) ? one.data : isTag(one) ? wordsIn(one) : '')).join(''));

/** A paragraph with fewer letters is more likely a button or a caption. */
const shortest = 40;
/** What can hold text itself. Older pages have a `div` with line breaks and no paragraphs at all. */
const holders = new Set(['p', 'div', 'td', 'blockquote', 'section', 'article']);
/** How much of an article a part is by itself: its own letters, without those of the blocks in it. */
function weightOf(tag: Element): number {
  if (!holders.has(tag.name)) return 0;
  const own = tidy(
    tag.children
      .map((one) => (isText(one) ? one.data : isTag(one) && !blocks.has(one.name) ? wordsIn(one) : ''))
      .join(''),
  );
  if (own.length < shortest) return 0;
  // Sentences end with a mark. A row of a list, such as a date and a version, doesn't.
  return /[.!?…:;]["”’»)\]\s]*$/.test(own) ? own.length : own.length * 0.3;
}

/** How many letters its real paragraphs have. */
function lettersIn(tag: Element): number {
  if (isSkipped(tag)) return 0;
  return tag.children.reduce((all, one) => all + (isTag(one) ? lettersIn(one) : 0), weightOf(tag));
}

/**
 * Some pages have each chapter in a part of its own, and the longest would be all that is read. So it goes out
 * to what holds the parts beside it, when they are of the same kind and have a good share of the text.
 */
function wholeOf(part: Element): Element {
  let best = part;
  let at = part;
  for (let steps = 0; steps < 4; steps++) {
    const { parent } = at;
    if (!parent || !isTag(parent) || ['article', 'main', 'body'].includes(at.name)) break;
    const beside = parent.children.filter(
      (one): one is Element =>
        isTag(one) &&
        one !== at &&
        one.name === at.name &&
        (one.name === 'section' || (!!one.attribs.class && one.attribs.class === at.attribs.class)),
    );
    const more = beside.reduce((all, one) => all + lettersIn(one), 0);
    at = parent;
    if (more < lettersIn(best) * 0.3 || more === 0) continue;
    best = parent;
    steps = -1;
  }
  return best;
}

const lists =
  /^(references|notes|footnotes|citations|sources|bibliography|works cited|external links|see also|further reading|notes and references|références|notes et références|liens externes|voir aussi|articles connexes|bibliographie)$/i;
/** Without the lists of sources and links at the end of an encyclopedia, which nobody wants to hear. */
function withoutLists(paragraphs: Paragraph[]): Paragraph[] {
  let end = paragraphs.length;
  let from = end;
  for (;;) {
    const head = paragraphs.slice(0, from).findLastIndex(({ isHead }) => isHead);
    const isList = paragraphs.slice(head + 1, from).every(({ text }) => text.startsWith('• '));
    // A page that is nothing else keeps them.
    if (head < 2) break;
    if (lists.test(paragraphs[head].text)) end = head;
    // "Books" and "Papers" can stand under "Further reading".
    else if (!isList) break;
    from = head;
  }
  return paragraphs.slice(0, end);
}

/** The article of a web page: the part that holds most of its paragraphs. */
export function articleIn(html: string): { title: string; paragraphs: Paragraph[] } {
  const page = parseDocument(html);
  const scores = new Map<Element, number>();
  for (const tag of tagsIn(page)) {
    const length = weightOf(tag);
    if (length === 0) continue;
    // A paragraph counts for what it stands in, and anything else with text of its own holds it.
    let parent: ChildNode | Element['parent'] = tag.name === 'p' ? tag.parent : tag;
    // The part right around a paragraph gets all of it, and those further out less and less.
    for (let share = 1; parent && isTag(parent) && share > 0.1; share *= 0.6) {
      if (isSkipped(parent)) break;
      scores.set(parent, (scores.get(parent) ?? 0) + length * share);
      parent = parent.parent;
    }
  }
  const best = [...scores].sort((a, b) => b[1] - a[1])[0]?.[0];
  const paragraphs = withoutLists(paragraphsIn(best ? wholeOf(best) : (find(page, 'body') ?? page)));
  let title = '';
  for (const tag of tagsIn(page)) {
    if (tag.name === 'meta' && tag.attribs.property === 'og:title') title ||= tidy(tag.attribs.content ?? '');
  }
  const heads = [...tagsIn(page)].filter(({ name }) => name === 'h1').map(wordsIn);
  const named = find(page, 'title');
  title ||= heads[0] || (named ? wordsIn(named) : '');
  // "Lighthouse - Wikipedia" is "Lighthouse", and so is "Wikipedia | Lighthouse".
  const head = heads.find(
    (one) =>
      one && title.includes(one) && ` ${title} `.split(/\s+[-–—|·]\s+/).some((part) => part.trim() === one),
  );
  if (head) title = head;
  // The title is heard first, once.
  if (title && !paragraphs.slice(0, 2).some(({ text }) => text === title))
    paragraphs.unshift({ text: title, isHead: true });
  return { title, paragraphs };
}

/** What belongs to a paragraph of a Word file itself, without the boxes that stand in it. */
function* partsOf(paragraph: Element): Generator<Element> {
  for (const child of paragraph.children) {
    if (!isTag(child) || child.name === 'w:p') continue;
    yield child;
    yield* partsOf(child);
  }
}

/** The text of a Word file. Its headings and its table of contents are named by their style. */
export function wordFileIn(file: Uint8Array): Paragraph[] {
  const files = unzipSync(file, { filter: ({ name }) => /^word\/(document|styles)\.xml$/.test(name) });
  const inside = files['word/document.xml'];
  if (!inside) throw new Error('no text');
  // The names are in English in every Word, and the IDs aren't: in a French one "heading 1" is "Titre1".
  const names = new Map<string, string>();
  const styles = files['word/styles.xml'];
  for (const tag of styles ? tagsIn(parseDocument(strFromU8(styles), { xmlMode: true })) : []) {
    if (tag.name !== 'w:style') continue;
    names.set(tag.attribs['w:styleId'], find(tag, 'w:name')?.attribs['w:val'] ?? '');
  }
  const found: Paragraph[] = [];
  for (const tag of tagsIn(parseDocument(strFromU8(inside), { xmlMode: true }))) {
    // An old Word gets a second copy of each text box.
    if (tag.name !== 'w:p' || isInside(tag, 'mc:Fallback')) continue;
    let text = '';
    let style = '';
    let isItem = false;
    for (const part of partsOf(tag)) {
      if (part.name === 'w:t') text += part.children.map((one) => (isText(one) ? one.data : '')).join('');
      else if (part.name === 'w:tab' || part.name === 'w:br' || part.name === 'w:cr') text += ' ';
      else if (part.name === 'w:noBreakHyphen') text += '-';
      else if (part.name === 'w:pStyle') style = part.attribs['w:val'] ?? '';
      else if (part.name === 'w:numPr') isItem = true;
    }
    const name = names.get(style) || style;
    if (/^toc ?\d/i.test(name)) continue;
    const isHead = /^(heading|title)/i.test(name);
    if (tidy(text)) found.push({ text: (isItem && !isHead ? '• ' : '') + tidy(text), isHead });
  }
  return found;
}

/** The chapters of a book in EPUB, in the order it lists them. */
export function bookIn(file: Uint8Array): { title: string; chapters: Paragraph[][] } {
  const files = unzipSync(file, { filter: ({ name }) => /\.(x?html?|opf|xml)$/i.test(name) });
  const read = (name: string, xmlMode = true) => {
    const found = files[name] ?? files[decodeURIComponent(name)];
    // Books close empty tags in themselves. Without that a `<script/>` would take the rest of the page with it.
    return found ? parseDocument(strFromU8(found), { xmlMode, recognizeSelfClosing: true }) : null;
  };
  const container = read('META-INF/container.xml');
  const path = container && find(container, 'rootfile')?.attribs['full-path'];
  const list = path && read(path);
  if (!path || !list) throw new Error('no text');
  const folder = path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '';
  const places = new Map<string, string>();
  const order: string[] = [];
  let title = '';
  for (const tag of tagsIn(list)) {
    if (tag.name === 'item') places.set(tag.attribs.id, folder + tag.attribs.href);
    if (tag.name === 'itemref' && tag.attribs.linear !== 'no') order.push(tag.attribs.idref);
    if (tag.name === 'dc:title') title ||= wordsIn(tag);
  }
  // Books from a shop can be locked, and then only the shop's own app opens them. Locked fonts don't matter.
  const locks = read('META-INF/encryption.xml');
  const locked = new Set<string>();
  for (const tag of locks ? tagsIn(locks) : []) {
    if (/CipherReference$/.test(tag.name)) locked.add(decodeURIComponent(tag.attribs.URI ?? ''));
  }
  if (order.some((id) => locked.has(decodeURIComponent(places.get(id) ?? '')))) throw new Error('locked');
  const chapters = order.flatMap((id) => {
    const page = places.get(id) && read(places.get(id)!, false);
    const paragraphs = page ? paragraphsIn(find(page, 'body') ?? page) : [];
    return paragraphs.length > 0 ? [paragraphs] : [];
  });
  return { title, chapters };
}
