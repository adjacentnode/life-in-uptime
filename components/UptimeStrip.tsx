"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Track } from "@/lib/track";
import PlayButton from "./PlayButton";

export interface StripEpisode extends Track {
  date: string;
  dateLabel: string;
  length: string;
  guestRole: string;
}

interface Props {
  /** Oldest first. */
  episodes: StripEpisode[];
  months: { label: string; left: number }[];
  /** Where each bar sits, 0 to 100, by air date. */
  positions: number[];
}

/** A status page for the show: one bar per episode, as tall as the episode is long. */
export default function UptimeStrip({ episodes, positions, months }: Props) {
  const [selected, setSelected] = useState(episodes.length - 1);
  const bars = useRef<(HTMLButtonElement | null)[]>([]);
  const longest = Math.max(...episodes.map((e) => e.seconds), 1);
  const episode = episodes[selected];
  if (!episode) return null;

  const nearest = (clientX: number, box: DOMRect) => {
    const at = ((clientX - box.left) / box.width) * 100;
    let best = 0;
    positions.forEach((p, i) => {
      if (Math.abs(p - at) < Math.abs(positions[best] - at)) best = i;
    });
    return best;
  };
  const move = (to: number) => {
    const next = Math.max(0, Math.min(episodes.length - 1, to));
    setSelected(next);
    bars.current[next]?.focus();
  };

  return (
    <div>
      <div
        className="strip"
        role="group"
        aria-label="Every episode by air date. Use the arrow keys to move between them."
        onPointerMove={(e) => setSelected(nearest(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onPointerDown={(e) => setSelected(nearest(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowRight: 1, Home: -episodes.length, End: episodes.length }[e.key];
          if (!step) return;
          e.preventDefault();
          move(selected + step);
        }}
      >
        {episodes.map((e, i) => (
          <button
            key={e.number}
            ref={(el) => { bars.current[i] = el; }}
            type="button"
            tabIndex={i === selected ? 0 : -1}
            aria-pressed={i === selected}
            aria-label={`${e.dateLabel}: ${e.title}`}
            onFocus={() => setSelected(i)}
            className="strip-bar"
            style={{ left: `${positions[i]}%`, height: `${Math.max(12, (e.seconds / longest) * 100)}%` }}
          />
        ))}
      </div>
      <div className="relative mt-2 h-6 text-sm text-slate" aria-hidden="true">
        {months.map((m, i) => (
          <span
            key={m.label}
            className={`absolute whitespace-nowrap ${i === 0 ? "left-0" : i === months.length - 1 ? "right-0" : `-translate-x-1/2 ${i % 2 ? "max-sm:hidden" : ""}`}`}
            style={i === 0 || i === months.length - 1 ? undefined : { left: `${m.left}%` }}
          >
            {m.label}
          </span>
        ))}
      </div>
      <div className="mt-5 flex min-h-[7.5rem] items-start gap-4 sm:min-h-[4.5rem] sm:items-center">
        <PlayButton icon track={episode} label={`Play ${episode.title}`} event="strip_play" className="shrink-0" />
        <div className="min-w-0">
          <Link href={`/episodes/${episode.slug}`} className="text-xl font-semibold leading-snug hover:underline">{episode.title}</Link>
          <p className="text-slate">
            {episode.dateLabel}{episode.length && `, ${episode.length}`}
            {episode.guest && !episode.title.includes(episode.guest) && `, with ${episode.guest}`}
          </p>
        </div>
      </div>
    </div>
  );
}
