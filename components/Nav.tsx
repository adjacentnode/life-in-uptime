"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CloseIcon, MenuIcon } from "./Icons";
import Wordmark from "./Wordmark";

const LINKS = [
  { href: "/episodes", label: "Episodes" },
  { href: "/advice", label: "Advice" },
  { href: "/guest", label: "Be a guest" },
  { href: "/advertise", label: "Advertise" },
];

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const home = pathname === "/";
  const links = LINKS.map((link) => (
    <Link
      key={link.href}
      href={link.href}
      aria-current={pathname.startsWith(link.href) ? "page" : undefined}
      className="nav-link"
      onClick={() => setOpen(false)}
    >
      {link.label}
    </Link>
  ));

  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <div className="mx-auto flex h-20 max-w-[1240px] items-center justify-between px-5 sm:px-8">
        {/* The home page already has the lettering at full size. */}
        <Link href="/" className={home ? "invisible" : ""} aria-hidden={home || undefined} tabIndex={home ? -1 : undefined}>
          <Wordmark compact className="h-[52px] w-auto" />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links}
          <Link href="/#listen" className="btn btn-plain">Follow the show</Link>
        </nav>
        <button type="button" className="grid h-11 w-11 place-items-center rounded-lg text-navy md:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="mx-4 flex flex-col gap-1 rounded-xl bg-white p-4 text-lg shadow-[0_18px_50px_rgb(20_48_107/0.22)] md:hidden [&>.nav-link]:px-3 [&>.nav-link]:py-2.5">
          {links}
          <Link href="/#listen" className="btn btn-main mt-2" onClick={() => setOpen(false)}>Follow the show</Link>
        </nav>
      )}
    </header>
  );
}
