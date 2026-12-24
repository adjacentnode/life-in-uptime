import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Bowlby_One, Jost, Literata } from "next/font/google";
import "./globals.css";
import EventTracker from "@/components/EventTracker";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import PlayerBar from "@/components/PlayerBar";
import { SHOW_DESCRIPTION, SHOW_NAME, SITE_URL } from "@/lib/show";

const wordmark = Bowlby_One({ variable: "--font-bowlby", subsets: ["latin"], weight: "400" });
const ui = Jost({ variable: "--font-ui", subsets: ["latin"] });
const spoken = Literata({ variable: "--font-serif-spoken", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SHOW_NAME}, a podcast about careers in tech`, template: `%s | ${SHOW_NAME}` },
  description: SHOW_DESCRIPTION,
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: { siteName: SHOW_NAME, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  alternates: { types: { "application/rss+xml": "https://feeds.packetpushers.net/life-in-uptime/" } },
};

export const viewport: Viewport = { themeColor: "#cfe8f8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${wordmark.variable} ${ui.variable} ${spoken.variable}`}>
      <body className="antialiased">
        <a href="#main" className="btn btn-main sr-only z-50 focus:not-sr-only focus:absolute focus:left-4 focus:top-4">Skip to the content</a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <PlayerBar />
        <EventTracker />
        <Analytics />
      </body>
    </html>
  );
}
