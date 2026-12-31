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

/** An address as it is shown while nobody writes in it. */
export const shortAddress = (address: string): string =>
  address.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

/** What a page may open. Links into other apps stay shut, because ads use them. */
export const mayOpen = (address: string): boolean => /^(https:|about:blank|about:srcdoc)/i.test(address);
