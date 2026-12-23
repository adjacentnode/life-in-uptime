"use client";

import Link from "next/link";
import { useState } from "react";
import type { Track } from "@/lib/track";
import PlayButton from "./PlayButton";

export interface SituationView {
  id: string;
  label: string;
  picks: { track: Track; why: string; name: string; length: string }[];
}

export default function Situations({ situations }: { situations: SituationView[] }) {
  const [id, setId] = useState(situations[0].id);
  const current = situations.find((s) => s.id === id) ?? situations[0];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,25rem)_1fr] lg:gap-16">
      <div>
        <h2 className="title-lg" id="situations">Right now I&apos;m</h2>
        <div className="situation-list mt-5 flex flex-wrap gap-2 lg:mt-3 lg:flex-col lg:items-start lg:gap-0" role="group" aria-labelledby="situations">
          {situations.map((s) => (
            <button key={s.id} type="button" className="situation" aria-pressed={s.id === id} data-track-event={`situation_${s.id}`} onClick={() => setId(s.id)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <ul aria-live="polite" className="divide-y divide-sky-200 border-y border-sky-200">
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
  );
}
