export const SITE_URL = "https://lifeinuptime.com";
export const SHOW_NAME = "Life in Uptime";
export const SHOW_DESCRIPTION =
  "Career stories from the people who build and run the internet. Hosted by Alexis Bertholf and Kevin Nanns, part of the Packet Pushers network.";
export const PACKET_PUSHERS_SHOW = "https://packetpushers.net/podcast/life-in-uptime/";
export const YOUTUBE_PLAYLIST_ID = "PLtO_OYBiEo6nZDO0f1Nt9DMMdRZ4imzBV";

export const LISTEN_LINKS = [
  { label: "Apple Podcasts", href: "https://podcasts.apple.com/us/podcast/life-in-uptime/id1840914445" },
  { label: "Spotify", href: "https://open.spotify.com/show/7yjZxObg2Q5LKBwikJwGl5" },
  { label: "YouTube", href: `https://www.youtube.com/playlist?list=${YOUTUBE_PLAYLIST_ID}` },
  { label: "Overcast", href: "https://overcast.fm/itunes1840914445" },
  { label: "Pocket Casts", href: "https://pca.st/zr4y1219" },
  { label: "RSS", href: "https://feeds.packetpushers.net/life-in-uptime/" },
];

export const HOSTS = [
  {
    name: "Alexis Bertholf",
    photo: "/alexis-bertholf.jpg",
    tint: "blush",
    bio: "Alexis looks at network engineering from the leadership side. On the show she digs into how people tell their own career story, and how they get other people to notice it.",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/digital.byte_/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/alexisbertholf" },
    ],
  },
  {
    name: "Kevin Nanns",
    photo: "/kevin-nanns.jpg",
    tint: "olive",
    bio: "Kevin is a network architect with 15+ years in IT. He explains tech the way he'd explain it to a friend, and he makes videos about it as AdjacentNode.",
    links: [
      { label: "Instagram", href: "https://www.instagram.com/adjacentnode" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/kevinnanns" },
      { label: "YouTube", href: "https://www.youtube.com/@adjacentnode" },
    ],
  },
] as const;

/** Listener reviews, word for word from Apple Podcasts. */
export const REVIEWS = [
  {
    title: "Making Networking Cool Again",
    by: "mikejbou",
    text: "Kevin and Alexis really work hard in all their content creation and giving back knowledge and tips to the community. Super excited to see what comes from them doing this podcast, definitely worth listening to if you work in the IT space.",
  },
  {
    title: "Worth the listen!",
    by: "Techsavyell",
    text: "These two are awesome! I have already found valuable tidbits in the first full episode! Can't wait to see what comes next!",
  },
  {
    title: "Great conversation great topics",
    by: "Classic Side",
    text: "I've tried many podcasts in the past. And couldn't tell you the names today. This is one I could years from now. They know the industry. And this one's super insightful. All have been.",
  },
  {
    title: "Great podcast",
    by: "TheNickAco",
    text: "I've been looking for this kind of podcast forever 😤😤😤",
  },
];
