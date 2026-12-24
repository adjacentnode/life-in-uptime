# Life in Uptime

Website for the [Life in Uptime podcast](https://packetpushers.net/podcast/life-in-uptime/), part of the Packet Pushers network.

Hosted by **Alexis Bertholf** and **Kevin Nanns**.

## Stack

- Next.js 16 (App Router)
- Tailwind CSS v4
- TypeScript
- Deployed on Vercel

## Local dev

```bash
npm install
npm run dev
```

## Environment variables

For the guest application form to send emails, set in Vercel dashboard:

| Variable | Description |
|---|---|
| `RESEND_API_KEY` | API key from [resend.com](https://resend.com) |
| `GUEST_EMAIL` | Where guest applications go (default: `podcasts@packetpushers.net`) |
| `FROM_EMAIL` | From address (default: `noreply@lifeinuptime.com`) |

The form works without these in dev — it just logs to the console.

## Pages

- `/`: the home page, with the latest episode, every episode by date, mixes and picks by career situation, guest advice and reviews
- `/episodes`: every episode, with search across everything said on the show
- `/episodes/[slug]`: one episode, with a player, chapters, and a transcript you can play or share from any line
- `/line/[id]`: one shared line, big, with a play button. `/line/[id]/picture` is the same line as a picture to post
- `/advice`: what guests would tell their younger selves
- `/guest`: guest application form
- `/advertise`: sponsorship, handled by Packet Pushers

## Where the episodes come from

New episodes show up on their own within about an hour of being published. The title, date, length, audio and
description come from the Packet Pushers RSS feed, and the video comes from the show's YouTube playlist.

Transcripts are added by hand (or by a script) to the end of `lib/transcripts.ts`. An episode's page works without
one, and its address updates when the transcript arrives (the old address redirects).

**Playing from a line.** Transcripts with speaker times in them work right away. For the others:

```bash
yt-dlp --skip-download --write-auto-subs --sub-langs en --sub-format json3 -o 'captions/%(id)s' <youtube link>
node scripts/build-timings.mjs captions
```

If YouTube refuses the captions, run any transcriber that gives word times on the episode's MP3 and save the result as
`captions/<episode number>.words.json`, a list of `{ "text", "start" }` with `start` in seconds.

That writes `data/timings.json`. Run it again if you edit a transcript, or `npm run check:data` will tell you to.

**Quotes and picks** live in `data/moments.ts`. `npm run check:data` fails if a quote isn't word for word in its transcript.

**Chapters** live in `data/chapters.json`: a title and the paragraph it starts at, which is the number in a line's own
address (`#p41`). An episode without any works fine.

**Mixes** are the guests answering one situation back to back on the home page. `data/mixes.json` lists who is in each
one, when they start, and a few of their words, copied from the transcript. The audio is in `public/mixes`, cut from the
episodes, so playing a mix doesn't count as a podcast download. The mixes only use the episodes whose MP3s were on hand
when they were made (not 001, 002, 003, 005, 024 or 028).

**Guest photos.** Put a square JPG named after the episode in `public/guests`, like `028.jpg`, and push. It shows up on
that episode's page. Ask the guest first.

## Domain

`lifeinuptime.com` — registered on GoDaddy. Point nameservers to Vercel or add DNS records after first deploy.
