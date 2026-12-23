import Link from "next/link";
import type { Moment } from "@/lib/moments";
import { toTrack } from "@/lib/track";
import { toClock } from "@/lib/transcript-parse";
import PlayButton from "./PlayButton";

/** Something a guest said, with a button that plays them saying it. */
export default function QuoteBlock({ moment, big = false, note }: { moment: Moment; big?: boolean; note?: string }) {
  const { episode, at, text, paragraph } = moment;
  return (
    <figure className="flex h-full flex-col">
      <blockquote className={`spoken text-balance ${big ? "text-[clamp(2rem,4.6vw,3.7rem)] leading-[1.14] tracking-tight" : "flex-1 text-[1.35rem] leading-snug"}`}>
        “{text}”
      </blockquote>
      <figcaption className={`flex ${big ? "mt-8" : "mt-5"} items-center gap-4`}>
        <PlayButton
          icon
          track={toTrack(episode)}
          at={at}
          label={at === null ? `Play the episode with ${episode.guest}` : `Hear ${episode.guest} say it, at ${toClock(at)}`}
          event={`quote_${episode.number}`}
          className="shrink-0"
        />
        <span className="leading-snug">
          <Link href={`/episodes/${episode.slug}#p${paragraph}`} className="font-semibold hover:underline">{episode.guest}</Link>
          <span className="block opacity-80">{episode.guestRole}</span>
          {at !== null && <span className="block opacity-80">Plays from {toClock(at)}</span>}
          {note && <span className="block opacity-80">{note}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
