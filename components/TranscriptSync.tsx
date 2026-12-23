"use client";

import { useEffect, useRef } from "react";
import { play, usePlayer } from "@/lib/player";
import type { Track } from "@/lib/track";

/**
 * Makes the server-written transcript playable: a click on a time plays from
 * there, and the paragraph being said is lit while the episode runs.
 */
export default function TranscriptSync({ track, children }: { track: Track; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const time = usePlayer((s) => (s.track?.number === track.number ? Math.floor(s.time) : -1));

  // A shared link points at one paragraph. The fonts settle after the browser's
  // own jump on a page this long, so jump again once they have.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!/^p\d+$/.test(id)) return;
    document.fonts.ready.then(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant" }));
  }, []);

  useEffect(() => {
    const paragraphs = root.current?.querySelectorAll<HTMLElement>("[data-at]") ?? [];
    let now: HTMLElement | null = null;
    if (time >= 0) for (const p of paragraphs) {
      if (Number(p.dataset.at) > time) break;
      now = p;
    }
    root.current?.querySelector("[data-now]")?.removeAttribute("data-now");
    now?.setAttribute("data-now", "");
  }, [time]);

  return (
    <div
      ref={root}
      onClick={(e) => {
        const stamp = (e.target as Element).closest<HTMLAnchorElement>("a.stamp");
        if (!stamp || !track.src || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        window.history.replaceState(null, "", stamp.hash);
        play(track, Number(stamp.closest<HTMLElement>("[data-at]")?.dataset.at));
      }}
    >
      {children}
    </div>
  );
}
