"use client";

import { play, usePlayer } from "@/lib/player";
import type { Track } from "@/lib/track";
import { toClock } from "@/lib/transcript-parse";

export interface Chapter { paragraph: number; title: string; at: number | null }

/** What the conversation covers. A tap plays from there. */
export default function Chapters({ track, chapters }: { track: Track; chapters: Chapter[] }) {
  const now = usePlayer((s) => {
    if (s.track?.number !== track.number) return -1;
    return chapters.findLastIndex((c) => c.at !== null && c.at <= s.time);
  });
  return (
    <ol className="mt-4 border-y border-sky-200">
      {chapters.map((chapter, i) => (
        <li key={chapter.paragraph}>
          <a
            href={`#p${chapter.paragraph}`}
            className="chapter"
            aria-current={i === now || undefined}
            data-track-event={`chapter_${track.number}_${i + 1}`}
            onClick={(e) => {
              if (chapter.at === null || !track.src || e.metaKey || e.ctrlKey || e.shiftKey) return;
              e.preventDefault();
              play(track, chapter.at);
            }}
          >
            {chapter.at !== null && <span className="chapter-time">{toClock(chapter.at)}</span>}
            <span>{chapter.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}
