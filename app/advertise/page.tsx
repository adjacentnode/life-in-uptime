import type { Metadata } from "next";
import PageTop from "@/components/PageTop";
import { formatDate, formatLength, getEpisodes } from "@/lib/episodes";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "Advertise",
  description: "Reach network engineers, IT leaders and people building a career in tech. Sponsorship on Life in Uptime is handled by Packet Pushers.",
  alternates: { canonical: "/advertise" },
};

const FORMATS = [
  { title: "Host-read mid-roll", text: "Alexis or Kevin reads it during the episode." },
  { title: "Pre-roll", text: "A 30-second read at the top of the episode." },
  { title: "Show sponsorship", text: "Your name on an episode or a whole season, including the show notes and social posts." },
];

export default async function AdvertisePage() {
  const episodes = (await getEpisodes()).filter((e) => e.seconds);
  const average = episodes.length ? episodes.reduce((total, e) => total + e.seconds, 0) / episodes.length : 0;

  return (
    <>
      <PageTop title="Reach the people who run the internet" wide>
        <p className="mt-5 max-w-[50ch] text-xl">
          Life in Uptime is part of the Packet Pushers network, and Packet Pushers handles all of the sponsorship.
        </p>
        <a href="https://packetpushers.net/sponsors/" target="_blank" rel="noopener noreferrer" data-track-event="advertise_packetpushers_cta" className="btn btn-main mt-7">Talk to Packet Pushers</a>
      </PageTop>
      <div className="mx-auto grid max-w-[1240px] gap-x-20 gap-y-14 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-2">
        <section>
          <h2 className="title-lg">Who listens</h2>
          <p className="mt-4">
            Network engineers and architects, IT leaders, cloud and security people, and anyone working their way into tech.
            They come for career stories, so your message sits next to a real conversation about the work.
          </p>
          {average > 0 && (
            <p className="mt-4">
              There are {episodes.length} episodes so far, about {formatLength(average)} each, going back to {formatDate(episodes[episodes.length - 1].date)}. A new one comes out every other Thursday.
            </p>
          )}
        </section>
        <section>
          <h2 className="title-lg">What you can book</h2>
          <dl className="mt-4 space-y-5">
            {FORMATS.map((format) => (
              <div key={format.title}>
                <dt className="text-xl font-semibold">{format.title}</dt>
                <dd>{format.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-slate">When you get in touch, mention Life in Uptime by name.</p>
        </section>
      </div>
    </>
  );
}
