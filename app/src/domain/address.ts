/** What someone writes in the bar of the browser: an address, or words to look for. */

const search = 'https://duckduckgo.com/?q=';
const looksLikeSite = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(?::\d+)?(?:[/?#]\S*)?$/i;

/** The page to open, or null when nothing was written. The iPhone only opens safe pages, so `http` becomes `https`. */
export function pageFor(written: string): string | null {
  const text = written.trim();
  if (!text) return null;
  if (/^https?:\/\/\S+$/i.test(text)) return text.replace(/^http:/i, 'https:');
  if (looksLikeSite.test(text)) return `https://${text}`;
  return search + encodeURIComponent(text);
}

const kinds: [RegExp, string][] = [
  [/pdf/i, 'pdf'],
  [/epub/i, 'epub'],
  [/wordprocessingml/i, 'docx'],
];
/** What a link leads to when it is a file and not a page. Some sites call every file the same, so its name counts too. */
export function fileBehind(type: string, address: string): string | null {
  const found = kinds.find(([pattern]) => pattern.test(type));
  if (found) return found[1];
  if (!/octet-stream|zip|download/i.test(type)) return null;
  return /\.(pdf|epub|docx)(?:[?#]|$)/i.exec(address)?.[1].toLowerCase() ?? null;
}
/** The name of that file, which is the last part of its link. */
export function nameBehind(address: string, ending: string): string {
  const name =
    address
      .replace(/[?#].*$/, '')
      .replace(/\/+$/, '')
      .split('/')
      .pop() ?? '';
  return new RegExp(`\\.${ending}$`, 'i').test(name) ? name : `${name}.${ending}`;
}
/** The browser shows a PDF, but has no text of it to give. */
export const looksLikeFile = (address: string): boolean =>
  /\.(pdf|epub|docx)(?:[?#]|$)|^https:\/\/arxiv\.org\/pdf\//i.test(address);

/** An address as it is shown while nobody writes in it. */
export const shortAddress = (address: string): string =>
  address.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

/** What a page may open. Links into other apps stay shut, because ads use them. */
export const mayOpen = (address: string): boolean => /^(https:|about:blank|about:srcdoc)/i.test(address);
