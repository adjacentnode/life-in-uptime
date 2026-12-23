import type { Episode } from "./episodes";

/** The little a play button needs to know about an episode. */
export interface Track {
  number: string;
  slug: string;
  title: string;
  guest: string;
  src: string;
  seconds: number;
}

export function toTrack(episode: Episode): Track {
  const { number, slug, title, guest, audioUrl, seconds } = episode;
  return { number, slug, title, guest, src: audioUrl, seconds };
}
