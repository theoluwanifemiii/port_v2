import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Idea to Real | Build with AI without the slop",
  description:
    "Take one idea from a rough brief to a live link in three weeks. Live online with Claude, Figma and Claude Code. 30 seats only.",
};

// Runs before first paint so the page never flashes at the wrong size.
// The design is a 1440px artboard: scale it down on narrow screens, let the
// backgrounds bleed wider on wide ones, and fit the hero to the window height.
const SIZE_SCRIPT = `(function(){var d=document.documentElement;function f(){var w=d.clientWidth||innerWidth,h=innerHeight,z=Math.min(1,w/1440),b=Math.max(0,Math.round((w-1440)/2)),fit=w>h?Math.max(-140,Math.min(480,Math.round(h/z-1000))):0,l=Math.round(fit/2),s=d.style;s.setProperty("--zoom",z);s.setProperty("--page-w",Math.max(1440,w)+"px");s.setProperty("--bleed",b+"px");s.setProperty("--fit",fit+"px");s.setProperty("--lift",l+"px");s.setProperty("--text-lift",Math.max(-40,l)+"px")}f();addEventListener("resize",f);addEventListener("DOMContentLoaded",f);if(window.ResizeObserver)new ResizeObserver(f).observe(d)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="is-loading" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SIZE_SCRIPT }} />
        {/* Start at the top under the preloader; without JS, skip the preloader */}
        <script dangerouslySetInnerHTML={{ __html: 'history.scrollRestoration="manual";' }} />
        <noscript dangerouslySetInnerHTML={{ __html: '<style>.preloader{display:none!important}html.is-loading{overflow:auto}.hero-in{opacity:1!important;visibility:visible!important}</style>' }} />
      </head>
      {/* Browser extensions (e.g. Grammarly) add attributes to <body> before React loads */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
