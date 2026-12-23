import Link from "next/link";
import PageTop from "@/components/PageTop";

export default function NotFound() {
  return (
    <PageTop title="This page is down">
      <p className="mt-5 text-xl">The show isn&apos;t, though. The page may have moved, or the link has a typo in it.</p>
      <Link href="/episodes" className="btn btn-main mt-7">Browse the episodes</Link>
    </PageTop>
  );
}
