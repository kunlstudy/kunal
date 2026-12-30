import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://climbtop.in";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "ClimbTop — Pay ₹1 more. Take the top spot.", template: "%s · ClimbTop" },
  description:
    "One spot at the top. Every business that wants it pays ₹1 more than the last. Claim the top spot and put your brand in front of everyone who visits.",
  openGraph: {
    title: "ClimbTop — Pay ₹1 more. Take the top spot.",
    description: "The internet's most honest billboard. One spot, one business, always rising.",
    url: siteUrl,
    siteName: "ClimbTop",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
