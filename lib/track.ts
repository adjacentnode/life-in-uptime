import type { Episode } from "./episodes";

/** One voice in a mix. */
export interface Part {
  name: string;
  /** Seconds into the mix. */
  at: number;
  /** A few of the words they say in it. */
  line: string;
  /** The same words in the full episode. */
  href: string;
}

/** The little a play button needs to know about an episode, or about a mix. */
export interface Track {
  number: string;
  slug: string;
  title: string;
  guest: string;
  src: string;
  seconds: number;
  /** Only a mix has these. */
  parts?: Part[];
}

export function toTrack(episode: Episode): Track {
  const { number, slug, title, guest, audioUrl, seconds } = episode;
  return { number, slug, title, guest, src: audioUrl, seconds };
}

export function partAt(track: Track | null, time: number): number {
  if (!track?.parts) return -1;
  let now = 0;
  track.parts.forEach((part, i) => {
    if (part.at <= time + 0.05) now = i;
  });
  return now;
}
