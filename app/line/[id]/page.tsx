import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PlayButton from "@/components/PlayButton";
import { getLine } from "@/lib/lines";
import { toTrack } from "@/lib/track";
import { toClock } from "@/lib/transcript-parse";

type Props = { params: Promise<{ id: string }> };

export const revalidate = 86400;

/** Made the first time someone shares the line, then kept. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const line = await getLine((await params).id);
  if (!line) return { title: "Line not found" };
  const short = line.text.length > 90 ? `${line.text.slice(0, line.text.lastIndexOf(" ", 88))}…` : line.text;
  const title = `“${short}”`;
  const description = `${line.name} on Life in Uptime. Press play to hear it.`;
  return {
    title,
    description,
    // Thousands of lines could have a page. Search engines should land on the episode.
    robots: { index: false, follow: true },
    openGraph: { title, description, type: "article", url: `/line/${line.id}` },
  };
}

export default async function LinePage({ params }: Props) {
  const line = await getLine((await params).id);
  if (!line) notFound();
  const { episode, text, at, name, role, paragraph } = line;
  const size = text.length < 130 ? "text-[clamp(2rem,5vw,4rem)] leading-[1.14]" : text.length < 280 ? "text-[clamp(1.7rem,3.6vw,2.9rem)] leading-[1.2]" : "text-[clamp(1.35rem,2.4vw,2rem)] leading-[1.35]";

  return (
    <div className="sky">
      <div className="mx-auto flex min-h-[82svh] max-w-[1240px] flex-col justify-center px-5 pb-20 pt-32 sm:px-8 sm:pt-36">
        <h1 className={`spoken max-w-[30ch] tracking-tight ${text.length < 130 ? "" : "!max-w-[44ch]"} ${size}`}>“{text}”</h1>
        <p className="mt-8 text-xl font-semibold">{name}</p>
        {role && <p>{role}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          <PlayButton track={toTrack(episode)} at={at} label={at === null ? "Play the episode" : "Hear it said"} event="line_play" />
          <Link href={`/episodes/${episode.slug}#p${paragraph}`} className="btn btn-plain" data-track-event="line_episode">Read what came before it</Link>
        </div>
        <p className="mt-6">
          {at === null ? "From" : `${toClock(at)} into`} <Link href={`/episodes/${episode.slug}`} className="link">{episode.title}</Link>
        </p>
      </div>
    </div>
  );
}
