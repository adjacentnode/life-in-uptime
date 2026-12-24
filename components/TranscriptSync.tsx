"use client";

import { useEffect, useRef, useState } from "react";
import { play, usePlayer } from "@/lib/player";
import type { Track } from "@/lib/track";
import ShareLine, { type Shared } from "./ShareLine";

/**
 * Makes the server-written transcript playable: a click on a time plays from
 * there, the paragraph being said is lit while the episode runs, and the share
 * button beside a paragraph opens the share window for it.
 */
export default function TranscriptSync({ track, children }: { track: Track; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [shared, setShared] = useState<Shared | null>(null);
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

  function handleClick(e: React.MouseEvent) {
    const target = e.target as Element;
    const share = target.closest<HTMLElement>("[data-share]");
    const paragraph = target.closest<HTMLElement>(".para");
    if (share && paragraph) {
      setShared({
        number: track.number,
        paragraph: Number(paragraph.id.slice(1)),
        text: paragraph.querySelector(".spoken")?.textContent ?? "",
        name: share.dataset.share ?? "",
      });
      return;
    }
    const stamp = target.closest<HTMLAnchorElement>("a.stamp");
    if (!stamp || !track.src || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    window.history.replaceState(null, "", stamp.hash);
    play(track, Number(paragraph?.dataset.at));
  }

  return (
    <>
      <div ref={root} onClick={handleClick}>{children}</div>
      {shared && <ShareLine key={shared.paragraph} line={shared} onClose={() => setShared(null)} />}
    </>
  );
}
