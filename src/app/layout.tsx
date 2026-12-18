import type { Metadata, Viewport } from "next";
import { siteOrigin, siteTitle, siteDescription, shareImage } from "@/lib/site";
import "./globals.css";

const image = siteOrigin ? { ...shareImage, url: new URL(shareImage.url, siteOrigin).href } : undefined;

export const viewport: Viewport = {
  themeColor: "#020203",
  colorScheme: "dark",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: siteTitle,
  description: siteDescription,
  applicationName: "Flores",
  keywords: [
    "Flores",
    "Generative Art",
    "Three.js",
    "WebGL",
    "Digital Flowers",
    "Creative Coding",
    "Digital Bouquet",
  ],
  ...(siteOrigin ? {
    metadataBase: new URL(siteOrigin),
    alternates: { canonical: "/" },
  } : {}),
  openGraph: {
    type: "website",
    siteName: "Flores",
    title: siteTitle,
    description: siteDescription,
    ...(siteOrigin && image ? { url: siteOrigin, images: [image] } : {}),
  },
  twitter: {
    card: image ? "summary_large_image" : "summary",
    title: siteTitle,
    description: siteDescription,
    ...(image ? { images: [image] } : {}),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
