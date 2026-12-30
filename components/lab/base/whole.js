/**
 * Keeps together what is read as one. A compound («pro-code») never breaks at its hyphen: an invisible joiner holds it. A
 * word of one or two letters, or one that denies, stays with the next: «semanas, no en trimestres» breaks at the comma.
 */
export const whole = (text) => text
  .replace(/(\p{L})-(\p{L})/gu, '$1-\u2060$2')
  .replace(/(?<![\p{L}\p{N}])(\p{L}{1,2}|not|sin|without) (?=\S)/giu, '$1\u00a0');
