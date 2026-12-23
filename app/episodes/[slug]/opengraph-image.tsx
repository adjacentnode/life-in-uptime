import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getEpisodes } from "@/lib/episodes";

export const alt = "Life in Uptime episode";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [episodes, font, base] = await Promise.all([
    getEpisodes(),
    readFile(join(process.cwd(), "assets/Jost-SemiBold.ttf")),
    readFile(join(process.cwd(), "assets/og-episode.jpg"), "base64"),
  ]);
  const episode = episodes.find((entry) => entry.number === /^ep-(\d{3,})/.exec(slug)?.[1]);
  const guest = episode?.guest ?? "";
  // "Joe Stillions: Building a Career at 19" already has its guest in front.
  const title = (episode?.title ?? "Life in Uptime").replace(guest ? `${guest}: ` : /^$/, "");
  const fontSize = title.length > 56 ? 52 : title.length > 34 ? 62 : 74;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", fontFamily: "Jost", color: "#14306b" }}>
        <img src={`data:image/jpeg;base64,${base}`} alt="" width={1200} height={630} style={{ position: "absolute" }} />
        <div style={{ position: "absolute", left: 64, top: 180, width: 610, height: 400, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize, lineHeight: 1.05, letterSpacing: "-0.02em" }}>{title}</div>
          {guest && <div style={{ fontSize: 36, marginTop: 24 }}>{`with ${guest}`}</div>}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Jost", data: font, weight: 600 }] },
  );
}
