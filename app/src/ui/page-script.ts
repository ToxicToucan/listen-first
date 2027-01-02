/** Asks a website for its page as it is shown now, with what its own scripts added. */

const longest = 8_000_000;

/**
 * What isn't seen gets a mark, because only the browser knows that, and `articleIn` leaves it out. `ask` comes back
 * with the answer, so a page can't answer something that nobody asked.
 */
export const pageScript = (ask: string) => `(() => {
  const marked = [];
  let html = '';
  try {
    for (const one of document.body.querySelectorAll('*')) {
      const { display, visibility } = getComputedStyle(one);
      if (display !== 'none' && visibility !== 'hidden') continue;
      one.setAttribute('data-unseen', '');
      marked.push(one);
    }
    html = document.documentElement.outerHTML.slice(0, ${longest});
  } catch {}
  marked.forEach((one) => one.removeAttribute('data-unseen'));
  window.ReactNativeWebView.postMessage(JSON.stringify({ ask: ${JSON.stringify(ask)}, html }));
})(); true;`;

/** The page in an answer, or null when it answers something else. A website can say anything. */
export function pageIn(answer: string, ask: string): string | null {
  try {
    const said = JSON.parse(answer) as { ask?: unknown; html?: unknown } | null;
    return said?.ask === ask && typeof said.html === 'string' ? said.html : null;
  } catch {
    return null;
  }
}
