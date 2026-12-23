/**
 * Turns a raw episode transcript into speaker turns made of short paragraphs.
 *
 * Transcripts arrive in a few shapes, and all of them are read here:
 *   Kevin Nanns (0:02 - 0:33) text on the same line
 *   Kevin Nanns (0:05 - 1:08)   then text on the next lines
 *   [Kevin]                     then text on the next lines
 *   [Joe] (47:16 - 47:17)       then text on the next lines
 */
export type Role = "kevin" | "alexis" | "guest" | "other";
export interface Turn {
  speaker: string;
  role: Role;
  start: number | null;
  paragraphs: string[];
}
export interface TimedParagraph { text: string; at: number | null; index: number }
export interface TimedTurn { speaker: string; role: Role; paragraphs: TimedParagraph[] }

const TIME = String.raw`\d{1,2}:\d{2}(?::\d{2})?`;
const RANGE = String.raw`\((${TIME})(?:\s*-\s*${TIME})?\)`;
const BRACKET = new RegExp(String.raw`^\[([^\]\n]{2,40})\]\s*(?:${RANGE})?\s*(.*)$`);
const NAMED = new RegExp(String.raw`^([A-Z][\p{L}\d.'’ -]{1,40}?)\s+${RANGE}\s*(.*)$`, "u");
const TARGET_WORDS = 70;

export function toSeconds(clock: string): number {
  return clock.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

export function toClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${rest}` : `${m}:${rest}`;
}

function identify(raw: string, guest: string): { speaker: string; role: Role } {
  const name = raw.trim();
  const first = name.split(" ")[0].toLowerCase();
  if (first === "kevin") return { speaker: "Kevin", role: "kevin" };
  if (first === "alexis") return { speaker: "Alexis", role: "alexis" };
  if (guest && guest.toLowerCase().split(" ").includes(first)) return { speaker: guest.split(" ")[0], role: "guest" };
  if (/^speaker/i.test(name)) return { speaker: "Someone", role: "other" };
  return { speaker: name, role: "other" };
}

function splitParagraphs(text: string): string[] {
  const sentences = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.?!])\s+(?=[A-Z"“'‘0-9])/)
    .flatMap((sentence) => {
      // Some stretches were transcribed with no full stops at all.
      const words = sentence.split(" ");
      if (words.length <= TARGET_WORDS * 1.6) return [sentence];
      const pieces: string[] = [];
      for (let i = 0; i < words.length; i += TARGET_WORDS) pieces.push(words.slice(i, i + TARGET_WORDS).join(" "));
      return pieces;
    });
  const out: string[] = [];
  let current: string[] = [];
  let words = 0;
  for (const sentence of sentences) {
    const count = sentence.split(" ").length;
    if (words > 0 && words + count > TARGET_WORDS) {
      out.push(current.join(" "));
      current = [];
      words = 0;
    }
    current.push(sentence);
    words += count;
  }
  if (current.length) out.push(current.join(" "));
  return out.filter(Boolean);
}

export function parseTranscript(raw: string, guest: string): Turn[] {
  // A few transcripts have a speaker tag in the middle of a line. Only names
  // that also start a line somewhere are moved onto their own line.
  const names = new Set([...raw.matchAll(/^\[([^\]\n]{2,40})\]/gm)].map((m) => m[1]));
  let text = raw;
  for (const name of names) text = text.split(`] [${name}]`).join(`]\n[${name}]`).split(` [${name}]`).join(`\n[${name}]`);

  const blocks: { speaker: string; role: Role; start: number | null; text: string }[] = [];
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const match = BRACKET.exec(trimmed) || NAMED.exec(trimmed);
    if (match) {
      const who = identify(match[1], guest);
      const last = blocks[blocks.length - 1];
      if (last && last.speaker === who.speaker) last.text += ` ${match[3]}`;
      else blocks.push({ ...who, start: match[2] ? toSeconds(match[2]) : null, text: match[3] });
    } else if (blocks.length) {
      blocks[blocks.length - 1].text += ` ${trimmed}`;
    } else {
      blocks.push({ speaker: "", role: "other", start: null, text: trimmed });
    }
  }
  return blocks
    .map(({ text: body, ...rest }) => ({ ...rest, paragraphs: splitParagraphs(body) }))
    .filter((turn) => turn.paragraphs.length > 0);
}

/**
 * Puts a start time on every paragraph. `timings` is one number per paragraph,
 * made by scripts/build-timings.mjs. Without it, a transcript that carries its
 * own speaker times is spread out between them, and anything else stays untimed.
 */
export function timeTurns(turns: Turn[], total: number, timings?: (number | null)[]): TimedTurn[] {
  const count = turns.reduce((n, turn) => n + turn.paragraphs.length, 0);
  const usable = timings && timings.length === count ? timings : null;
  let index = 0;
  return turns.map((turn, t) => {
    let at = turn.start;
    let perWord = 0;
    if (!usable && at !== null) {
      const next = turns.slice(t + 1).find((other) => other.start !== null)?.start ?? total;
      const words = turn.paragraphs.join(" ").split(" ").length;
      perWord = next > at ? (next - at) / words : 0;
    }
    return {
      speaker: turn.speaker,
      role: turn.role,
      paragraphs: turn.paragraphs.map((text) => {
        const start = usable ? usable[index] : at === null ? null : Math.round(at);
        if (!usable && at !== null) at += perWord * text.split(" ").length;
        return { text, at: start, index: index++ };
      }),
    };
  });
}
