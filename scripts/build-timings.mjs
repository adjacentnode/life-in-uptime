// Matches each transcript paragraph to the moment it is said, using word times
// for the same episode. Two kinds of file work, side by side in one folder:
//
//   <dir>/021.words.json          a list of { text, start } in seconds, from any
//                                 transcriber run on the episode's own MP3
//   <dir>/<video id>.en.json3     YouTube's caption file (the video and the audio
//                                 run the same length)
//
//   yt-dlp --skip-download --write-auto-subs --sub-langs en --sub-format json3 -o '<dir>/%(id)s' <video>
//   node scripts/build-timings.mjs <dir>
//
// Episodes with no file keep the timings they already have.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { transcripts } from "../lib/transcripts.ts";
import { parseTranscript, timeTurns } from "../lib/transcript-parse.ts";

const dir = process.argv[2];
if (!dir) throw new Error("Pass the folder that holds the caption files.");
const target = new URL("../data/timings.json", import.meta.url);
const timings = existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : {};
const norm = (word) => word.toLowerCase().replace(/[^a-z0-9]/g, "");

function captionWords(file) {
  const words = [];
  if (file.endsWith(".words.json")) {
    for (const { text, start } of JSON.parse(readFileSync(file, "utf8"))) {
      for (const piece of text.split(/\s+/)) if (norm(piece)) words.push({ w: norm(piece), at: start });
    }
    return words;
  }
  for (const event of JSON.parse(readFileSync(file, "utf8")).events ?? []) {
    for (const seg of event.segs ?? []) {
      const at = (event.tStartMs + (seg.tOffsetMs ?? 0)) / 1000;
      for (const piece of seg.utf8.split(/\s+/)) if (norm(piece)) words.push({ w: norm(piece), at });
    }
  }
  return words;
}

/** Anchors on runs of 4 words that appear once in each text, kept in order. */
function anchors(a, b) {
  const grams = (list) => {
    const map = new Map();
    for (let i = 0; i + 3 < list.length; i++) {
      const key = `${list[i]} ${list[i + 1]} ${list[i + 2]} ${list[i + 3]}`;
      map.set(key, map.has(key) ? -1 : i);
    }
    return map;
  };
  const other = grams(b);
  const pairs = [];
  for (const [key, i] of grams(a)) if (i >= 0 && other.get(key) >= 0) pairs.push([i, other.get(key)]);
  pairs.sort((x, y) => x[0] - y[0]);
  // Longest run of pairs that moves forward in both texts.
  const tails = [];
  const prev = new Array(pairs.length).fill(-1);
  pairs.forEach(([, j], k) => {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (pairs[tails[mid]][1] < j) lo = mid + 1;
      else hi = mid;
    }
    if (lo > 0) prev[k] = tails[lo - 1];
    tails[lo] = k;
  });
  const chain = [];
  for (let k = tails[tails.length - 1] ?? -1; k >= 0; k = prev[k]) chain.push(pairs[k]);
  return chain.reverse();
}

for (const episode of transcripts) {
  const id = episode.youtubeUrl.match(/(?:youtu\.be\/|v=)([\w-]{11})/)?.[1];
  const file = [`${dir}/${episode.episodeNumber}.words.json`, `${dir}/${id}.en.json3`].find(existsSync);
  if (!file) continue;
  const paragraphs = parseTranscript(episode.transcript, episode.guest).flatMap((turn) => turn.paragraphs);
  const spoken = [];
  const starts = paragraphs.map((text) => {
    const at = spoken.length;
    for (const word of text.split(/\s+/)) if (norm(word)) spoken.push(norm(word));
    return at;
  });
  const captions = captionWords(file);
  const chain = anchors(spoken, captions.map((c) => c.w));
  let k = 0;
  let worst = 0;
  timings[episode.episodeNumber] = starts.map((start) => {
    while (k + 1 < chain.length && chain[k + 1][0] <= start) k++;
    const before = chain[k][0] <= start ? chain[k] : [0, 0];
    const after = chain[k][0] <= start ? chain[k + 1] : chain[k];
    const gap = after ? after[0] - before[0] : 1;
    const share = after ? (start - before[0]) / gap : 0;
    worst = Math.max(worst, Math.min(start - before[0], after ? after[0] - start : 0));
    const j = after ? before[1] + share * (after[1] - before[1]) : before[1] + start - before[0];
    return Math.floor(captions[Math.min(captions.length - 1, Math.round(j))].at);
  });
  const list = timings[episode.episodeNumber];
  // Speaker times inside the transcript, where there are any, are a second opinion.
  const own = timeTurns(parseTranscript(episode.transcript, episode.guest), 0).filter((t, i, all) => t.paragraphs[0].at !== null && all.length > i);
  const drift = own.map((t) => Math.abs(t.paragraphs[0].at - list[t.paragraphs[0].index])).sort((x, y) => x - y);
  console.log(
    episode.episodeNumber,
    `${list.length} paragraphs, ${chain.length} anchors over ${spoken.length} words, farthest from an anchor ${worst} words`,
    list.every((v, i) => i === 0 || v >= list[i - 1]) ? "in order" : "OUT OF ORDER",
    drift.length ? `median ${drift[drift.length >> 1]}s from the transcript's own times` : "",
  );
}
writeFileSync(target, JSON.stringify(timings).replace(/\],"/g, '],\n"') + "\n");
