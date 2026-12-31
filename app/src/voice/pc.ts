/** The voices that run on the player's own PC. Text goes only there, over the Wi-Fi at home. */

import { fetch } from 'expo/fetch';

import { inTurn } from './in-turn';
import { PieceReader } from './pieces';
import type { SourceVoice, VoiceSource } from './source';

/** What the code on the PC's screen says. */
export type PcLink = { at: string[]; port: number; key: string };
export type PcAnswer = { voices: SourceVoice[]; voice: string | null; name: string; state: string };

/** Reads the link in the code: altervox://pc?at=192.168.1.20,desktop.local&port=8765&key=… */
export function pcLinkIn(link: string): PcLink | null {
  const found = /^[\w.+-]+:\/\/\/?pc\/?\?(.+)$/.exec(link.trim());
  if (!found) return null;
  const said = new URLSearchParams(found[1]);
  const at = (said.get('at') ?? '').split(',').filter((one) => /^[\w.-]+$/.test(one));
  const port = Number(said.get('port'));
  const key = said.get('key') ?? '';
  return at.length > 0 && port > 0 && port < 65_536 && /^[\w-]{16,}$/.test(key) ? { at, port, key } : null;
}

export class PcGone extends Error {}
export class PcKey extends Error {}

/** A PC at home answers in a few thousandths of a second. */
const longestHello = 2500;
const longestFirstSound = 25_000;

export class Pc implements VoiceSource {
  /** The address that answered last. */
  private home: string | null = null;

  constructor(readonly link: PcLink) {}

  private url = (at: string, path: string) => `http://${at}:${this.link.port}${path}`;
  private headers = () => ({ Authorization: `Bearer ${this.link.key}` });

  /** Asks all addresses at once, and the first one that answers is the PC. */
  async hello(): Promise<PcAnswer> {
    const over = new AbortController();
    const timer = setTimeout(() => over.abort(), longestHello);
    try {
      return await Promise.any(
        this.link.at.map(async (at) => {
          const answer = await fetch(this.url(at, '/voices'), {
            headers: this.headers(),
            signal: over.signal,
          });
          if (answer.status === 401) throw new PcKey();
          if (!answer.ok) throw new PcGone();
          const said = (await answer.json()) as PcAnswer;
          this.home ??= at;
          return said;
        }),
      );
    } catch (error) {
      this.home = null;
      const reasons = error instanceof AggregateError ? error.errors : [error];
      throw reasons.some((one) => one instanceof PcKey) ? new PcKey() : new PcGone();
    } finally {
      clearTimeout(timer);
    }
  }

  async prepare(voice: string): Promise<void> {
    if (!this.home) await this.hello();
    const { ok } = await fetch(this.url(this.home!, '/prepare'), {
      method: 'POST',
      headers: { ...this.headers(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ voice }),
    });
    if (!ok) throw new PcGone();
  }

  say = inTurn((text, voice, signal) => this.ask(text, voice, signal));

  private async *ask(text: string, voice: string, signal: AbortSignal) {
    if (!this.home) await this.hello();
    const over = new AbortController();
    const stop = () => over.abort();
    signal.addEventListener('abort', stop);
    let timer = setTimeout(stop, longestHello);
    try {
      const answer = await fetch(this.url(this.home!, '/say'), {
        method: 'POST',
        headers: { ...this.headers(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
        signal: over.signal,
      });
      if (!answer.ok || !answer.body) throw new PcGone();
      const reader = answer.body.getReader();
      const pieces = new PieceReader();
      while (!pieces.isEnded) {
        clearTimeout(timer);
        // The PC may have to open the voice first, or finish another line.
        timer = setTimeout(stop, longestFirstSound);
        const { done, value } = await reader.read();
        if (done) break;
        yield* pieces.take(value);
      }
      if (!pieces.isEnded) throw new PcGone();
    } catch (error) {
      // The next line looks for the PC again, which may have another address by now.
      if (!signal.aborted) this.home = null;
      throw error instanceof PcGone ? error : new PcGone(String(error));
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
      over.abort();
    }
  }
}
