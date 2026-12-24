// Checks the hand-written data: every quote is word for word in its transcript,
// every pick points at a real episode, and every timing list fits its transcript.
import { existsSync, readFileSync } from "node:fs";
import { MORE_ADVICE, SITUATIONS, YOUNGER_SELF } from "../data/moments.ts";
import { parseTranscript } from "../lib/transcript-parse.ts";
import { transcripts } from "../lib/transcripts.ts";

const timings = JSON.parse(readFileSync(new URL("../data/timings.json", import.meta.url), "utf8"));
const mixes = JSON.parse(readFileSync(new URL("../data/mixes.json", import.meta.url), "utf8"));
const chapters = JSON.parse(readFileSync(new URL("../data/chapters.json", import.meta.url), "utf8"));
const failures = [];
const lengths = new Map();
const flat = (text) => text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ");
const byNumber = new Map();

for (const t of transcripts) {
  if (byNumber.has(t.episodeNumber)) failures.push(`${t.episodeNumber}: listed twice`);
  const paragraphs = parseTranscript(t.transcript, t.guest).flatMap((turn) => turn.paragraphs);
  lengths.set(t.episodeNumber, paragraphs.length);
  byNumber.set(t.episodeNumber, flat(paragraphs.join(" ")));
  if (!t.slug.startsWith(`ep-${t.episodeNumber}-`)) failures.push(`${t.episodeNumber}: slug ${t.slug} does not match its number`);
  if (Number.isNaN(Date.parse(t.airDate))) failures.push(`${t.episodeNumber}: air date "${t.airDate}" is not a date`);
  if (t.guestLinkedIn && !t.guestLinkedIn.startsWith("https://")) failures.push(`${t.episodeNumber}: LinkedIn link needs https://`);
  // Guests' addresses must never get in here. The show's own are fine.
  if (/[^\s@]+@(?!packetpushers\.net)[^\s@]+\.[a-z]{2,}/i.test(t.transcript + t.description)) failures.push(`${t.episodeNumber}: has an email address in it`);
  const times = timings[t.episodeNumber];
  if (times && times.length !== paragraphs.length) {
    failures.push(`${t.episodeNumber}: ${times.length} timings for ${paragraphs.length} paragraphs, run scripts/build-timings.mjs again`);
  }
}
for (const quote of [...YOUNGER_SELF, ...MORE_ADVICE]) {
  if (!byNumber.get(quote.number)?.includes(flat(quote.text))) failures.push(`${quote.number}: quote is not in the transcript: "${quote.text}"`);
}
for (const situation of SITUATIONS) {
  for (const pick of situation.picks) if (!byNumber.has(pick.number)) failures.push(`${situation.id}: no episode ${pick.number}`);
}
for (const [id, { seconds, parts }] of Object.entries(mixes)) {
  if (!SITUATIONS.some((s) => s.id === id)) failures.push(`mix ${id}: no situation has this id`);
  if (!existsSync(new URL(`../public/mixes/${id}.mp3`, import.meta.url))) failures.push(`mix ${id}: public/mixes/${id}.mp3 is missing`);
  let last = -1;
  for (const { number, paragraph, at, line } of parts) {
    if (!byNumber.get(number)?.includes(flat(line))) failures.push(`mix ${id}: not in episode ${number}: "${line}"`);
    if (!(paragraph < (lengths.get(number) ?? 0))) failures.push(`mix ${id}: episode ${number} has no paragraph ${paragraph}`);
    if (at <= last || at >= seconds) failures.push(`mix ${id}: ${at} seconds is out of order`);
    last = at;
  }
}
for (const [number, list] of Object.entries(chapters)) {
  let last = -1;
  for (const { paragraph, title } of list) {
    if (paragraph <= last || !(paragraph < (lengths.get(number) ?? 0))) failures.push(`${number}: chapter "${title}" points at paragraph ${paragraph}`);
    last = paragraph;
  }
}

if (failures.length) {
  console.error(`Data problems (${failures.length}):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log(`Checked ${transcripts.length} transcripts, ${YOUNGER_SELF.length + MORE_ADVICE.length} quotes, ${Object.keys(timings).length} timing lists, ${Object.keys(mixes).length} mixes and chapters for ${Object.keys(chapters).length} episodes.`);
