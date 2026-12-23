import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Idea to Real | Build with AI without the slop",
  description:
    "Take one idea from a rough brief to a live link in three weeks. Live online with Claude, Figma and Claude Code. 30 seats only.",
};

// Runs before first paint so the page never flashes at the wrong size.
// Desktop (1024px and up): the design is a 1440px artboard. Scale it down a
// little on smaller laptops, let the backgrounds bleed wider on wide screens,
// and fit the hero to the window height.
// Phones and tablets: no zoom at all. The page reflows at real size (see the
// mobile block in globals.css); only the hero art is scaled, as one picture (--art).
// The breakpoint uses the same media query as the CSS so the two always agree.
const SIZE_SCRIPT = `(function(){var d=document.documentElement,mq=matchMedia("(max-width: 1023px)");function f(){var w=d.clientWidth||innerWidth,h=innerHeight,s=d.style;if(mq.matches){s.setProperty("--zoom",1);s.setProperty("--page-w","100%");s.setProperty("--bleed","0px");s.setProperty("--fit","0px");s.setProperty("--lift","0px");s.setProperty("--text-lift","0px");s.setProperty("--art",Math.min(w/730,.62).toFixed(4));return}var z=Math.min(1,w/1440),b=Math.max(0,Math.round((w-1440)/2)),fit=w>h?Math.max(-140,Math.min(480,Math.round(h/z-1000))):0,l=Math.round(fit/2);s.setProperty("--zoom",z);s.setProperty("--page-w",Math.max(1440,w)+"px");s.setProperty("--bleed",b+"px");s.setProperty("--fit",fit+"px");s.setProperty("--lift",l+"px");s.setProperty("--text-lift",Math.max(-40,l)+"px")}f();addEventListener("resize",f);addEventListener("DOMContentLoaded",f);if(window.ResizeObserver)new ResizeObserver(f).observe(d)})()`;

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
