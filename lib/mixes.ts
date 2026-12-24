import mixesFile from "@/data/mixes.json";
import type { Situation } from "@/data/moments";
import { getTurns, type Episode } from "./episodes";
import { HOSTS } from "./show";
import type { Part, Track } from "./track";

interface MixFile { seconds: number; parts: { number: string; paragraph: number; at: number; line: string }[] }
const mixes = mixesFile as Record<string, MixFile | undefined>;

/** The guests on one situation, back to back. Null when there is no mix for it. */
export function getMix({ id, mix }: Situation, episodes: Episode[]): Track | null {
  const file = mixes[id];
  if (!file) return null;
  const parts = file.parts.flatMap(({ number, paragraph, at, line }): Part[] => {
    const episode = episodes.find((e) => e.number === number);
    const turn = episode && getTurns(number, episode.seconds).find((t) => t.paragraphs.some((p) => p.index === paragraph));
    if (!episode || !turn) return [];
    const host = HOSTS.find((h) => h.name.toLowerCase().startsWith(turn.role));
    return [{ name: host?.name ?? episode.guest, at, line, href: `/episodes/${episode.slug}#p${paragraph}` }];
  });
  return { number: `mix-${id}`, slug: "", title: mix, guest: "", src: `/mixes/${id}.mp3`, seconds: file.seconds, parts };
}
