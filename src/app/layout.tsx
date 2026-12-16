import type { Metadata } from "next";
import {
  Barlow_Condensed,
  Caveat,
  DM_Sans,
  JetBrains_Mono,
  Newsreader,
} from "next/font/google";
import "./globals.css";

const display = Barlow_Condensed({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["700", "800"],
});

const sans = DM_Sans({
  variable: "--font-body",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-data",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
});

const hand = Caveat({
  variable: "--font-hand",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
});

const serif = Newsreader({
  variable: "--font-serif",
  subsets: ["latin", "latin-ext"],
  style: ["italic"],
});

export const metadata: Metadata = {
  title: "Padok Günlüğü",
  description: "Her yarış haftası, tek sayfada.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable} ${serif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
