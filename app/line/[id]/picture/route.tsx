import { linePicture } from "@/lib/line-picture";
import { getLine } from "@/lib/lines";

/** The tall picture people save and post. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const line = await getLine((await params).id);
  if (!line) return new Response("There's no line at this address.", { status: 404 });
  return linePicture(line, "tall", { "Cache-Control": "public, max-age=3600, s-maxage=604800" });
}
