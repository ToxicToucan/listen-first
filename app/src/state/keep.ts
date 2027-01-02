/** Saves what was changed, and tries again when that fails, so nothing is lost without a word. */

import { Listeners } from '@/domain/listeners';
import { library } from '@/storage/library';

type Job = () => Promise<unknown>;
/** The newest of each name. An older one that fails late is out of date, and isn't tried again. */
const newest = new Map<string, Job>();
const failed = new Map<string, Job>();
const listeners = new Listeners();
/** Called when something couldn't be saved, also the second time. */
export const onTrouble = listeners.add;
/** A busy phone often needs only a moment. */
const soon = 1000;

async function run(name: string, job: Job): Promise<boolean> {
  try {
    await job();
  } catch {
    return false;
  }
  if (newest.get(name) === job) {
    newest.delete(name);
    failed.delete(name);
  }
  return true;
}

/** False when it couldn't be saved. It waits then for another try, and the page says so. */
export async function keep(name: string, job: Job): Promise<boolean> {
  newest.set(name, job);
  if (await run(name, job)) {
    // Saving works again, so what waits has its turn too.
    if (failed.size > 0) void tryAgain();
    return true;
  }
  await new Promise((done) => setTimeout(done, soon));
  if (newest.get(name) !== job) return true;
  if (await run(name, job)) return true;
  failed.set(name, job);
  listeners.tell();
  return false;
}

let trying: Promise<boolean> | null = null;
/** True when nothing waits any more. */
export const tryAgain = (): Promise<boolean> =>
  (trying ??= (async () => {
    for (const [name, job] of [...failed]) await run(name, job);
    return failed.size === 0;
  })().finally(() => void (trying = null)));

export const keepSetting = (name: string, value: string): Promise<boolean> =>
  keep(`setting ${name}`, () => library.setSetting(name, value));
