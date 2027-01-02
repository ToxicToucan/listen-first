/** A recording on its way in, with the text that belongs to it. `recording.ts` has the work. */

import type { HeardWord } from '@/domain/heard';
import type { Language } from '@/domain/language';
import type { Paragraph } from '@/domain/text';

import { store } from './store';

export type OwnText = {
  name: string;
  paragraphs: Paragraph[];
  /** Subtitles say by themselves when each word comes. */
  words: HeardWord[] | null;
};
type Adding = {
  /** Files from Home or another app, until the page for them is there. */
  waiting: { file: string; name: string; type?: string }[];
  sound: { file: string; name: string } | null;
  text: OwnText | null;
  language: Language;
  step: 'pick' | 'keep' | 'hear';
  /** How far this step is, from 0 to 1. */
  share: number;
  problem: string | null;
  /** The text is of something else, and what was heard can be shown in its place. */
  isOther: boolean;
};
export const noAdding: Adding = {
  waiting: [],
  sound: null,
  text: null,
  language: 'fr',
  step: 'pick',
  share: 0,
  problem: null,
  isOther: false,
};
export const adding = store<Adding>(noAdding);

const soundEnding = /\.(?:mp3|m4a|m4b|aac|wav|aiff?|caf|flac|ogg|opus|mp4|m4v|mov)$/i;
export const isSound = (name: string, type = '') => /^(?:audio|video)\//.test(type) || soundEnding.test(name);
