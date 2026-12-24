import { cache } from "react";
import { getEpisodes, getTurns, type Episode } from "./episodes";
import { lineId, parseLineId, toSentences } from "./line-id";
import { HOSTS } from "./show";

export interface Line {
  id: string;
  episode: Episode;
  paragraph: number;
  text: string;
  at: number | null;
  /** Full name, and what they do. */
  name: string;
  role: string;
}

/** Looks up a shared line. Null when the address doesn't point at real words. */
export const getLine = cache(async (id: string): Promise<Line | null> => {
  const ref = parseLineId(id);
  if (!ref) return null;
  const episode = (await getEpisodes()).find((e) => e.number === ref.number);
  if (!episode) return null;
  const turns = getTurns(episode.number, episode.seconds);
  const turn = turns.find((t) => t.paragraphs.some((p) => p.index === ref.paragraph));
  const paragraph = turn?.paragraphs.find((p) => p.index === ref.paragraph);
  if (!turn || !paragraph) return null;

  const sentences = toSentences(paragraph.text);
  const from = ref.from ?? 1;
  const to = ref.to ?? sentences.length;
  if (from > to || to > sentences.length) return null;
  // One address per line, so the same words are never two pages.
  if (id !== lineId({ number: ref.number, paragraph: ref.paragraph, from, to }, sentences.length)) return null;

  let at = paragraph.at;
  const before = sentences.slice(0, from - 1).join(" ").length;
  if (at !== null && before) {
    const next = turns.flatMap((t) => t.paragraphs).find((p) => p.index === paragraph.index + 1)?.at ?? at;
    at = Math.max(at, Math.floor(at + ((next - at) * before) / paragraph.text.length) - 1);
  }
  const host = HOSTS.find((h) => h.name.toLowerCase().startsWith(turn.role));
  return {
    id,
    episode,
    paragraph: paragraph.index,
    text: sentences.slice(from - 1, to).join(" "),
    at,
    name: host?.name ?? (turn.role === "guest" ? episode.guest : turn.speaker),
    role: host ? "Co-host of Life in Uptime" : turn.role === "guest" ? episode.guestRole : "",
  };
});
