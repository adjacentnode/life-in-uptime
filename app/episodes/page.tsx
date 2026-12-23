import type { Metadata } from "next";
import EpisodeBrowser from "@/components/EpisodeBrowser";
import PageTop from "@/components/PageTop";
import { SITUATIONS } from "@/data/moments";
import { formatDate, formatLength, getEpisodes } from "@/lib/episodes";
import { toTrack } from "@/lib/track";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Episodes",
  description: "Every episode of Life in Uptime. Play them here, search what was said, or pick one that fits where you are in your career.",
  alternates: { canonical: "/episodes" },
};

export default async function EpisodesPage() {
  const episodes = await getEpisodes();
  return (
    <>
      <PageTop title="Every conversation so far" wide />
      <div className="mx-auto max-w-[1240px] px-5 py-12 sm:px-8 sm:py-16">
        <EpisodeBrowser
          topics={SITUATIONS.map(({ id, label }) => ({ id, label }))}
          episodes={episodes.map((e) => ({
            ...toTrack(e),
            guestRole: e.guestRole,
            description: e.description.length > 240 ? `${e.description.slice(0, e.description.lastIndexOf(" ", 240))}…` : e.description,
            dateLabel: formatDate(e.date),
            length: formatLength(e.seconds),
            topics: SITUATIONS.filter((s) => s.picks.some((pick) => pick.number === e.number)).map((s) => s.id),
          }))}
        />
      </div>
    </>
  );
}
