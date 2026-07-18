/** Estimates reading time in minutes from plain text (~220 wpm). */
export function readingTimeFromText(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
