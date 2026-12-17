
import type { Metadata } from "next";
import "./globals.css";



export const metadata: Metadata = {
  title: "Flores — Flowers That Never Fade",
  description:
    "An immersive botanical collection. Flowers that never fade, written in code.",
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
