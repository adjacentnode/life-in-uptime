"use client";

import Link from "next/link";
import { useEffect } from "react";
import { close, restore, seek, setRate, skip, step, toggle, usePlayer } from "@/lib/player";
import { partAt } from "@/lib/track";
import { toClock } from "@/lib/transcript-parse";
import { CloseIcon, PauseIcon, PlayIcon } from "./Icons";

const RATES = [1, 1.25, 1.5, 1.75, 2, 0.75];

export default function PlayerBar() {
  const track = usePlayer((s) => s.track);
  const playing = usePlayer((s) => s.playing);
  const waiting = usePlayer((s) => s.waiting && s.playing);
  const failed = usePlayer((s) => s.failed);
  const time = usePlayer((s) => Math.floor(s.time));
  const duration = usePlayer((s) => Math.floor(s.duration));
  const now = usePlayer((s) => partAt(s.track, s.time));
  const rate = usePlayer((s) => s.rate);

  useEffect(() => restore(), []);
  if (!track) return null;
  const part = track.parts?.[now];
  const clock = `${toClock(time)} of ${toClock(duration)}`;

  return (
    <section className="player" aria-label="Podcast player">
      <input
        type="range"
        className="scrub"
        aria-label={part ? "Position in the mix" : "Position in the episode"}
        aria-valuetext={part ? `${clock}, ${part.name}` : clock}
        min={0}
        max={duration || 1}
        value={Math.min(time, duration || 1)}
        style={{ "--done": `${duration ? (time / duration) * 100 : 0}%` } as React.CSSProperties}
        onChange={(e) => seek(Number(e.target.value))}
      />
      <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-4 py-2.5 sm:gap-5 sm:px-6">
        <button type="button" className="play-dot shrink-0" onClick={toggle} aria-label={playing ? "Pause" : "Play"} data-busy={waiting || undefined}>
          {playing ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="h-5 w-5" />}
        </button>
        <div className="min-w-0 flex-1">
          <Link href={part?.href ?? `/episodes/${track.slug}`} className="block truncate font-semibold leading-snug hover:underline">
            {part?.name ?? track.title}
          </Link>
          <p className="truncate text-sm tabular-nums text-sky-200" role={failed ? "alert" : undefined}>
            {failed ? "This wouldn't load. Press play to try again." : part ? `${track.title}, ${clock}` : clock}
          </p>
        </div>
        <button type="button" className="player-key hidden sm:grid" onClick={() => skip(-15)} aria-label="Back 15 seconds">−15</button>
        {part ? (
          <button type="button" className="player-key px-2" onClick={() => step(1)} disabled={now === track.parts!.length - 1} aria-label="Next person">Next</button>
        ) : (
          <button type="button" className="player-key" onClick={() => skip(30)} aria-label="Forward 30 seconds">+30</button>
        )}
        <button
          type="button"
          className="player-key"
          onClick={() => setRate(RATES[(RATES.indexOf(rate) + 1) % RATES.length])}
          aria-label={`Speed ${rate} times. Change speed`}
        >
          {rate}×
        </button>
        <button type="button" className="player-key" onClick={close} aria-label="Close player"><CloseIcon className="h-4 w-4" /></button>
      </div>
    </section>
  );
}
