"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SearchResponse } from "@/app/api/search/route";
import type { Track } from "@/lib/track";
import { toClock } from "@/lib/transcript-parse";
import PlayButton from "./PlayButton";

export interface BrowserEpisode extends Track {
  guestRole: string;
  description: string;
  dateLabel: string;
  length: string;
  topics: string[];
}

function Marked({ text, query }: { text: string; query: string }) {
  const words = query.trim().split(/\s+/).filter((word) => word.length > 1).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return text;
  const pattern = new RegExp(`(?<![a-z0-9])(${words.join("|")})`, "gi");
  return text.split(pattern).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export default function EpisodeBrowser({ episodes, topics }: { episodes: BrowserEpisode[]; topics: { id: string; label: string }[] }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const [found, setFound] = useState<SearchResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const text = query.trim();
  const searching = text.length > 1;

  useEffect(() => {
    // A link like /episodes?q=burnout opens with that search.
    const q = new URLSearchParams(window.location.search).get("q");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the server page is static, so the address is only known here
    if (q) setQuery(q);
  }, []);

  useEffect(() => {
    if (text.length < 2) return;
    const stop = new AbortController();
    const wait = setTimeout(async () => {
      window.history.replaceState(null, "", `?q=${encodeURIComponent(text)}`);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(text)}`, { signal: stop.signal });
        if (!response.ok) throw new Error(String(response.status));
        setFound(await response.json());
        setFailed(false);
      } catch {
        if (!stop.signal.aborted) setFailed(true);
      }
    }, 220);
    return () => {
      clearTimeout(wait);
      stop.abort();
    };
  }, [text]);

  const ready = searching && found?.query === text;
  const said = new Map(ready ? found.hits.map((hit) => [hit.number, hit]) : []);
  const matches = (e: BrowserEpisode) => `${e.title} ${e.guest} ${e.guestRole}`.toLowerCase().includes(text.toLowerCase());
  const shown = searching
    ? episodes.filter((e) => matches(e) || said.has(e.number)).sort((a, b) => Number(matches(b)) - Number(matches(a)) || (said.get(b.number)?.total ?? 0) - (said.get(a.number)?.total ?? 0))
    : episodes.filter((e) => !topic || e.topics.includes(topic));

  let status = topic ? `${shown.length} episodes if you're ${topics.find((t) => t.id === topic)?.label}` : `${episodes.length} episodes, newest first`;
  if (searching) {
    if (failed) status = "The search didn't go through, so these are matching titles and guests only.";
    else if (!ready) status = "Searching every conversation…";
    else if (!shown.length) status = `Nobody has said “${text}” on the show yet. Try one word, or a guest's name.`;
    else status = `“${text}” comes up in ${shown.length} ${shown.length === 1 ? "episode" : "episodes"}`;
  }

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => e.preventDefault()}
        className="max-w-2xl"
      >
        <label htmlFor="q" className="mb-2 block text-xl font-medium">Search everything that&apos;s been said on the show</label>
        <input
          id="q"
          type="search"
          autoComplete="off"
          className="field !py-3 !text-xl"
          placeholder="Try burnout, help desk or CCNA"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim().length < 2) window.history.replaceState(null, "", window.location.pathname);
          }}
        />
      </form>

      {!searching && (
        <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Show episodes for people who are">
          <button type="button" className="situation" aria-pressed={!topic} onClick={() => setTopic("")}>Everything</button>
          {topics.map((t) => (
            <button key={t.id} type="button" className="situation" aria-pressed={topic === t.id} data-track-event={`filter_${t.id}`} onClick={() => setTopic(topic === t.id ? "" : t.id)}>
              {t.label.charAt(0).toUpperCase() + t.label.slice(1)}
            </button>
          ))}
        </div>
      )}

      <p className="mb-2 mt-8 text-slate" role="status">{status}</p>

      <ul className="divide-y divide-sky-200 border-t border-sky-200">
        {shown.map((e) => {
          const hit = said.get(e.number);
          return (
            <li key={e.number} className="grid grid-cols-[auto_1fr] gap-x-4 py-7 sm:gap-x-7">
              <PlayButton icon track={e} label={`Play ${e.title}`} event={`episodes_play_${e.number}`} className="mt-1" />
              <div className="min-w-0">
                <h2 className="title-md">
                  <Link href={`/episodes/${e.slug}`} className="hover:underline"><Marked text={e.title} query={searching ? text : ""} /></Link>
                </h2>
                <p className="mt-1 text-slate">
                  {e.dateLabel}{e.length && `, ${e.length}`}
                  {e.guest && <span className="block">With {e.guest}{e.guestRole && `, ${e.guestRole}`}</span>}
                </p>
                {hit ? (
                  <ul className="mt-4 space-y-3">
                    {hit.lines.map((line) => (
                      <li key={line.paragraph} className={`turn turn-${line.role} max-w-[70ch]`}>
                        <Link href={`/episodes/${e.slug}#p${line.paragraph}`} className="group block">
                          <span className="turn-name">{line.speaker}</span>
                          {line.at !== null && <span className="text-slate"> at {toClock(line.at)}</span>}
                          <span className="spoken block group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4"><Marked text={line.text} query={text} /></span>
                        </Link>
                      </li>
                    ))}
                    {hit.total > hit.lines.length && <li className="text-slate">And {hit.total - hit.lines.length} more in this episode</li>}
                  </ul>
                ) : (
                  <p className="mt-3 max-w-[70ch]">{e.description}</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
