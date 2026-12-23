import timingsFile from "@/data/timings.json";
import { YOUTUBE_PLAYLIST_ID } from "./show";
import { parseTranscript, timeTurns, type TimedTurn } from "./transcript-parse";
import { transcripts, type EpisodeTranscript } from "./transcripts";

const RSS_URL = "https://packetpushers.net/podcast/life-in-uptime/feed/";
const YOUTUBE_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=${YOUTUBE_PLAYLIST_ID}`;
const HOUR = 3600;
const timings = timingsFile as Record<string, (number | null)[]>;

export interface Episode {
  /** "028" */
  number: string;
  slug: string;
  title: string;
  guest: string;
  guestRole: string;
  guestLinkedIn: string;
  description: string;
  /** ISO date */
  date: string;
  seconds: number;
  audioUrl: string;
  packetPushersUrl: string;
  youtubeId: string;
  hasTranscript: boolean;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(parseInt(code, 10)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function tag(xml: string, name: string): string {
  const match = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i").exec(xml);
  if (!match) return "";
  return match[1].replace(/<!\[CDATA\[|\]\]>/g, "").trim();
}

function plain(html: string): string {
  return decodeEntities(html.replace(/<a[^>]*excerpt-read-more[\s\S]*?<\/a>/gi, "…").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s+…/g, "…")
    .trim();
}

export function parseDuration(raw: string): number {
  const parts = raw.trim().split(":").map(Number);
  if (!raw.trim() || parts.some(Number.isNaN)) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

export function cleanTitle(title: string): string {
  const clean = title.replace(/^LIU\d+:\s*/i, "").trim();
  return clean.includes(":") ? clean : clean.replace(/\s+-\s+/, ": ");
}

/** The episode's own description, without the sponsor copy that follows it. */
function cleanDescription(text: string): string {
  return text.split(/\s*AdSpot Sponsor/i)[0].replace(/\\"/g, '"').trim();
}

function role(t: EpisodeTranscript): string {
  const title = t.guestTitle
    .replace(/\s*\(Cisco certification content writer\)/, "")
    .replace(/^./, (c) => c.toUpperCase());
  const company = t.guestCompany;
  const says = company && title.toLowerCase().includes(company.toLowerCase().split(" ")[0]);
  return [title, says ? "" : company].filter(Boolean).join(", ");
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");
}

export function youtubeId(url: string): string {
  return /(?:youtu\.be\/|v=)([\w-]{11})/.exec(url)?.[1] ?? "";
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, { next: { revalidate: HOUR } });
  if (!response.ok) throw new Error(`${response.status} from ${url}`);
  return response.text();
}

/** New episodes reach the YouTube playlist before anyone adds them here by hand. */
async function youtubeIds(): Promise<Map<string, string>> {
  const ids = new Map<string, string>([["000", "rvSWVktgfjY"]]);
  try {
    const xml = await fetchText(YOUTUBE_URL);
    for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
      const number = /LIU(\d{3})/i.exec(tag(entry, "title"))?.[1];
      const id = tag(entry, "yt:videoId");
      if (number && id) ids.set(number, id);
    }
  } catch (error) {
    console.error("YouTube playlist unavailable:", error);
  }
  return ids;
}

function fromTranscript(t: EpisodeTranscript): Episode {
  return {
    number: t.episodeNumber,
    slug: t.slug,
    title: cleanTitle(t.title),
    guest: t.guest,
    guestRole: role(t),
    guestLinkedIn: t.guestLinkedIn,
    description: cleanDescription(t.description),
    date: new Date(`${t.airDate} 12:00 UTC`).toISOString(),
    seconds: 0,
    audioUrl: "",
    packetPushersUrl: t.packetPushersUrl,
    youtubeId: youtubeId(t.youtubeUrl),
    hasTranscript: true,
  };
}

/** Every episode, newest first. The feed is the source, transcripts add the rest. */
export async function getEpisodes(): Promise<Episode[]> {
  const known = new Map(transcripts.map((t) => [t.episodeNumber, fromTranscript(t)]));
  try {
    const [xml, videos] = await Promise.all([fetchText(RSS_URL), youtubeIds()]);
    const episodes: Episode[] = [];
    for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const rawTitle = plain(tag(item, "title"));
      const number = (/^LIU(\d+)/i.exec(rawTitle)?.[1] ?? tag(item, "itunes:episode")).padStart(3, "0");
      if (!/^\d{3,}$/.test(number) || /^0+$/.test(number) !== /^LIU000/i.test(rawTitle)) continue;
      const base = known.get(number);
      known.delete(number);
      const title = base?.title || cleanTitle(rawTitle.replace(/\s+–\s+/g, " - "));
      episodes.push({
        number,
        slug: base?.slug ?? `ep-${number}-${slugify(title)}`,
        title,
        guest: base?.guest ?? "",
        guestRole: base?.guestRole ?? "",
        guestLinkedIn: base?.guestLinkedIn ?? "",
        description: base?.description || plain(tag(item, "description")),
        date: new Date(tag(item, "pubDate")).toISOString(),
        seconds: parseDuration(tag(item, "itunes:duration")),
        audioUrl: /<enclosure[^>]+url="([^"]+)"/i.exec(item)?.[1] ?? "",
        packetPushersUrl: plain(tag(item, "link")) || base?.packetPushersUrl || "",
        youtubeId: base?.youtubeId || videos.get(number) || "",
        hasTranscript: Boolean(base),
      });
    }
    if (!episodes.length) throw new Error("The feed had no episodes in it");
    return [...episodes, ...known.values()].sort((a, b) => b.number.localeCompare(a.number));
  } catch (error) {
    // On the live site, failing here keeps the last good version of the page up.
    // At build time there is nothing to keep, so build from the transcripts.
    if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.error("Podcast feed unavailable, using the saved transcripts:", error);
    return [...known.values()].sort((a, b) => b.number.localeCompare(a.number));
  }
}

const turnsCache = new Map<string, TimedTurn[]>();

export function getTurns(number: string, seconds: number): TimedTurn[] {
  const key = `${number}:${seconds}`;
  let turns = turnsCache.get(key);
  if (!turns) {
    const t = transcripts.find((entry) => entry.episodeNumber === number);
    turns = t ? timeTurns(parseTranscript(t.transcript, t.guest), seconds, timings[number]) : [];
    turnsCache.set(key, turns);
  }
  return turns;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });
}

export function formatLength(seconds: number): string {
  if (!seconds) return "";
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} hr ${minutes % 60 ? `${minutes % 60} min` : ""}`.trim();
}
