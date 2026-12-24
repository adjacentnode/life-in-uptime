import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Line } from "./lines";
import { toClock } from "./transcript-parse";

const asset = (name: string) => readFile(join(process.cwd(), "assets", name));

const SHAPES = {
  /** The preview a link gets in a post or a chat. */
  wide: { width: 1200, height: 630, pad: 72, sky: "sky-wide.jpg", biggest: 66, room: 330, logo: 176, name: 32, small: 24 },
  /** A picture to post by itself. */
  tall: { width: 1080, height: 1350, pad: 84, sky: "sky-tall.jpg", biggest: 92, room: 900, logo: 250, name: 42, small: 31 },
};

/** The biggest type that still leaves the whole line on the picture. */
function fit(length: number, width: number, room: number, biggest: number): number {
  for (let size = biggest; size > 22; size -= 2) {
    const perRow = width / (size * 0.5);
    if (Math.ceil(length / perRow + 0.6) * size * 1.24 <= room) return size;
  }
  return 22;
}

export async function linePicture(line: Line, shape: keyof typeof SHAPES, headers?: HeadersInit) {
  const { width, height, pad, sky, biggest, room, logo, name, small } = SHAPES[shape];
  const [serif, sans, back, mark] = await Promise.all([asset("Literata.ttf"), asset("Jost-SemiBold.ttf"), asset(sky), asset("logo.png")]);
  const quote = `“${line.text}”`;
  const where = `Episode ${Number(line.episode.number)}${line.at === null ? "" : ` at ${toClock(line.at)}`}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", color: "#14306b", fontFamily: "Jost" }}>
        <img src={`data:image/jpeg;base64,${back.toString("base64")}`} alt="" width={width} height={height} style={{ position: "absolute" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width, height, padding: pad }}>
          <div style={{ display: "flex", fontFamily: "Literata", fontSize: fit(quote.length, width - pad * 2, room, biggest), lineHeight: 1.22, letterSpacing: "-0.015em" }}>{quote}</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <div style={{ display: "flex", flexDirection: "column", maxWidth: width - pad * 2 - logo - 40 }}>
              <div style={{ fontSize: name, lineHeight: 1.2 }}>{line.name}</div>
              <div style={{ fontSize: small, lineHeight: 1.3, marginTop: 6 }}>{where}</div>
            </div>
            <img src={`data:image/png;base64,${mark.toString("base64")}`} alt="" width={logo} height={Math.round((logo * 235) / 640)} />
          </div>
        </div>
      </div>
    ),
    { width, height, headers, fonts: [{ name: "Literata", data: serif, weight: 400 }, { name: "Jost", data: sans, weight: 600 }] },
  );
}
