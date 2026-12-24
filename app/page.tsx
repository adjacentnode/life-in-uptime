import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PlayButton from "@/components/PlayButton";
import QuoteBlock from "@/components/QuoteBlock";
import Situations from "@/components/Situations";
import UptimeStrip from "@/components/UptimeStrip";
import Wordmark from "@/components/Wordmark";
import { SITUATIONS, YOUNGER_SELF } from "@/data/moments";
import { formatDate, formatLength, getEpisodes } from "@/lib/episodes";
import { JsonLd, seriesLd } from "@/lib/json-ld";
import { getMix } from "@/lib/mixes";
import { locate } from "@/lib/moments";
import { HOSTS, LISTEN_LINKS, REVIEWS } from "@/lib/show";
import { toTrack } from "@/lib/track";

export const revalidate = 3600;
export const metadata: Metadata = { alternates: { canonical: "/" } };

const HOME_QUOTES = ["007", "028", "015", "009"];

/** `start` is how far across each cloud already is when the page opens, 0 to 1. */
const CLOUDS = [
  { src: "/cloud-2.webp", width: 760, height: 300, className: "top-[9%] w-[36%] max-w-[380px] opacity-90", seconds: 150, start: 0.12 },
  { src: "/cloud-1.webp", width: 1000, height: 420, className: "z-[1] top-[24%] w-[58%] max-w-[560px] lg:top-[42%]", seconds: 110, start: 0.68 },
  { src: "/cloud-2.webp", width: 760, height: 300, className: "z-[1] top-[34%] w-[40%] max-w-[330px] lg:top-[56%]", seconds: 130, start: 0.2 },
];

export default async function Home() {
  const episodes = await getEpisodes();
  const latest = episodes[0];
  const oldestFirst = [...episodes].reverse();
  const first = Date.parse(oldestFirst[0].date);
  const span = Math.max(1, Date.parse(latest.date) - first);
  // Half a bar of room on each side keeps the first and last bars inside.
  const place = (time: number) => 1 + ((time - first) / span) * 98;
  const hours = Math.floor(episodes.reduce((total, e) => total + e.seconds, 0) / 3600);
  const months = [0, 1, 2, 3, 4].map((step) => {
    const time = first + (span * step) / 4;
    return { left: place(time), label: new Date(time).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "America/New_York" }) };
  });
  const quotes = HOME_QUOTES.flatMap((number) => {
    const quote = YOUNGER_SELF.find((q) => q.number === number);
    const moment = quote && locate(quote, episodes);
    return moment ? [moment] : [];
  });
  const situations = SITUATIONS.map((situation) => ({
    id: situation.id,
    label: situation.label,
    mix: getMix(situation, episodes),
    picks: situation.picks.flatMap(({ number, why }) => {
      const e = episodes.find((entry) => entry.number === number);
      return e ? [{ track: toTrack(e), why, name: e.title, length: formatLength(e.seconds) }] : [];
    }),
  }));

  return (
    <>
      <JsonLd data={seriesLd} />

      <section className="sky relative overflow-hidden">
        <div aria-hidden="true">
          {CLOUDS.map(({ src, width, height, className, seconds, start }, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- tiny decoration, already sized
            <img key={i} src={src} width={width} height={height} alt="" className={`cloud h-auto ${className}`} style={{ animationDuration: `${seconds}s`, animationDelay: `-${seconds * start}s` }} />
          ))}
        </div>
        <div className="mx-auto max-w-[1240px] px-4 pt-20 sm:px-8">
          <h1><Wordmark className="mx-auto block h-auto w-full max-w-[1060px]" /></h1>
          <div className="relative grid items-end gap-x-8 lg:grid-cols-[1fr_minmax(0,540px)_1fr]">
            <Image
              src="/duo.webp"
              alt="Kevin Nanns and Alexis Bertholf standing back to back, smiling"
              width={1300}
              height={1206}
              preload
              sizes="(min-width: 1024px) 540px, 92vw"
              className="step-up relative z-[2] mx-auto -mt-[17%] w-[92%] max-w-[540px] lg:order-2 lg:-mt-[40%] lg:w-full lg:max-w-none"
            />
            <div className="relative z-[2] -mx-4 bg-white px-5 py-8 sm:-mx-8 sm:px-8 lg:order-1 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-16 lg:pt-6">
              <p className="text-[1.6rem] font-medium leading-tight sm:text-3xl">
                Career stories from the people who build and run the internet.
              </p>
              <PlayButton track={toTrack(latest)} label="Play the latest episode" event="home_latest_hero" className="mt-6 lg:max-xl:gap-2 lg:max-xl:px-2 lg:max-xl:text-base" />
            </div>
            <div className="relative z-[2] -mx-4 bg-white px-5 pb-4 sm:-mx-8 sm:px-8 lg:order-3 lg:mx-0 lg:bg-transparent lg:px-0 lg:pb-16">
              <h2 className="text-2xl font-semibold leading-tight">
                <Link href={`/episodes/${latest.slug}`} className="hover:underline">{latest.title}</Link>
              </h2>
              <p className="mt-2 text-slate lg:text-navy">
                {formatDate(latest.date)}{latest.seconds > 0 && `, ${formatLength(latest.seconds)}`}
              </p>
              <Link href="/episodes" className="link mt-3 inline-block" data-track-event="home_browse_hero">All {episodes.length} episodes</Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="uptime" className="relative z-10 bg-white">
        <div className="mx-auto max-w-[1240px] px-5 pb-16 pt-10 sm:px-8 sm:pb-20 sm:pt-14">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
            <h2 id="uptime" className="title-lg">Up since {formatDate(oldestFirst[0].date)}</h2>
            <p className="text-slate">{episodes.length} episodes{hours > 0 && ` and ${hours} hours of conversation`}. Each bar is an episode. The taller the bar, the longer we talked.</p>
          </div>
          <UptimeStrip
            episodes={oldestFirst.map((e) => ({ ...toTrack(e), date: e.date, dateLabel: formatDate(e.date), length: formatLength(e.seconds), guestRole: e.guestRole }))}
            positions={oldestFirst.map((e) => place(Date.parse(e.date)))}
            months={months}
          />
        </div>
      </section>

      <section className="bg-sky-50">
        <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-24">
          <Situations situations={situations} />
        </div>
      </section>

      {quotes.length > 0 && (
        <section className="bg-navy text-white">
          <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-24">
            <h2 className="title-lg max-w-[22ch]">We ask almost everyone what they&apos;d tell their younger self</h2>
            <div className="mt-12 grid gap-x-16 gap-y-12 lg:grid-cols-[1.35fr_1fr]">
              <QuoteBlock moment={quotes[0]} big />
              <div className="grid gap-10 lg:border-l lg:border-white/25 lg:pl-16">
                {quotes.slice(1).map((moment) => <QuoteBlock key={moment.number} moment={moment} />)}
              </div>
            </div>
            <Link href="/advice" className="btn btn-main mt-12" data-track-event="home_advice">Read all the answers</Link>
          </div>
        </section>
      )}

      <section aria-label="Your hosts" className="grid md:grid-cols-2">
        {HOSTS.map((host) => (
          <div key={host.name} className={host.tint === "blush" ? "bg-blush" : "bg-olive text-white"}>
            <div className={`mx-auto flex h-full max-w-[620px] flex-col gap-6 px-5 py-14 sm:flex-row sm:px-8 sm:py-20 ${host.tint === "blush" ? "md:mr-0" : "md:ml-0"}`}>
              <Image src={host.photo} alt={host.name} width={360} height={360} sizes="180px" className="h-40 w-40 shrink-0 object-cover sm:h-44 sm:w-44" />
              <div>
                <h2 className="title-md">{host.name}</h2>
                <p className="mt-2">{host.bio}</p>
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                  {host.links.map((link) => (
                    <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4 hover:decoration-2">{link.label}</a>
                  ))}
                </p>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="reviews" className="bg-white">
        <div className="mx-auto max-w-[1240px] px-5 py-16 sm:px-8 sm:py-24">
          <h2 id="reviews" className="title-lg">What listeners say</h2>
          <div className="mt-10 gap-x-14 md:columns-2">
            {REVIEWS.map((review) => (
              <figure key={review.by} className="mb-10 break-inside-avoid border-l-4 border-blue pl-5">
                <blockquote className="text-xl leading-relaxed">{review.text}</blockquote>
                <figcaption className="mt-2 text-slate">{review.by} on Apple Podcasts</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="listen" className="sky scroll-mt-0">
        <div className="mx-auto grid max-w-[1240px] gap-14 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="title-lg">Follow the show</h2>
            <p className="mt-3 text-xl">A new conversation every other Thursday.</p>
            <ul className="mt-6 flex flex-wrap gap-3">
              {LISTEN_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer" className="btn btn-plain" data-track-event={`home_listen_${link.label.toLowerCase().replaceAll(" ", "_")}`}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="title-lg">Come tell us yours</h2>
            <p className="mt-3 text-xl">If you work in tech and your path here wasn&apos;t a straight line, we&apos;d like to hear about it.</p>
            <Link href="/guest" className="btn btn-main mt-6" data-track-event="home_guest">Apply to be a guest</Link>
          </div>
        </div>
      </section>
    </>
  );
}
