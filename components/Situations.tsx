"use client";

import Link from "next/link";
import { useState } from "react";
import { play, usePlayer } from "@/lib/player";
import { partAt, type Track } from "@/lib/track";
import PlayButton from "./PlayButton";

export interface SituationView {
  id: string;
  label: string;
  mix: Track | null;
  picks: { track: Track; why: string; name: string; length: string }[];
}

/** Several guests on one thing, in their own voices, one after another. */
function Mix({ mix }: { mix: Track }) {
  const now = usePlayer((s) => (s.track?.number === mix.number ? partAt(s.track, s.time) : -1));
  const parts = mix.parts ?? [];
  const minutes = Math.round(mix.seconds / 60);

  return (
    <section aria-label={`${mix.title}, a mix`}>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <PlayButton track={mix} label={`Hear ${parts.length} people on it`} event={`mix_play_${mix.number}`} className="!min-h-[3.4rem] !px-6 text-xl" />
        <p className="text-slate">Back to back, about {minutes} minutes</p>
      </div>
      <ol className="mt-5">
        {parts.map((part, i) => (
          <li key={part.at} className="mix-part" data-now={i === now || undefined}>
            <button type="button" className="mix-line" aria-current={i === now || undefined} data-track-event={`mix_part_${mix.number}_${i + 1}`} onClick={() => play(mix, part.at)}>
              <span className="spoken block text-lg leading-snug sm:text-xl">“{part.line}”</span>
              <span className="mix-name">{part.name}</span>
            </button>
            <Link href={part.href} className="link shrink-0 self-end pb-2.5 text-base" aria-label={`Read this part of the episode with ${part.name}`}>Read</Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Situations({ situations }: { situations: SituationView[] }) {
  const [id, setId] = useState(situations[0].id);
  const current = situations.find((s) => s.id === id) ?? situations[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,25rem)_1fr] lg:gap-16">
      <div>
        <div className="lg:sticky lg:top-8">
          <h2 className="title-lg" id="situations">Right now I&apos;m</h2>
          <div className="situation-list mt-5 flex flex-wrap gap-2 lg:mt-3 lg:flex-col lg:items-start lg:gap-0" role="group" aria-labelledby="situations">
            {situations.map((s) => (
              <button key={s.id} type="button" className="situation" aria-pressed={s.id === id} data-track-event={`situation_${s.id}`} onClick={() => setId(s.id)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div>
        {current.mix && <Mix key={current.id} mix={current.mix} />}
        <h3 className={`title-md ${current.mix ? "mt-12" : ""}`}>Whole conversations</h3>
        <ul className="mt-4 divide-y divide-sky-200 border-y border-sky-200">
          {current.picks.map(({ track, why, name, length }) => (
            <li key={track.number} className="flex items-start gap-4 py-5 sm:gap-6">
              <PlayButton icon track={track} label={`Play ${track.title}`} event={`pick_${current.id}_${track.number}`} className="mt-1 shrink-0" />
              <div>
                <p className="text-lg leading-relaxed">{why}</p>
                <p className="mt-1 text-slate">
                  <Link href={`/episodes/${track.slug}`} className="link">{name}</Link>
                  {length && `, ${length}`}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
