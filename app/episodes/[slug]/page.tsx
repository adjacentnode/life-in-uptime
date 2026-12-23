import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import PageTop from "@/components/PageTop";
import PlayButton from "@/components/PlayButton";
import TranscriptSync from "@/components/TranscriptSync";
import { SITUATIONS } from "@/data/moments";
import { formatDate, formatLength, getEpisodes, getTurns, type Episode } from "@/lib/episodes";
import { episodeLd, JsonLd } from "@/lib/json-ld";
import { toTrack } from "@/lib/track";
import { toClock } from "@/lib/transcript-parse";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getEpisodes()).map(({ slug }) => ({ slug }));
}

const find = cache(async (slug: string) => {
  const episodes = await getEpisodes();
  const number = /^ep-(\d{3,})(?:-|$)/.exec(slug)?.[1];
  const index = episodes.findIndex((entry) => entry.number === number);
  if (index < 0) return null;
  return { episodes, episode: episodes[index], newer: episodes[index - 1], older: episodes[index + 1] };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find((await params).slug);
  if (!found) return { title: "Episode not found" };
  const { episode } = found;
  const title = episode.guest && !episode.title.includes(episode.guest) ? `${episode.title}, with ${episode.guest}` : episode.title;
  const cut = episode.description.lastIndexOf(" ", 158);
  const description = episode.description.length > 160 ? `${episode.description.slice(0, cut)}…` : episode.description;
  return {
    title,
    description,
    alternates: { canonical: `/episodes/${episode.slug}` },
    openGraph: { title, description, type: "article", publishedTime: episode.date, url: `/episodes/${episode.slug}` },
  };
}

/** Episodes that suit the same listener as this one. */
function related(episode: Episode, episodes: Episode[], skip: (Episode | undefined)[]): Episode[] {
  const numbers = SITUATIONS.filter((s) => s.picks.some((pick) => pick.number === episode.number)).flatMap((s) => s.picks.map((pick) => pick.number));
  return episodes.filter((e) => numbers.includes(e.number) && e.number !== episode.number && !skip.some((s) => s?.number === e.number)).slice(0, 3);
}

function EpisodeLink({ episode, children }: { episode: Episode; children?: React.ReactNode }) {
  return (
    <li>
      {children}
      <Link href={`/episodes/${episode.slug}`} className="text-lg font-semibold hover:underline">{episode.title}</Link>
      <p className="text-slate">{formatLength(episode.seconds)}</p>
    </li>
  );
}

export default async function EpisodePage({ params }: Props) {
  const { slug } = await params;
  const found = await find(slug);
  if (!found) notFound();
  const { episode, episodes, newer, older } = found;
  // An episode gets its page from the feed first, and its final address when the
  // transcript is added. Old addresses keep working.
  if (slug !== episode.slug) permanentRedirect(`/episodes/${episode.slug}`);

  const track = toTrack(episode);
  const turns = getTurns(episode.number, episode.seconds);
  const timed = Boolean(track.src) && turns.some((turn) => turn.paragraphs.some((p) => p.at !== null));
  const more = related(episode, episodes, [newer, older]);

  return (
    <>
      <JsonLd data={episodeLd(episode)} />
      <PageTop title={episode.title} wide>
        <p className="mt-5 text-xl">
          {formatDate(episode.date)}{episode.seconds > 0 && `, ${formatLength(episode.seconds)}`}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <PlayButton track={track} label="Play this episode" event={`episode_play_${episode.number}`} />
          {episode.youtubeId && (
            <a href={`https://youtu.be/${episode.youtubeId}`} target="_blank" rel="noopener noreferrer" className="btn btn-plain" data-track-event={`episode_youtube_${episode.number}`}>Watch on YouTube</a>
          )}
          {episode.packetPushersUrl && (
            <a href={episode.packetPushersUrl} target="_blank" rel="noopener noreferrer" className="btn btn-plain" data-track-event={`episode_pp_${episode.number}`}>Show notes on Packet Pushers</a>
          )}
        </div>
      </PageTop>

      <div className="mx-auto grid max-w-[1240px] gap-x-16 gap-y-12 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <p className="max-w-[62ch] text-xl leading-relaxed">{episode.description}</p>

          <section aria-labelledby="transcript" className="mt-14">
            <h2 id="transcript" className="title-lg">Transcript</h2>
            {turns.length > 0 ? (
              <>
                <p className="mt-2 max-w-[62ch] text-slate">
                  {timed && "Tap a time to play from there. "}
                  This was typed up by software, so a few words may be off.
                </p>
                <TranscriptSync track={track}>
                  {turns.map((turn) => (
                    <div key={turn.paragraphs[0].index} className={`turn turn-${turn.role} mt-7`}>
                      {turn.speaker && <h3 className={`turn-name text-lg ${timed ? "pl-[4.95rem]" : ""}`}>{turn.speaker}</h3>}
                      {turn.paragraphs.map((p) => (
                        <div key={p.index} id={`p${p.index}`} data-at={p.at ?? undefined} className={`para ${timed ? "" : "!block"}`}>
                          {timed && p.at !== null && (
                            <a href={`#p${p.index}`} className="stamp" aria-label={`Play from ${toClock(p.at)}`}>{toClock(p.at)}</a>
                          )}
                          <p className="spoken col-start-2 max-w-[66ch] leading-[1.65]">{p.text}</p>
                        </div>
                      ))}
                    </div>
                  ))}
                </TranscriptSync>
              </>
            ) : (
              <p className="mt-3 text-slate">There isn&apos;t a transcript for this one yet.</p>
            )}
          </section>
        </div>

        <aside className="space-y-10 lg:pt-1">
          {episode.guest && (
            <section>
              <h2 className="title-md">{episode.guest}</h2>
              {episode.guestRole && <p className="mt-1">{episode.guestRole}</p>}
              {episode.guestLinkedIn && (
                <a href={episode.guestLinkedIn} target="_blank" rel="noopener noreferrer" className="link mt-2 inline-block">Connect on LinkedIn</a>
              )}
            </section>
          )}
          <nav aria-label="More episodes">
            <h2 className="title-md mb-3">Keep listening</h2>
            <ul className="space-y-5">
              {newer && <EpisodeLink episode={newer}><p className="text-slate">Next episode</p></EpisodeLink>}
              {older && <EpisodeLink episode={older}><p className="text-slate">Previous episode</p></EpisodeLink>}
              {more.map((e, i) => <EpisodeLink key={e.number} episode={e}>{i === 0 && <p className="text-slate">You might also like</p>}</EpisodeLink>)}
            </ul>
          </nav>
        </aside>
      </div>
    </>
  );
}
