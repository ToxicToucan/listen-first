/** How far a download of voices is. */
export type PackState =
  /** This iPhone can't run it. */
  | { kind: 'none' }
  | { kind: 'absent' }
  | { kind: 'loading'; done: number }
  | { kind: 'preparing' }
  | { kind: 'ready' }
  | { kind: 'failed'; reason: string };
