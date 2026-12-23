import Link from "next/link";
import { LISTEN_LINKS, PACKET_PUSHERS_SHOW } from "@/lib/show";

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-wordmark text-3xl text-sky-300">Life in Uptime</p>
          <p className="mt-3 max-w-sm text-sky-100">
            Career stories from the people who build and run the internet. Part of the{" "}
            <a className="underline underline-offset-4" href="https://packetpushers.net" target="_blank" rel="noopener noreferrer">Packet Pushers</a> network.
          </p>
          <p className="mt-3 text-sky-100">New episodes come out every other Thursday.</p>
        </div>
        <nav aria-label="Site">
          <h2 className="mb-3 text-lg font-semibold">The show</h2>
          <ul className="footer-links">
            <li><Link href="/episodes">Episodes</Link></li>
            <li><Link href="/advice">Advice from guests</Link></li>
            <li><Link href="/guest">Be a guest</Link></li>
            <li><Link href="/advertise">Advertise</Link></li>
            <li><a href={PACKET_PUSHERS_SHOW} target="_blank" rel="noopener noreferrer">On Packet Pushers</a></li>
          </ul>
        </nav>
        <nav aria-label="Listen">
          <h2 className="mb-3 text-lg font-semibold">Listen</h2>
          <ul className="footer-links">
            {LISTEN_LINKS.map((link) => (
              <li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a></li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="mx-auto max-w-[1240px] px-5 pb-8 text-sm text-sky-200 sm:px-8">© {new Date().getFullYear()} Life in Uptime</p>
    </footer>
  );
}
