import { NextResponse, type NextRequest } from "next/server";
import { getEpisodes, getTurns } from "@/lib/episodes";
import type { Role } from "@/lib/transcript-parse";

export interface SearchLine { paragraph: number; at: number | null; speaker: string; role: Role; text: string }
export interface SearchHit { number: string; total: number; lines: SearchLine[] }
export interface SearchResponse { query: string; hits: SearchHit[] }

const LINES_PER_EPISODE = 3;
const EXCERPT = 210;
const flat = (text: string) => text.toLowerCase().replace(/[’]/g, "'");

/** The part of a paragraph around the match, cut at word breaks. */
function excerpt(text: string, at: number): string {
  if (text.length <= EXCERPT) return text;
  let start = Math.max(0, at - 70);
  if (start > 0) start = text.indexOf(" ", start) + 1;
  let end = Math.min(text.length, start + EXCERPT);
  if (end < text.length) end = text.lastIndexOf(" ", end);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

/** Looks for a phrase, or for all of the words, in everything said on the show. */
export async function GET(request: NextRequest) {
  const query = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  const phrase = flat(query).replace(/\s+/g, " ");
  if (phrase.length < 2) return NextResponse.json({ query, hits: [] } satisfies SearchResponse);
  const words = phrase.split(" ").filter((word) => word.length > 1);
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const starts = (text: string) => new RegExp(`(?<![a-z0-9])${escape(text)}`);
  const whole = starts(phrase);
  const each = words.map(starts);

  const hits: SearchHit[] = [];
  for (const episode of await getEpisodes()) {
    const exact: SearchLine[] = [];
    const loose: SearchLine[] = [];
    for (const turn of getTurns(episode.number, episode.seconds)) {
      for (const { text, at, index } of turn.paragraphs) {
        const body = flat(text);
        const full = body.search(whole);
        const line = (from: number) => ({ paragraph: index, at, speaker: turn.speaker, role: turn.role, text: excerpt(text, from) });
        if (full >= 0) exact.push(line(full));
        else if (words.length > 1 && each.every((word) => word.test(body))) loose.push(line(body.search(each[0])));
      }
    }
    const lines = [...exact, ...loose];
    if (lines.length) hits.push({ number: episode.number, total: lines.length, lines: lines.slice(0, LINES_PER_EPISODE) });
  }
  hits.sort((a, b) => b.total - a.total);
  return NextResponse.json({ query, hits } satisfies SearchResponse, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=86400, stale-while-revalidate=86400" },
  });
}
