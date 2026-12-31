/** Comics are lettered in capitals. Voices spell short words out then, and a translator takes them for names. */

/** Capitals become small letters. It keeps its length. */
export const quiet = (text: string) =>
  [...text]
    .map((letter) => {
      const small = letter.toLowerCase();
      return small.length === letter.length ? small : letter;
    })
    .join('');

/** Gives quiet text its large letters back: one for each sentence, and the English "I". */
export const sentenceCase = (text: string) =>
  text
    .replace(/(^|[.!?…]\s+)([^\p{L}\p{N}]*)(\p{Ll})/gu, (_, before, signs, first) => {
      const large = (first as string).toUpperCase();
      return `${before}${signs}${large.length === first.length ? large : first}`;
    })
    .replace(/(?<![\p{L}\p{N}'’])i(?=(?:['’](?:m|ll|ve|d))?(?![\p{L}\p{N}'’-]))/gu, 'I');

export const isLoud = (text: string) => {
  const letters = text.match(/\p{L}/gu) ?? [];
  const large = letters.filter((letter) => letter !== letter.toLowerCase()).length;
  return letters.length > 3 && large > letters.length * 0.8;
};
