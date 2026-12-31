/** iOS hands every link and opened file to this first. The desk takes those it knows, and shows the page itself. */

import { takeLink } from '@/state/desk';

export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }): string | null {
  if (takeLink(path)) return initial ? '/' : null;
  return path;
}
