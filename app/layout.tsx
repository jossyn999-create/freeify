import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Freeify",
  description: "A simplified full-stack Spotify-style music app."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
