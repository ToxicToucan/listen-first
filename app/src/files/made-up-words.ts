/** What a browser and a simulator "hear" in any recording, because they have no recognizer. The iPhone never uses it. */

import type { HeardWord } from '@/domain/heard';

const said =
  'Le vent se lève sur le port. Orla monte les marches de la tour. Elle compte les tours à voix haute, et personne ne parle.';
export const madeUpWords: HeardWord[] = said
  .split(' ')
  .map((word, at) => [word, 0.3 + at * 0.4, 0.3 + at * 0.4 + 0.35]);
