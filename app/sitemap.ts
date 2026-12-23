import type { MetadataRoute } from "next";
import { getEpisodes } from "@/lib/episodes";
import { SITE_URL } from "@/lib/show";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const episodes = await getEpisodes();
  const newest = episodes[0]?.date;
  return [
    { url: SITE_URL, lastModified: newest },
    { url: `${SITE_URL}/episodes`, lastModified: newest },
    { url: `${SITE_URL}/advice` },
    { url: `${SITE_URL}/guest` },
    { url: `${SITE_URL}/advertise` },
    ...episodes.map((e) => ({ url: `${SITE_URL}/episodes/${e.slug}`, lastModified: e.date })),
  ];
}
