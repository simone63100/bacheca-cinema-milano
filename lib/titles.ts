/** Second title under the local one: what the film is called where it comes from, readable by everyone. */

/** True when every letter is Latin script (digits, punctuation, accents allowed): "November 1963" yes, "愛のコリーダ" no. */
export const latinLetters = (s: string) => ![...s].some((ch) => /\p{L}/u.test(ch) && !/\p{Script=Latin}/u.test(ch));

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "");

/**
 * The original title when it is in Latin script (La donna che visse due volte → Vertigo), otherwise the
 * English one (Ecco l'impero dei sensi → In the Realm of the Senses). Nothing when it says the same thing
 * as the title already shown.
 */
export function secondTitle(title: string, original: string | null, english: string | null): string | null {
  const pick = original && latinLetters(original) ? original : english;
  if (!pick || !latinLetters(pick) || norm(pick) === norm(title)) return null;
  return pick;
}
