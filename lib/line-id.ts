/**
 * A shared line has a short address: /line/026-41 is all of paragraph 41 in
 * episode 26, and /line/026-41-2-3 is its second and third sentences.
 */
export interface LineRef { number: string; paragraph: number; from: number; to: number }

const ID = /^(\d{3,4})-(0|[1-9]\d{0,3})(?:-([1-9]\d?)-([1-9]\d?))?$/;
/** A paragraph shorter than this rarely says anything by itself. */
export const SHAREABLE = 70;
const COMFORTABLE = 240;

export function toSentences(text: string): string[] {
  return text.trim().split(/(?<=[.?!])\s+(?=[A-Z"“'‘0-9])/);
}

/** `from` and `to` count sentences from 1. Left out, the line is the whole paragraph. */
export function lineId({ number, paragraph, from, to }: LineRef, count: number): string {
  return from === 1 && to === count ? `${number}-${paragraph}` : `${number}-${paragraph}-${from}-${to}`;
}

export function parseLineId(id: string): (Omit<LineRef, "from" | "to"> & { from: number | null; to: number | null }) | null {
  const match = ID.exec(id);
  if (!match) return null;
  const [, number, paragraph, from, to] = match;
  return { number, paragraph: Number(paragraph), from: from ? Number(from) : null, to: to ? Number(to) : null };
}

/** What the share window starts with: the first sentences that read well on a picture, past any "Yep." */
export function firstPick(sentences: string[]): [from: number, to: number] {
  const start = Math.max(0, sentences.findIndex((sentence) => sentence.length >= 25));
  let to = start;
  let length = 0;
  for (const sentence of sentences.slice(start)) {
    length += sentence.length;
    if (to > start && length > COMFORTABLE) break;
    to++;
  }
  return [start + 1, to];
}
