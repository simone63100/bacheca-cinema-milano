import type { Metadata, Viewport } from "next";
import { Archivo, Fraunces, Newsreader } from "next/font/google";
import { THEME_BOOT } from "@/lib/theme";
import "./globals.css";

// titles: Newsreader with its optical sizes; UI: Archivo, whose width axis gives the condensed showtimes
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", axes: ["opsz"] });
const archivo = Archivo({ subsets: ["latin"], variable: "--font-archivo", axes: ["wdth"] });
// only for the wordmark (components/Logo.tsx)
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["SOFT", "WONK", "opsz"], preload: false });

export const metadata: Metadata = {
  title: "Bijoux · cinema d'essai a Milano",
  description: "Cosa passa nelle sale d'essai di Milano vicino a te, in un posto solo.",
};

export const viewport: Viewport = { themeColor: "#e8500a", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // the boot script may set data-theme before React hydrates: that difference is expected
    <html lang="it" className={`${newsreader.variable} ${archivo.variable} ${fraunces.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
