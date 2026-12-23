// Checks the hand-written data: every quote is word for word in its transcript,
// every pick points at a real episode, and every timing list fits its transcript.
import { readFileSync } from "node:fs";
import { MORE_ADVICE, SITUATIONS, YOUNGER_SELF } from "../data/moments.ts";
import { parseTranscript } from "../lib/transcript-parse.ts";
import { transcripts } from "../lib/transcripts.ts";

const timings = JSON.parse(readFileSync(new URL("../data/timings.json", import.meta.url), "utf8"));
const failures = [];
const flat = (text) => text.toLowerCase().replace(/[’]/g, "'").replace(/\s+/g, " ");
const byNumber = new Map();

for (const t of transcripts) {
  if (byNumber.has(t.episodeNumber)) failures.push(`${t.episodeNumber}: listed twice`);
  const paragraphs = parseTranscript(t.transcript, t.guest).flatMap((turn) => turn.paragraphs);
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

if (failures.length) {
  console.error(`Data problems (${failures.length}):\n- ${failures.join("\n- ")}`);
  process.exit(1);
}
console.log(`Checked ${transcripts.length} transcripts, ${YOUNGER_SELF.length + MORE_ADVICE.length} quotes and ${Object.keys(timings).length} timing lists.`);
