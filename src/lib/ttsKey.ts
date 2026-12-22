/** The same text always gets the same key, on the site and in scripts/tts-items.ts */
export function ttsKey(lines: { t: string; v: string }[]): string {
  return JSON.stringify(lines.map((l) => [l.t, l.v]));
}
