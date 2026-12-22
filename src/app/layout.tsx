import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const cinzel = localFont({
  variable: "--font-heading",
  src: "./fonts/cinzel/Cinzel.ttf",
  weight: "400 700",
});

const crimsonText = localFont({
  variable: "--font-body",
  src: [
    { path: "./fonts/crimsontext/CrimsonText-Regular.ttf", weight: "400" },
    { path: "./fonts/crimsontext/CrimsonText-SemiBold.ttf", weight: "600" },
    { path: "./fonts/crimsontext/CrimsonText-Bold.ttf", weight: "700" },
  ],
});

const firaCode = localFont({
  variable: "--font-mono",
  src: "./fonts/firacode/FiraCode.ttf",
  weight: "400 500",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://poecalc.tools"),
  title: {
    default: "PoE Calculator Tools - Free Path of Exile Crafting Calculators",
    template: "%s | PoECalc Tools",
  },
  description:
    "Free PoE calculator tools: Vorici Chromatic Calculator, socket color optimizer, and Timeless Jewel Calculator. Find the cheapest crafting methods instantly.",
  keywords: [
    "poe calculator",
    "poe color calculator",
    "poe socket color calculator",
    "vorici calculator",
    "poe chromatic calculator",
    "chromatic orb calculator",
    "poe socket calculator",
    "timeless jewel calculator",
    "path of exile crafting",
    "poe crafting tools",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://poecalc.tools",
    siteName: "PoE Calculator Tools",
    title: "PoE Calculator Tools - Path of Exile Calculators",
    description:
      "Free Path of Exile calculator tools. Vorici Chromatic Calculator, Timeless Jewel Calculator, and more.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PoE Calculator Tools",
    description:
      "Free Path of Exile calculator tools for chromatic orbs, timeless jewels, and more.",
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: "https://poecalc.tools",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${cinzel.variable} ${crimsonText.variable} ${firaCode.variable} antialiased min-h-screen flex flex-col`}
      >
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
