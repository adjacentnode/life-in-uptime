import type { Episode } from "./episodes";
import { HOSTS, LISTEN_LINKS, SHOW_DESCRIPTION, SHOW_NAME, SITE_URL } from "./show";

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export const seriesLd = {
  "@context": "https://schema.org",
  "@type": "PodcastSeries",
  "@id": `${SITE_URL}/#show`,
  name: SHOW_NAME,
  description: SHOW_DESCRIPTION,
  url: SITE_URL,
  image: `${SITE_URL}/cover-art.jpg`,
  webFeed: "https://feeds.packetpushers.net/life-in-uptime/",
  sameAs: LISTEN_LINKS.filter((link) => link.label !== "RSS").map((link) => link.href),
  author: HOSTS.map((host) => ({ "@type": "Person", name: host.name, sameAs: host.links.map((link) => link.href) })),
};

export function episodeLd(episode: Episode) {
  return {
    "@context": "https://schema.org",
    "@type": "PodcastEpisode",
    name: episode.title,
    description: episode.description,
    url: `${SITE_URL}/episodes/${episode.slug}`,
    datePublished: episode.date.slice(0, 10),
    episodeNumber: Number(episode.number),
    ...(episode.seconds && { timeRequired: `PT${Math.round(episode.seconds / 60)}M` }),
    ...(episode.audioUrl && { associatedMedia: { "@type": "MediaObject", contentUrl: episode.audioUrl, encodingFormat: "audio/mpeg" } }),
    ...(episode.guest && { actor: { "@type": "Person", name: episode.guest, ...(episode.guestLinkedIn && { sameAs: episode.guestLinkedIn }) } }),
    partOfSeries: { "@type": "PodcastSeries", "@id": `${SITE_URL}/#show`, name: SHOW_NAME, url: SITE_URL },
  };
}
