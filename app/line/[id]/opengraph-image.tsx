import { notFound } from "next/navigation";
import { linePicture } from "@/lib/line-picture";
import { getLine } from "@/lib/lines";

export const alt = "A line from Life in Uptime";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const line = await getLine((await params).id);
  if (!line) notFound();
  return linePicture(line, "wide");
}
