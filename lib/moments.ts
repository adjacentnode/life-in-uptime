import type { Quote } from "@/data/moments";
import { getTurns, type Episode } from "./episodes";

export interface Moment extends Quote {
  episode: Episode;
  /** Seconds into the episode, or null when the transcript has no times. */
  at: number | null;
  paragraph: number;
}

const flat = (text: string) => text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ");

/** Finds where in the episode a quote is said. */
export function locate(quote: Quote, episodes: Episode[]): Moment | null {
  const episode = episodes.find((entry) => entry.number === quote.number);
  if (!episode) return null;
  const paragraphs = getTurns(episode.number, episode.seconds).flatMap((turn) => turn.paragraphs);
  const needle = flat(quote.text);
  for (let i = 0; i < paragraphs.length; i++) {
    const own = flat(paragraphs[i].text);
    const both = `${own} ${flat(paragraphs[i + 1]?.text ?? "")}`;
    const found = both.indexOf(needle);
    if (found < 0 || found > own.length) continue;
    const start = paragraphs[i].at;
    const next = paragraphs[i + 1]?.at ?? start;
    const at = start === null || next === null ? start : Math.max(0, Math.floor(start + ((next - start) * found) / own.length) - 1);
    return { ...quote, episode, at, paragraph: paragraphs[i].index };
  }
  return null;
}
