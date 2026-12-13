/** Splits a flavour name into at most two balanced title lines. */
export function splitTitle(name: string): string[] {
  if (name.includes('&')) {
    const [a, b] = name.split('&');
    return [`${a.trim()} &`, b.trim()];
  }
  const words = name.split(' ');
  if (words.length === 1) return [name];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

export const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');
