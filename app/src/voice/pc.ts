/** The voices that run on the player's own PC. Text goes only there, over the Wi-Fi at home or a private network. */

import { fetch } from 'expo/fetch';

import { inTurn } from './in-turn';
import { PieceReader } from './pieces';
import type { SourceVoice, VoiceSource } from './source';

/** What the code on the PC's screen says. */
export type PcLink = { at: string[]; port: number; key: string };
export type PcAnswer = {
  voices: SourceVoice[];
  voice: string | null;
  name: string;
  state: string;
  waiting?: number;
};
/** A file that was sent from the PC's page. */
export type PcFile = { id: string; name: string };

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

/** A PC at home answers in a few thousandths of a second. From far away the way there has to be found first. */
const longestHello = 2500;
const longestFarHello = 6000;
/** Addresses that Tailscale gives, 100.64.0.0 to 100.127.255.255. They lead to the PC from anywhere. */
export const isFar = (at: string) => /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+$/.test(at);
const longestFirstSound = 25_000;
/** Once it talks, the rest comes faster than it is heard. Silence then means that the PC or the way there is gone. */
const longestGap = 8000;

export class Pc implements VoiceSource {
  /** The address that answered last. */
  private home: string | null = null;

  constructor(readonly link: PcLink) {}

  private url = (at: string, path: string) => `http://${at}:${this.link.port}${path}`;
  private headers = () => ({ Authorization: `Bearer ${this.link.key}` });

  /** Asks all addresses at once, and the first one that answers is the PC. */
  async hello(): Promise<PcAnswer> {
    const over = new AbortController();
    const timer = setTimeout(() => over.abort(), this.link.at.some(isFar) ? longestFarHello : longestHello);
    try {
      const { at, said } = await Promise.any(
        this.link.at.map(async (at) => {
          const answer = await fetch(this.url(at, '/voices'), {
            headers: this.headers(),
            signal: over.signal,
          });
          if (answer.status === 401) throw new PcKey();
          if (!answer.ok) throw new PcGone();
          return { at, said: (await answer.json()) as PcAnswer };
        }),
      );
      // The old address may be the one at home, and the phone somewhere else by now.
      this.home = at;
      return said;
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

  /** The files that wait for this phone, with where each can be fetched. */
  async waiting(): Promise<(PcFile & { url: string; headers: Record<string, string> })[]> {
    if (!this.home) await this.hello();
    const answer = await fetch(this.url(this.home!, '/waiting'), { headers: this.headers() });
    if (!answer.ok) throw new PcGone();
    const { files } = (await answer.json()) as { files: PcFile[] };
    return files
      .filter(({ id }) => /^[0-9a-f]{16}$/.test(id))
      .map(({ id, name }) => ({
        id,
        name,
        url: this.url(this.home!, `/waiting/${id}`),
        headers: this.headers(),
      }));
  }
  /** The PC doesn't keep what the phone has. */
  async drop(id: string): Promise<void> {
    if (!this.home) await this.hello();
    await fetch(this.url(this.home!, `/waiting/${id}`), { method: 'DELETE', headers: this.headers() });
  }

  say = inTurn((text, voice, signal) => this.ask(text, voice, signal));

  private async *ask(text: string, voice: string, signal: AbortSignal) {
    const known = this.home;
    if (!known) await this.hello();
    const over = new AbortController();
    const stop = () => over.abort();
    signal.addEventListener('abort', stop);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = async () => {
      const at = this.home!;
      const first = new AbortController();
      const stopFirst = () => first.abort();
      over.signal.addEventListener('abort', stopFirst);
      timer = setTimeout(stopFirst, isFar(at) ? longestFarHello : longestHello);
      return fetch(this.url(at, '/say'), {
        method: 'POST',
        headers: { ...this.headers(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice }),
        signal: first.signal,
      });
    };
    try {
      const answer = await start().catch(async (error) => {
        clearTimeout(timer);
        if (!known || signal.aborted) throw error;
        // The phone left the house, or came back. The PC may still be there at its other address.
        await this.hello();
        if (signal.aborted) throw error;
        return start();
      });
      if (!answer.ok || !answer.body) throw new PcGone();
      const reader = answer.body.getReader();
      const pieces = new PieceReader();
      let hasBegun = false;
      while (!pieces.isEnded) {
        clearTimeout(timer);
        // The PC may have to open the voice first, or finish another line.
        timer = setTimeout(stop, hasBegun ? longestGap : longestFirstSound);
        const { done, value } = await reader.read();
        if (done) break;
        hasBegun = true;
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
