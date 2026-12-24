"use client";

import { useEffect, useRef, useState } from "react";
import { firstPick, lineId, toSentences } from "@/lib/line-id";
import { CloseIcon } from "./Icons";

export interface Shared { number: string; paragraph: number; text: string; name: string }

/** Pick the words, then take them away as a link or a picture. */
export default function ShareLine({ line, onClose }: { line: Shared; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sentences = toSentences(line.text);
  const [[from, to], setRange] = useState(() => firstPick(sentences));
  const [picture, setPicture] = useState<{ id: string; file: File; url: string } | null>(null);
  const [failed, setFailed] = useState("");
  const [copied, setCopied] = useState("");
  const id = lineId({ number: line.number, paragraph: line.paragraph, from, to }, sentences.length);
  const link = `${window.location.origin}/line/${id}`;
  const ready = picture?.id === id ? picture : null;

  useEffect(() => dialog.current?.showModal(), []);

  useEffect(() => {
    const stop = new AbortController();
    let url = "";
    // Wait for the choice to settle, so a few quick taps make one picture.
    const wait = setTimeout(async () => {
      try {
        const response = await fetch(`/line/${id}/picture`, { signal: stop.signal });
        if (!response.ok) throw new Error(String(response.status));
        const file = new File([await response.blob()], `life-in-uptime-${id}.png`, { type: "image/png" });
        if (stop.signal.aborted) return;
        url = URL.createObjectURL(file);
        setPicture({ id, file, url });
      } catch {
        if (!stop.signal.aborted) setFailed(id);
      }
    }, 350);
    return () => {
      clearTimeout(wait);
      stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id]);

  /** Tapping outside the choice stretches it, tapping an end trims it, tapping the middle keeps just that one. */
  function pick(n: number) {
    if (n < from) setRange([n, to]);
    else if (n > to) setRange([from, n]);
    else if (from === to) return;
    else if (n === from) setRange([from + 1, to]);
    else if (n === to) setRange([from, to - 1]);
    else setRange([n, n]);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(id);
    } catch {
      window.prompt("Copy this link", link);
    }
  }

  // On a phone the share sheet is how a picture gets to Photos or straight to an app.
  const sheet = ready && window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [ready.file] });

  return (
    <dialog ref={dialog} className="share-window" aria-labelledby="share-title" onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
      <div className="share-body">
        <div className="flex items-start justify-between gap-4">
          <h2 id="share-title" className="title-md">Share what {line.name} said</h2>
          <button type="button" className="-mr-2 -mt-1.5 grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-sky-100" onClick={() => dialog.current?.close()} aria-label="Close"><CloseIcon /></button>
        </div>
        <div className="mt-4 grid gap-6 sm:grid-cols-[1fr_15rem]">
          <div>
            {sentences.length > 1 && <p className="mb-2 text-slate">Tap sentences to add or remove them.</p>}
            <div className="spoken leading-normal">
              {sentences.map((sentence, i) => (
                <button key={i} type="button" className="share-sentence" aria-pressed={i + 1 >= from && i + 1 <= to} onClick={() => pick(i + 1)}>{sentence}</button>
              ))}
            </div>
          </div>
          <div className="share-picture" aria-busy={!ready && failed !== id}>
            {picture && failed !== id && (
              // eslint-disable-next-line @next/next/no-img-element -- made in the browser from a file it already has
              <img src={picture.url} alt="The picture of this line" width={1080} height={1350} className={ready ? "" : "opacity-40"} />
            )}
            {failed === id && <p className="p-5 text-base">The picture didn&apos;t load. The link still works.</p>}
          </div>
        </div>
        <div className="share-actions">
          <button type="button" className="btn btn-main" onClick={copy} data-track-event="line_copy">{copied === id ? "Link copied" : "Copy link"}</button>
          {sheet ? (
            <button type="button" className="btn btn-plain" data-track-event="line_picture" onClick={() => navigator.share({ files: [ready.file] }).catch(() => {})}>Share picture</button>
          ) : (
            <a className="btn btn-plain" href={ready?.url} download={ready?.file.name} aria-disabled={!ready} data-track-event="line_picture">Save picture</a>
          )}
        </div>
        <p className="mt-4 text-base text-slate">The link opens right at these words, ready to play. Software typed them up, so give it a listen before you post.</p>
        <p className="sr-only" role="status">{copied === id ? "Link copied" : ""}</p>
      </div>
    </dialog>
  );
}
