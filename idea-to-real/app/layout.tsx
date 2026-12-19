import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Idea to Real | Build with AI without the slop",
  description:
    "Take one idea from a rough brief to a live link in three weeks. Live online with Claude, Figma and Claude Code. 30 seats only.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
