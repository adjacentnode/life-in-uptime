import type { Metadata } from "next";
import PageTop from "@/components/PageTop";
import QuoteBlock from "@/components/QuoteBlock";
import { MORE_ADVICE, YOUNGER_SELF, YOUNGER_SELF_NOTES, type Quote } from "@/data/moments";
import { getEpisodes } from "@/lib/episodes";
import { locate } from "@/lib/moments";

export const revalidate = 3600;
export const metadata: Metadata = {
  title: "What would you tell your younger self?",
  description: "Career advice from the engineers, authors and founders on Life in Uptime, in their own words.",
  alternates: { canonical: "/advice" },
};

export default async function AdvicePage() {
  const episodes = await getEpisodes();
  const all = (quotes: Quote[]) => quotes.flatMap((quote) => locate(quote, episodes) ?? []);
  const answers = all(YOUNGER_SELF);
  const more = all(MORE_ADVICE);

  return (
    <>
      <PageTop title="What would you tell your younger self?" wide>
        <p className="mt-5 max-w-[46ch] text-xl">
          It&apos;s how we end most episodes. Here&apos;s what people said, in their own words.
        </p>
      </PageTop>
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <ul className="grid gap-x-16 md:grid-cols-2">
          {answers.map((moment, i) => (
            <li key={moment.number} className={`border-b border-sky-200 py-12 ${i === 0 ? "md:col-span-2" : ""}`}>
              <QuoteBlock moment={moment} big={i === 0} note={YOUNGER_SELF_NOTES[moment.number]} />
            </li>
          ))}
        </ul>
        <h2 className="title-lg mt-20 max-w-[20ch]">More good advice from along the way</h2>
        <ul className="grid gap-x-16 pb-16 md:grid-cols-2">
          {more.map((moment) => <li key={moment.number} className="py-10"><QuoteBlock moment={moment} /></li>)}
        </ul>
      </div>
    </>
  );
}
