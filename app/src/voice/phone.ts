/** The iPhone's own voices. They need no PC and no internet, and tell which word they are at. */

import * as Speech from 'expo-speech';

import type { Language } from '@/domain/language';

export type PhoneVoice = { id: string; name: string; language: string; isBetter: boolean };

/**
 * The rate that makes Apple's voices talk that many times as fast, which isn't a plain multiple. Measured for
 * Press Pause, in its scripts/speech-rates.swift.
 */
const rates: Record<number, number> = { 0.75: 0.65, 1: 1, 1.25: 1.09, 1.5: 1.17, 1.75: 1.24, 2: 1.31 };

type Events = {
  onStart: () => void;
  onWord: (place: number) => void;
  onDone: () => void;
  onError: () => void;
};

export function sayOnPhone(
  text: string,
  voice: string | null,
  speed: number,
  events: Events,
  language: Language,
): void {
  Speech.speak(text, {
    // Each voice knows one language, and those that are picked are English.
    language: language === 'fr' ? 'fr-FR' : 'en-US',
    voice: language === 'fr' ? undefined : (voice ?? undefined),
    rate: process.env.EXPO_OS === 'ios' ? (rates[speed] ?? 1) : speed,
    onStart: events.onStart,
    onBoundary: ({ charIndex }: { charIndex: number }) => events.onWord(charIndex),
    onDone: events.onDone,
    onError: events.onError,
  });
}

export const hushPhone = (): Promise<void> => Speech.stop().catch(() => undefined);

/** Good ones first. The joke voices, such as bells, are left out. */
export async function phoneVoices(): Promise<PhoneVoice[]> {
  const all = await Speech.getAvailableVoicesAsync();
  return all
    .filter(
      ({ identifier, language }) =>
        /^en/i.test(language) && !/speech\.synthesis\.voice|eloquence/i.test(identifier),
    )
    .map(({ identifier, name, language, quality }) => ({
      id: identifier,
      name,
      language,
      isBetter: quality === Speech.VoiceQuality.Enhanced || /premium|enhanced/i.test(identifier),
    }))
    .sort((a, b) => Number(b.isBetter) - Number(a.isBetter) || a.name.localeCompare(b.name));
}
