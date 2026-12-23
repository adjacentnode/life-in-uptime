"use client";

import { play, toggle, usePlayer } from "@/lib/player";
import type { Track } from "@/lib/track";
import { PauseIcon, PlayIcon } from "./Icons";

interface Props {
  track: Track;
  /** Start here, in seconds. Left out, it starts where this listener stopped. */
  at?: number | null;
  label: string;
  playingLabel?: string;
  className?: string;
  event?: string;
  /** Just the round icon. The label is still read out. */
  icon?: boolean;
}

export default function PlayButton({ track, at, label, playingLabel = "Pause", className = "", event, icon = false }: Props) {
  const current = usePlayer((s) => s.track?.number === track.number);
  const playing = usePlayer((s) => s.track?.number === track.number && s.playing);
  if (!track.src) return null;
  const jumps = at !== undefined && at !== null;
  const pauses = playing && !jumps;

  return (
    <button
      type="button"
      className={`${icon ? "play-dot" : "btn btn-main"} ${className}`}
      data-track-event={event}
      aria-label={icon ? (pauses ? `${playingLabel} ${track.title}` : label) : undefined}
      onClick={() => {
        if (current && !jumps) toggle();
        else play(track, at ?? undefined);
      }}
    >
      {pauses ? <PauseIcon className="h-[1.1em] w-[1.1em] shrink-0" /> : <PlayIcon className="h-[1.1em] w-[1.1em] shrink-0" />}
      {!icon && <span>{pauses ? playingLabel : label}</span>}
    </button>
  );
}
