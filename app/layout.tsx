import type { Metadata, Viewport } from "next";
import { Archivo, Corben, Fraunces, Newsreader } from "next/font/google";
import { THEME_BOOT } from "@/lib/theme";
import "./globals.css";

// titles: Newsreader with its optical sizes; UI: Archivo, whose width axis gives the condensed showtimes
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", axes: ["opsz"] });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"] });
// film titles: a soft 70s serif, kin to the logo (TODO di Simone, 3 dic: Newsreader read as "vibe-coded")
const corben = Corben({ subsets: ["latin"], weight: ["700"], variable: "--font-corben" });
// only for the wordmark (components/Logo.tsx)
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "WONK", "opsz"], preload: false });

// copy decided by Alberto (2026-12-01): "cinema d'essai vicini", nothing added. The images come from
// app/opengraph-image.png, app/twitter-image.png, app/icon.png, app/apple-icon.png (file conventions).
const TITLE = "Bijoux · cinema d'essai vicini";
const TAGLINE = "cinema d'essai vicini";

export const metadata: Metadata = {
  metadataBase: new URL("https://bijouxfilms.com"),
  title: TITLE,
  description: TAGLINE,
  applicationName: "Bijoux",
  // the workers.dev address serves the same pages: this is the one to index
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Bijoux", locale: "it_IT", url: "/", title: TITLE, description: TAGLINE },
  twitter: { card: "summary_large_image", title: TITLE, description: TAGLINE },
};

/** Structured data: only what the page itself shows (name, address, language), as on filoconduttore. */
const SITE_LD = { "@context": "https://schema.org", "@type": "WebSite", name: "Bijoux", url: "https://bijouxfilms.com/", inLanguage: "it" };

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f78b43" },
    { media: "(prefers-color-scheme: dark)", color: "#170a04" },
  ], width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // the boot script may set data-theme before React hydrates: that difference is expected
    <html lang="it" className={`${newsreader.variable} ${archivo.variable} ${corben.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_LD) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
