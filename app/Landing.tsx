"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { ConvexHttpClient } from "convex/browser";
import { anyApi } from "convex/server";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const PERSONAS = [
  { name: "Business owners", now: "You run a business, or you're about to start one. You need a website, a booking system or a customer portal, and you're tired of waiting on agencies and developers to build it.", leave: "Your own business website or tool, live on a real link, and the skill to keep improving it yourself." },
  { name: "Designers", now: "You design great screens. Now you want to move from designing to building, and hand clients working products instead of Figma files.", leave: "A working product, and a workflow that takes your designs all the way to a live link." },
  { name: "Solo builders", now: "You have ideas you want to bring to life on your own, without every project looking like another AI generated template.", leave: "A live project, a process you can repeat, and more independence in how you create digital products." },
];
const NUMS = ["I", "II", "III"];

const STEPS: [string, string, string, string][] = [
  ["I", "The autopsy", "WEEK 1", "Take apart a real tool Olu built and see why the small details matter."],
  ["II", "The brief", "WEEK 1", "Turn a rough idea into a brief AI can actually follow."],
  ["III", "First build", "WEEK 1", "Claude, Figma and Claude Code working together. Leave with something running."],
  ["IV", "Build time", "WEEK 2", "Build your own project, with Oluwanifemi, Kehinde and the cohort on hand."],
  ["V", "Taste roast", "WEEK 2", "Your build on screen. Honest, kind, specific feedback."],
  ["VI", "Systems", "WEEK 3", "Tokens, components and rules so every build stays consistent."],
  ["VII", "Ship it", "WEEK 3", "Deploy to a real link and demo it to the cohort."],
];

// Cohort 01 schedule
const START_DATE = "11 January";
const WEEK_DATES: Record<string, string> = { "WEEK 1": "11 JAN", "WEEK 2": "18 JAN", "WEEK 3": "25 JAN" };
const EARLY_BIRD_LABEL = "Monday 4 January";
// Early bird runs to the end of Monday 4 January, Lagos time (WAT, UTC+1)
const EARLY_BIRD_ENDS = Date.parse("2027-01-05T00:00:00+01:00");
const COHORT_STARTS = Date.parse("2027-01-11T00:00:00+01:00");
const COHORT_ENDS = Date.parse("2027-01-30T00:00:00+01:00"); // after Week 3
const PRICE_EARLY = "₦100,000";
const PRICE_FULL = "₦150,000";

const FAQS = [
  { q: "Do I need to know how to code?", a: "No. You'll learn to build with AI tools, even if code isn't where you start." },
  { q: "Which tools do I need to pay for?", a: "You need at least Claude Pro ($20 a month), which includes Claude Code. Figma, GitHub, Vercel and Convex all have free plans that cover the course." },
  { q: "What if I miss a live session?", a: "Every session is recorded, so you can catch up." },
  { q: "How do I pay?", a: "Payment opens soon. Join the waitlist and we'll email you as soon as seats open, with a link to pay by card, transfer or USSD through Paystack. Your receipt and welcome pack arrive by email." },
  { q: "I'm not a designer. Will I keep up?", a: "Yes. It's built for business owners and solo builders too. Bring the idea, we'll handle the how." },
  { q: "Can I make money from this?", a: "You can use it in your own business, or offer website and product builds to clients. We teach the skill. What you earn from it depends on you, so we don't promise income." },
  { q: "What is the refund policy?", a: "Full refund if you don't join. No refunds once class starts." },
  { q: "Who is PekinsonX?", a: "Our partner on Idea to Real. [PLACEHOLDER]." },
];

// Page sizing comes from CSS variables set by the script in layout.tsx before
// first paint (--zoom, --page-w, --bleed, --fit, --lift, --text-lift).
const add = (base: number, v: string, k = 1) => `calc(${base}px + var(${v}) * ${k})`;
const bleedOut = "calc(var(--bleed) * -1)";
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

// "What you leave with" card: a flat grey panel holding a cropped window,
// then the title. No shadows; hairlines only.
function OutCard({ n, title, text, accent, children }: { n: string; title: string; text: string; accent?: boolean; children: React.ReactNode }) {
  return (
    <article className="out" style={{ flex: 'none', width: '400px', height: '460px', display: 'flex', flexDirection: 'column', transition: 'transform 0.25s' }}>
      <div className="out-panel" style={{ position: 'relative', height: '300px', borderRadius: '8px', overflow: 'hidden', background: accent ? '#1F3D94' : '#EFF1F5' }}>
        <div style={{ position: 'absolute', left: '28px', top: '28px', right: '-1px', bottom: '-1px' }}>{children}</div>
      </div>
      <p style={{ margin: '22px 0 0', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>{n}</p>
      <h3 className="out-title" style={{ margin: '6px 0 0', fontSize: '26px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>{title}</h3>
      <p style={{ margin: '6px 0 0', fontSize: '15px', color: '#6B7280' }}>{text}</p>
    </article>
  );
}

// A window cropped by its panel: only the top-left corner is rounded
function Window({ bar, dark, children }: { bar: string; dark?: boolean; children: React.ReactNode }) {
  return (
    <div style={{ height: '100%', borderTopLeftRadius: '8px', overflow: 'hidden', background: dark ? '#14181F' : '#FFFFFF', boxShadow: `inset 0 0 0 1px ${dark ? '#14181F' : '#E3E6EC'}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '34px', padding: '0 14px', borderBottom: `1px solid ${dark ? '#262C36' : '#EEF1F6'}` }}>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: dark ? '#3A414D' : '#DDE2EC' }}></span>
        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: dark ? '#3A414D' : '#DDE2EC' }}></span>
        <span style={{ marginLeft: '10px', fontFamily: MONO, fontSize: '11.5px', color: dark ? '#8A92A3' : '#4A5160' }}>{bar}</span>
      </div>
      {children}
    </div>
  );
}

// One tool cell in the "What you'll build with" marquee
const toolStyle = { flex: 'none', width: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '72px', borderRight: '1px solid #E6E8EE', fontSize: '16px', fontWeight: '500', letterSpacing: '-0.02em', color: '#4A5160' } as const;

// Preloader: a word rolls through the course's story (Idea → Real) and a
// counter runs to 100 while the hero art and fonts actually load (at least
// ~1.6s so it never flashes, at most 6s so a slow image can't trap anyone).
// Then the text slides out and five white columns lift away to reveal the
// hero. onReveal fires as the columns start to lift. Returns a cancel fn.
const PL_WORDS = ["Idea", "Brief", "Build", "Review", "Real"];
function runPreloader(root: HTMLElement, onReveal: () => void, reduced: boolean) {
  let cancelled = false;
  const num = root.querySelector<HTMLElement>(".pl-num");
  const stack = root.querySelector<HTMLElement>(".pl-stack");
  const shown = { v: 0 };
  // Words step one at a time (never skip one), each roll finishing before the next
  let word = 0;
  let rolling = false;
  let onLastWord: (() => void) | null = null;
  const targetWord = () => Math.min(PL_WORDS.length - 1, Math.floor((shown.v / 100) * (PL_WORDS.length - 1) + 0.0001));
  const roll = () => {
    if (rolling || cancelled || !stack || word >= targetWord()) return;
    rolling = true;
    word += 1;
    gsap.to(stack, {
      yPercent: (-100 * word) / PL_WORDS.length, duration: 0.5, ease: "power3.inOut",
      onComplete: () => {
        rolling = false;
        if (word === PL_WORDS.length - 1 && onLastWord) onLastWord();
        roll();
      },
    });
  };
  const render = () => {
    if (num) num.textContent = String(Math.round(shown.v));
    roll();
  };

  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>("img.hero-in"));
  const tasks: Promise<unknown>[] = imgs.map((img) => img.complete ? Promise.resolve() : new Promise((r) => {
    img.addEventListener("load", r, { once: true });
    img.addEventListener("error", r, { once: true });
  }));
  tasks.push(document.fonts ? document.fonts.ready : Promise.resolve());
  let done = 0;
  tasks.forEach((t) => t.then(() => {
    if (cancelled) return;
    done += 1;
    // Slow enough that each word gets its moment, even when everything is cached
    gsap.to(shown, { v: (done / tasks.length) * 90, duration: reduced ? 0.2 : 1.3, ease: "power1.inOut", overwrite: true, onUpdate: render });
  }));

  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
  const exit = () => {
    if (cancelled) return;
    const finish = () => {
      gsap.set(root, { display: "none" });
      document.documentElement.classList.remove("is-loading");
      window.dispatchEvent(new Event("preloader:done"));
    };
    if (reduced) {
      onReveal();
      gsap.to(root, { autoAlpha: 0, duration: 0.3, onComplete: finish });
      return;
    }
    gsap.timeline({ onComplete: finish, delay: 0.5 })
      .to(root.querySelectorAll(".pl-out"), { yPercent: -110, duration: 0.6, ease: "power3.in", stagger: 0.04 })
      .to(root.querySelectorAll(".pl-col"), { yPercent: -100, duration: 0.9, ease: "power4.inOut", stagger: 0.07 }, "-=0.2")
      .add(onReveal, "-=0.75");
  };

  Promise.race([Promise.all([Promise.all(tasks), wait(reduced ? 0 : 1600)]), wait(6000)]).then(() => {
    if (cancelled) return;
    const afterCount = () => {
      if (reduced || word === PL_WORDS.length - 1) exit();
      else onLastWord = exit;
    };
    gsap.to(shown, { v: 100, duration: reduced ? 0.1 : 0.6, ease: "power2.out", overwrite: true, onUpdate: render, onComplete: afterCount });
  });

  return () => { cancelled = true; };
}

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || "https://merry-wombat-529.convex.cloud";
const SOURCE_KEY = "itr_source";

// Where a visitor came from, kept from their first visit: a ?src= (or
// utm_source / ref) tag on the link wins, otherwise the referring site.
function captureSource() {
  try {
    if (localStorage.getItem(SOURCE_KEY)) return;
    const q = new URLSearchParams(location.search);
    let s = (q.get("src") || q.get("utm_source") || q.get("ref") || "").toLowerCase();
    if (!s && document.referrer) {
      const host = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (!host.endsWith("olusworks.xyz")) s = host;
    }
    const known: [RegExp, string][] = [
      [/instagram|^ig$/, "instagram"], [/whatsapp|^wa(\.me)?$/, "whatsapp"], [/linkedin|lnkd\.in/, "linkedin"],
      [/^t\.co$|twitter|^x(\.com)?$/, "x"], [/facebook|fb\.com|^fb$/, "facebook"], [/tiktok/, "tiktok"], [/google/, "google"],
    ];
    for (const [re, name] of known) if (re.test(s)) { s = name; break; }
    s = s.replace(/[^a-z0-9._-]/g, "").slice(0, 40);
    if (s) localStorage.setItem(SOURCE_KEY, s);
  } catch {}
}
const savedSource = () => { try { return localStorage.getItem(SOURCE_KEY) || "direct"; } catch { return "direct"; } };

export default function Landing() {
  const [persona, setPersona] = useState(0);
  const [open, setOpen] = useState(0);
  const [book, setBook] = useState(0);
  // Checked after load (the page is prerendered, so the build date can't decide it)
  const [earlyBird, setEarlyBird] = useState(true);
  useEffect(() => {
    if (Date.now() >= EARLY_BIRD_ENDS) { setEarlyBird(false); return; }
    const t = window.setTimeout(() => setEarlyBird(false), Math.min(EARLY_BIRD_ENDS - Date.now(), 2 ** 31 - 1));
    return () => window.clearTimeout(t);
  }, []);
  const price = earlyBird ? PRICE_EARLY : PRICE_FULL;
  // Live seats left, from the same count the admin uses
  const [seatsLeft, setSeatsLeft] = useState<number | null>(null);
  useEffect(() => {
    captureSource();
    new ConvexHttpClient(CONVEX_URL)
      .query(anyApi.public.seats, {})
      .then((s: { left: number }) => setSeatsLeft(s.left))
      .catch(() => {});
  }, []);
  const [as, setAs] = useState<number[]>([]);
  // Waitlist form (payments are off until Paystack is verified)
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", whatsapp: "", idea: "", company: "" });
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const field = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const pageRef = useRef<HTMLDivElement>(null);
  const preRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  // Footer: live Lagos time and the cohort countdown (client-only, refreshed each 30s)
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const lagosTime = now === null ? "--:--" : new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" }).format(now);
  const daysToStart = now === null ? null : Math.ceil((COHORT_STARTS - now) / 86400000);
  const cohortStatus = now === null ? "Cohort 01" : now >= COHORT_ENDS ? "Cohort 01 has wrapped" : now >= COHORT_STARTS ? "Cohort 01 is live" : daysToStart === 1 ? "Cohort 01 starts tomorrow" : `Cohort 01 starts in ${daysToStart} days`;
  const toTop = () => (lenisRef.current ? lenisRef.current.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }));

  // Hero: the whole first screen builds in on load (sky, header, headline,
  // figures, laptop, tools strip), then the figures and laptop float gently.
  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const float = () => {
        const loop = { ease: "sine.inOut", yoyo: true, repeat: -1 };
        gsap.to(".hero-woman", { y: "+=14", rotation: "+=1.2", duration: 4.2, ...loop });
        gsap.to(".hero-man", { y: "-=12", rotation: "-=1", duration: 4.8, delay: 0.5, ...loop });
        gsap.to(".hero-laptop", { y: "-=10", rotation: "+=2.5", duration: 3.2, ...loop });
        gsap.to(".hero-cloud", { x: "+=14", duration: 9, stagger: 1.5, ...loop });
      };

      // Hero entrance: built paused, played by the preloader as it wipes away
      const intro = gsap.timeline({ paused: true, defaults: { ease: "power3.out" }, onComplete: float });
      intro
        // Sky and cloud floor are already visible under the preloader, so its
        // columns lift off the scene; they just settle (zoom out, rise) here.
        .fromTo(".hero-sky", { autoAlpha: 1, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 2.2, ease: "power2.out" }, 0)
        .fromTo(".hero-floor", { autoAlpha: 1, y: 80 }, { autoAlpha: 1, y: 0, duration: 1.8 }, 0.1)
        .fromTo(".hero-head", { autoAlpha: 0, y: -20 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0.2)
        .fromTo(".hero-rise", { autoAlpha: 0, y: 32, filter: "blur(8px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 1.1, stagger: 0.09, clearProps: "filter" }, 0.3)
        .fromTo(".hero-cloud", { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 1.4, stagger: 0.1 }, 0.5)
        .fromTo(".hero-woman", { autoAlpha: 0, x: -220, y: 90, rotation: -20 }, { autoAlpha: 1, x: 0, y: 0, rotation: -11.3, duration: 1.6 }, 0.6)
        .fromTo(".hero-man", { autoAlpha: 0, x: 220, y: -90, rotation: -6 }, { autoAlpha: 1, x: 0, y: 0, rotation: -13.6, duration: 1.6 }, 0.7)
        .fromTo(".hero-laptop", { autoAlpha: 0, y: 60, scale: 0.8, rotation: -24 }, { autoAlpha: 1, y: 0, scale: 1, rotation: -12, duration: 1.3, ease: "back.out(1.6)" }, 1.3)
        .fromTo(".hero-strip", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, 1.4)
        // Tools only slide (no opacity), so their CSS hover dimming keeps working
        .fromTo(".hero-strip .tool", { y: 18 }, { y: 0, duration: 0.9, stagger: 0.06, clearProps: "transform" }, 1.45);

      // Leaving the hero: layers move at different speeds as you scroll down.
      // (yPercent sits alongside the y used by the float loop, so they combine.)
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { start: 0, end: () => window.innerHeight, scrub: 0.6 } })
        .to(".hero-copy", { yPercent: -35, opacity: 0 }, 0)
        .to(".hero-woman", { yPercent: -16 }, 0)
        .to(".hero-man", { yPercent: -26 }, 0)
        .to(".hero-laptop", { yPercent: -40 }, 0)
        .to(".hero-sky", { yPercent: 10 }, 0);

      // Cloud backdrops behind pricing and the final call drift slower than the page.
      gsap.utils.toArray<HTMLElement>("#pricing > img, section[aria-label='Final call'] > img").forEach((img) => {
        gsap.fromTo(img, { yPercent: -8, scale: 1.12 }, {
          yPercent: 8, scale: 1.12, ease: "none",
          scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      // Footer: the big wordmark rises into place as you reach the bottom
      gsap.fromTo(".ft-mark span", { yPercent: 100 }, {
        yPercent: 0, ease: "none", stagger: 0.08,
        scrollTrigger: { trigger: "footer", start: "top bottom", end: "bottom bottom", scrub: 0.6 },
      });

      if (preRef.current) return runPreloader(preRef.current, () => intro.play(), false);
      intro.play();
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(".hero-in", { autoAlpha: 1 });
      if (preRef.current) return runPreloader(preRef.current, () => {}, true);
    });
  }, { scope: pageRef });

  // Smooth, momentum scrolling (Lenis), driven by GSAP's ticker so the
  // scroll-linked animations stay perfectly in step with it. In-page links
  // (#curriculum, #faq...) glide through Lenis too. Off for reduced motion.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: false, anchors: true, lerp: 0.1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    // Hold scrolling while the preloader is up
    const resume = () => lenis.start();
    if (document.documentElement.classList.contains("is-loading")) {
      lenis.stop();
      window.addEventListener("preloader:done", resume, { once: true });
    }
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("preloader:done", resume);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Section reveals: content rises into focus as each section scrolls in.
  // Uses the CSS `translate` property (see .rv in globals.css) so it never
  // fights the transform-based hover effects on cards and buttons.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = pageRef.current;
    if (!root) return;
    const targets = [
      "section[aria-label='The slop problem'] > *",
      "section[aria-label=\"Who it's for\"] > p", "section[aria-label=\"Who it's for\"] > h2",
      "[role='tablist'] > button", "[role='tabpanel']",
      "#curriculum > div:first-child > div > *", "#curriculum > div:first-child > p", "#curriculum .card", "#curriculum > div:last-child",
      "#leave .hs-pin > div:first-child > div > *", "#leave .hs-pin > div:first-child > p", "#leave .out",
      "#build > p", "#build > h2", "#build .ex", "#build .ways > div",
      "#instructor > p", "#instructor > h2", "#instructor .inst",
      "#pricing > div", "#pricing > div > *",
      "#faq > div:first-child > *", "#faq > div:last-child > div",
      "section[aria-label='Final call'] > div > *",
      "footer > :not(.ft-mark)",
    ];
    const els = Array.from(root.querySelectorAll<HTMLElement>(targets.join(",")));
    els.forEach((el) => el.classList.add("rv"));
    const io = new IntersectionObserver((entries) => {
      // Everything that enters together cascades in document order.
      entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)
        .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
        .forEach((el, i) => {
          el.style.setProperty("--d", `${Math.min(i, 6) * 0.08}s`);
          el.classList.add("in");
          io.unobserve(el);
        });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach((el) => io.observe(el));
    // Things at the very end of the page (the footer) can't scroll past the
    // trigger line, so reaching the bottom reveals whatever is still waiting.
    const atEnd = () => {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) return;
      root.querySelectorAll<HTMLElement>(".rv:not(.in)").forEach((el) => { el.classList.add("in"); io.unobserve(el); });
    };
    window.addEventListener("scroll", atEnd, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", atEnd); };
  }, []);

  // Magnetic buttons: on mouse/trackpad, buttons lean a few px toward the cursor.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let active: HTMLElement | null = null;
    const reset = (el: HTMLElement) => { el.style.setProperty("--mx", "0px"); el.style.setProperty("--my", "0px"); };
    const onMove = (e: PointerEvent) => {
      const btn = (e.target as Element).closest?.(".btn") as HTMLElement | null;
      if (active && active !== btn) reset(active);
      active = btn;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      btn.style.setProperty("--mx", (dx * 6).toFixed(2) + "px");
      btn.style.setProperty("--my", (dy * 4).toFixed(2) + "px");
    };
    const onLeave = () => { if (active) reset(active); active = null; };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  useEffect(() => {
    if (book === 0) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setBook(0);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [book]);

  const personas = PERSONAS.map((p, i) => ({
    ...p,
    num: NUMS[i],
    selected: i === persona,
    nameColor: i === persona ? "#14181F" : "#B4BBC8",
    numColor: i === persona ? "#1F3D94" : "#C3C9D4",
    pick: () => setPersona(i),
  }));
  const current = personas[persona];

  const steps = STEPS.map(([num, title, week, text], i) => {
    const last = i === 6;
    const w2 = week === "WEEK 2";
    return {
      num, title, week, text,
      weekLabel: `${week} · ${WEEK_DATES[week]}`,
      pos: "0" + (i + 1),
      
      bg: last ? "#1F3D94" : w2 ? "#F6F8FC" : "#FFFFFF",
      border: last ? "#1F3D94" : "#E3E8F2",
      panel: last ? "#19337D" : w2 ? "#EDF1F9" : "#F6F8FC",
      numColor: last ? "#FFFFFF" : "#1F3D94",
      chipBg: last ? "rgba(255,255,255,0.14)" : "#E9EEFA",
      chipFg: last ? "#FFFFFF" : "#1F3D94",
      fg: last ? "#FFFFFF" : "#14181F",
      muted: last ? "#C9D5F2" : "#4A5160",
    };
  });

  const faqs = FAQS.map((f, i) => ({
    ...f,
    open: i === open,
    rot: i === open ? 45 : 0,
    toggle: () => setOpen(open === i ? -1 : i),
  }));

  const joinAs = ["Designer", "Founder", "Solo builder"].map((name, i) => {
    const on = as.includes(i);
    return {
      name, on,
      bg: on ? "#F2F5FC" : "#FFFFFF",
      fg: on ? "#14181F" : "#4A5160",
      ring: on ? "inset 0 0 0 1.5px #1F3D94" : "inset 0 0 0 1px #DDE2EC",
      boxBg: on ? "#1F3D94" : "#FFFFFF",
      boxRing: on ? "none" : "inset 0 0 0 1px #C9D0DD",
      tick: on ? 1 : 0,
      pick: () => setAs(on ? as.filter((x) => x !== i) : [...as, i]),
    };
  });

  const bookOpen = book > 0;
  const onForm = book === 1;
  const onSaved = book === 2;
  const openBook = () => { setFormError(""); setBook(1); };
  const closeBook = () => {
    if (book === 2) { setForm({ firstName: "", lastName: "", email: "", whatsapp: "", idea: "", company: "" }); setAs([]); }
    setBook(0);
  };
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    setFormError("");
    setSending(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, roles: joinAs.filter((j) => j.on).map((j) => j.name), source: savedSource() }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "We couldn't save your spot. Please try again.");
      setBook(2);
    } catch (err) {
      setFormError(err instanceof Error && err.message !== "Failed to fetch" ? err.message : "We couldn't reach the server. Check your connection and try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
    {/* Preloader: covers the page from first paint until the hero is ready */}
    <div ref={preRef} className="preloader" aria-hidden="true" style={{ position: 'fixed', inset: '0', zIndex: '100', overflow: 'hidden', fontFamily: '\'DM Sans\', sans-serif', color: '#14181F' }}>
      {/* Five white columns form the screen; they lift away one by one */}
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="pl-col" style={{ position: 'absolute', top: '0', bottom: '0', left: `${i * 20}%`, width: 'calc(20% + 1px)', background: '#FFFFFF' }}></div>
      ))}
      <div style={{ position: 'absolute', left: '40px', right: '40px', top: '32px', overflow: 'hidden', display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>
        <span className="pl-out" style={{ display: 'block' }}>Idea to Real</span>
        <span className="pl-out" style={{ display: 'block' }}>Cohort 01 · Starts {START_DATE}</span>
      </div>
      {/* The word window: one line tall, the stack rolls up through the story */}
      <div style={{ position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ overflow: 'hidden', height: '1.4em', fontSize: 'clamp(64px, 11vw, 168px)', lineHeight: '1' }}>
          <div className="pl-out">
            <div className="pl-stack">
              {PL_WORDS.map((w, i) => i === PL_WORDS.length - 1
                ? <div key={w} style={{ height: '1.4em', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '1.16em', lineHeight: '0.95', letterSpacing: '-0.02em', color: '#1F3D94' }}>{w}</div>
                : <div key={w} style={{ height: '1.4em', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '600', letterSpacing: '-0.055em' }}>{w}</div>)}
            </div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: '40px', bottom: '36px', overflow: 'hidden', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>
        <span className="pl-out" style={{ display: 'block' }}>Build with AI, with taste.</span>
      </div>
      <div style={{ position: 'absolute', right: '40px', bottom: '14px', overflow: 'hidden', lineHeight: '1' }}>
        <span className="pl-out" style={{ display: 'block', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: 'clamp(72px, 9vw, 140px)', letterSpacing: '-0.02em', color: '#1F3D94', fontVariantNumeric: 'tabular-nums' }}><span className="pl-num">0</span></span>
      </div>
    </div>
    <div ref={pageRef} style={{ zoom: "var(--zoom)", width: "var(--page-w)", position: "relative", overflow: "clip", background: "#FFFFFF" }}>

{/* Full-bleed hero backdrop: spans the whole viewport on any screen width */}
<img className="hero-in hero-sky" src="/assets/f2e534d91da7a147372865a3c06994fa.jpg" alt="" aria-hidden="true" style={{ position: 'absolute', left: '0', top: '90px', width: '100%', height: add(811, '--fit'), objectFit: 'cover', objectPosition: 'center top', display: 'block', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 34%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 34%)' }} />
<div className="canvas" style={{ position: 'relative', width: '1440px', display: 'flow-root', margin: '0 auto', color: '#14181F', fontFamily: '\'DM Sans\', sans-serif' }}>
{/* Hero art. On desktop these wrappers are display:contents (no effect); on phones the art becomes one scaled picture under the copy */}
<div className="hero-art-wrap" aria-hidden="true"><div className="hero-art">
<img className="hero-in hero-laptop" src="/assets/7d55bd8d7e6798fbb6887d82756cab34.png" alt="An open laptop floating between them" style={{ position: 'absolute', left: '558px', top: add(490, '--lift'), width: '330px', height: '225px', transform: 'rotate(-12deg)', filter: 'drop-shadow(0 10px 14px rgba(20,24,31,0.08))' }} />
<img className="hero-in hero-man" src="/assets/565bbe4bfff43b3f227022fed1156cf9.png" alt="A painted figure in white robes and a blue sash, reaching down toward the laptop" style={{ position: 'absolute', left: '856px', top: add(232, '--lift'), width: '622px', height: '471px', transform: 'rotate(-13.6deg)', WebkitMaskImage: 'linear-gradient(90deg, #000 82%, transparent 100%)', maskImage: 'linear-gradient(90deg, #000 82%, transparent 100%)' }} />
<img className="hero-in hero-woman" src="/assets/437098995d9ca65a6e9ae83ad8e9446b.png" alt="A painted figure in white and pale blue silk, reaching up toward the laptop" style={{ position: 'absolute', left: '-98px', top: add(409, '--lift'), width: '709px', height: '559px', transform: 'rotate(-11.3deg)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 16%)', maskImage: 'linear-gradient(90deg, transparent 0%, #000 16%)' }} />
<img className="hero-in hero-cloud" src="/assets/8fa6a38604f1ed7ff663b5b85d30eef7.png" alt="" aria-hidden="true" style={{ position: 'absolute', left: '1050px', top: add(430, '--lift'), width: '520px', height: '450px', pointerEvents: 'none' }} />
<img className="hero-in hero-cloud" src="/assets/8fa6a38604f1ed7ff663b5b85d30eef7.png" alt="" aria-hidden="true" style={{ position: 'absolute', left: '-60px', top: add(720, '--lift'), width: '380px', height: '329px', transform: 'scaleX(-1)', pointerEvents: 'none' }} />
<img className="hero-in hero-floor" src="/assets/5cb9a4d35d1bf95522bb8fa34fdd0e4f.png" alt="" aria-hidden="true" style={{ position: 'absolute', left: add(-80, '--bleed', -1), top: add(800, '--fit'), width: add(1600, '--bleed', 2), height: add(496, '--bleed', 0.31), objectFit: 'cover', pointerEvents: 'none' }} />
</div></div>
<header className="hero-in hero-head top-head" style={{ position: 'absolute', left: '0', right: '0', top: '0', height: '80px', boxSizing: 'border-box', padding: '0 64px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
<a href="#" style={{ fontSize: '18px', fontWeight: '600', letterSpacing: '-0.035em' }}>Idea to <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '22px', letterSpacing: '0', color: '#1F3D94' }}>Real</span></a>
<nav className="top-nav" style={{ display: 'flex', gap: '32px', fontSize: '14px', letterSpacing: '-0.01em', color: '#4A5160' }}>
<a className="navl" href="#course">The course</a><a className="navl" href="#curriculum">Curriculum</a><a className="navl" href="#instructor">Instructors</a><a className="navl" href="#faq">FAQ</a>
</nav>
<div style={{ display: 'flex', justifyContent: 'flex-end' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#E9EEFA', color: '#1F3D94', fontSize: '14px', fontWeight: '500', letterSpacing: '-0.01em' }}>Join waitlist</button>
</div>
</header>
<section className="hero-copy" style={{ position: 'absolute', left: '0', right: '0', top: add(136, '--text-lift'), display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
<span className="hero-in hero-rise" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: '30px', padding: '0 12px 0 6px', borderRadius: '999px', background: '#F2F5FC', fontSize: '13px', letterSpacing: '-0.01em', color: '#4A5160' }}><span style={{ display: 'inline-flex', alignItems: 'center', height: '20px', padding: '0 8px', borderRadius: '999px', background: '#FFFFFF', color: '#1F3D94', fontWeight: '600', fontSize: '12px' }}>Cohort 01</span>Starts {START_DATE} · Live online</span>
<h1 className="h-hero" style={{ margin: '22px 0 0', fontSize: '68px', fontWeight: '500', lineHeight: '0.98', letterSpacing: '-0.05em' }}><span className="hero-in hero-rise" style={{ display: 'block' }}>Build with AI</span><span className="hero-in hero-rise" style={{ display: 'block',  fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '80px', letterSpacing: '-0.02em', color: '#1F3D94' }}>without the slop.</span></h1>
<p className="hero-in hero-rise hero-p" style={{ margin: '20px 0 0', width: '548px', fontSize: '18px', lineHeight: '27px', letterSpacing: '-0.015em', color: '#4A5160' }}>Turn your idea into a website, an app or a product you can sell.{" "}<br  />Three weeks, live online, with two designers who ship. 30 seats only.</p>
<div className="hero-in hero-rise cta-row" style={{ marginTop: '30px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#E3EAFA', boxShadow: 'inset 0 0 0 1px rgba(31,61,148,0.18)', color: '#1F3D94', fontSize: '15px', fontWeight: '600', letterSpacing: '-0.015em' }}>Join the waitlist<span className="btn-arrow" aria-hidden="true" style={{ width: '30px', height: '30px', marginLeft: '12px', marginRight: '-14px', borderRadius: '50%', background: '#1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="10" viewBox="0 0 12 10"><path d="M0 5h10M6 1l4 4-4 4" fill="none" stroke="#fff" strokeWidth="1.5"></path></svg></span></button>
<a className="btn btn-g" href="#curriculum" style={{ display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #E3E6EC', color: '#14181F', fontSize: '15px', fontWeight: '500', letterSpacing: '-0.015em' }}>View curriculum</a>
</div>
</section>
<div className="hero-fade" aria-hidden="true" style={{ position: 'absolute', left: bleedOut, top: add(790, '--fit'), width: add(1440, '--bleed', 2), bottom: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0) 0px, #FFFFFF 64px)', pointerEvents: 'none' }} />
{/* Page content flows from here, so the page is exactly as tall as its content */}
<div className="flow" style={{ position: 'relative', marginTop: add(790, '--fit'), width: '1440px' }}>
<section id="course" className="hero-in hero-strip sec sec-strip" aria-label="Tools and partner" style={{ padding: '70px 120px 40px' }}>
<div className="strip-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '14px' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>The tools we'll use</p>
<p style={{ margin: '0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#4A5160' }}>In partnership with <img src="/assets/f144d099162949bb1b920b7209afde40.png" alt="PekinsonX logo" style={{ width: '22px', height: '22px', display: 'block', flex: 'none' }} /><strong style={{ fontWeight: '600', color: '#14181F' }}>PekinsonX</strong></p>
</div>
<div className="tools marquee" style={{ borderTop: '1px solid #E6E8EE', borderBottom: '1px solid #E6E8EE' }}>
<div className="marquee-track">
{[0, 1].map((copy) => (
<div key={copy} className="marquee-set" aria-hidden={copy === 1 ? true : undefined}>
<div className="tool" style={toolStyle}><svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="Claude logo"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" fill="#D97757"></path></svg>Claude</div>
<div className="tool" style={toolStyle}><svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="Figma logo"><path d="M4 20a4 4 0 014-4h4v4a4 4 0 01-8 0z" fill="#24CB71"></path><path d="M12 0v8h4a4 4 0 000-8h-4z" fill="#FF7237"></path><path d="M15.967 16a4 4 0 100-8 4 4 0 000 8z" fill="#00B6FF"></path><path d="M4 4a4 4 0 004 4h4V0H8a4 4 0 00-4 4z" fill="#FF3737"></path><path d="M4 12a4 4 0 004 4h4V8H8a4 4 0 00-4 4z" fill="#874FFF"></path></svg>Figma</div>
<div className="tool" style={toolStyle}><svg width="24" height="24" viewBox="0 0 24 24" role="img" aria-label="Claude Code logo"><path clipRule="evenodd" fillRule="evenodd" d="M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z" fill="#D97757"></path></svg>Claude Code</div>
<div className="tool" style={toolStyle}><svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="GitHub logo"><path fill="#181717" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path></svg>GitHub</div>
<div className="tool" style={toolStyle}><svg width="20" height="20" viewBox="0 0 24 24" role="img" aria-label="Vercel logo"><path d="m12 1.608 12 20.784H0Z" fill="#000"></path></svg>Vercel</div>
<div className="tool" style={toolStyle}><svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="Convex logo"><path fill="#EE342F" d="M15.09 18.916c3.488-.387 6.776-2.246 8.586-5.348-.857 7.673-9.247 12.522-16.095 9.545a3.47 3.47 0 0 1-1.547-1.314c-1.539-2.417-2.044-5.492-1.318-8.282 2.077 3.584 6.3 5.78 10.374 5.399m-10.501-7.65c-1.414 3.266-1.475 7.092.258 10.24-6.1-4.59-6.033-14.41-.074-18.953a3.44 3.44 0 0 1 1.893-.707c2.825-.15 5.695.942 7.708 2.977-4.09.04-8.073 2.66-9.785 6.442m11.757-5.437C14.283 2.951 11.053.992 7.515.933c6.84-3.105 15.253 1.929 16.17 9.37a3.6 3.6 0 0 1-.334 2.02c-1.278 2.594-3.647 4.607-6.416 5.352 2.029-3.763 1.778-8.36-.589-11.847"></path></svg>Convex</div>
</div>
))}
</div>
</div>
</section>
<section aria-label="The slop problem" className="sec" style={{ padding: '112px 120px 120px', background: '#FFFFFF', textAlign: 'center' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>The problem</p>
<h2 className="h-xl" style={{ margin: '16px 0 0', fontSize: '64px', fontWeight: '500', lineHeight: '0.98', letterSpacing: '-0.05em' }}>AI made building easy.<br  /><span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '76px', letterSpacing: '-0.02em', color: '#1F3D94' }}>Taste is still the hard part.</span></h2>
<div aria-label="What slop looks like" className="chips" style={{ marginTop: '40px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
<span className="slop" style={{ display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#F4F5F8', color: '#8A92A3', fontSize: '15px', textDecoration: 'line-through', textDecorationColor: '#1F3D94' }}>Purple gradients</span>
<span className="slop" style={{ display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#F4F5F8', color: '#8A92A3', fontSize: '15px', textDecoration: 'line-through', textDecorationColor: '#1F3D94' }}>Same layouts</span>
<span className="slop" style={{ display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#F4F5F8', color: '#8A92A3', fontSize: '15px', textDecoration: 'line-through', textDecorationColor: '#1F3D94' }}>Template buttons</span>
<span className="slop" style={{ display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#F4F5F8', color: '#8A92A3', fontSize: '15px', textDecoration: 'line-through', textDecorationColor: '#1F3D94' }}>Nothing considered</span>
</div>
<p className="lede" style={{ margin: '32px auto 0', maxWidth: '560px', fontSize: '18px', lineHeight: '28px', letterSpacing: '-0.015em', color: '#4A5160' }}>Anyone can prompt an app now. <span style={{ color: '#14181F', fontWeight: '500' }}>Knowing what good looks like is what sets yours apart.</span></p>
</section>
<section aria-label="Who it's for" className="sec" style={{ padding: '112px 120px', background: '#F6F8FC', boxShadow: '0 0 0 100vmax #F6F8FC', clipPath: 'inset(0 -100vmax)' }}>
<p style={{ margin: '0', textAlign: 'center', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>Who it's for</p>
<h2 className="h-2" style={{ margin: '14px 0 0', textAlign: 'center', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>You have an idea. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Let's give it shape.</span></h2>
<div className="who-grid" style={{ marginTop: '64px', display: 'grid', gridTemplateColumns: '520px minmax(0, 1fr)', gap: '64px', alignItems: 'start' }}>
<div role="tablist" aria-label="Choose who you are" style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid #DDE2EC' }}>
{personas.map((p, i) => (<Fragment key={i}>
<button role="tab" className="persona" aria-selected={p.selected} onClick={p.pick} style={{ display: 'flex', alignItems: 'baseline', gap: '18px', padding: '22px 0', border: '0', borderBottom: '1px solid #DDE2EC', background: 'transparent', cursor: 'pointer', textAlign: 'left', fontFamily: '\'DM Sans\', sans-serif' }}>
<span style={{ width: '34px', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '22px', color: `${p.numColor}` }}>{p.num}</span>
<span className="persona-name" style={{ fontSize: '44px', fontWeight: '500', letterSpacing: '-0.045em', lineHeight: '1', color: `${p.nameColor}` }}>{p.name}</span>
</button>
</Fragment>))}
</div>
<div role="tabpanel" className="who-panel" style={{ padding: '36px 40px 40px', background: '#FFFFFF', border: '1px solid #E3E8F2', borderRadius: '6px' }}>
<p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '26px', color: '#1F3D94' }}>{current.name}</p>
<p className="who-now" style={{ margin: '16px 0 0', fontSize: '19px', lineHeight: '29px', letterSpacing: '-0.015em', color: '#14181F' }}>{current.now}</p>
<div style={{ marginTop: '28px', paddingTop: '22px', borderTop: '1px solid #E6E8EE' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', color: '#1F3D94' }}>You leave with</p>
<p className="who-leave" style={{ margin: '8px 0 0', fontSize: '17px', lineHeight: '26px', letterSpacing: '-0.012em', color: '#4A5160' }}>{current.leave}</p>
</div>
</div>
</div>
</section>
<section id="build" aria-label="What you could build" className="sec" style={{ padding: '112px 120px', background: '#FFFFFF' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>What you could build</p>
<h2 className="h-2" style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Real things. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>For you or your clients.</span></h2>
<div className="ex-grid" style={{ marginTop: '48px', display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '16px' }}>
<article className="ex" style={{ padding: '26px 26px 28px', background: '#FFFFFF', border: '1px solid #E3E8F2', borderRadius: '8px' }}>
<p style={{ margin: '0', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>01</p>
<h3 style={{ margin: '14px 0 0', fontSize: '24px', fontWeight: '500', letterSpacing: '-0.035em', color: '#14181F' }}>Business website</h3>
<p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '23px', color: '#6B7280' }}>Your brand, your services, your bookings. Live and yours to edit.</p>
</article>
<article className="ex" style={{ padding: '26px 26px 28px', background: '#FFFFFF', border: '1px solid #E3E8F2', borderRadius: '8px' }}>
<p style={{ margin: '0', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>02</p>
<h3 style={{ margin: '14px 0 0', fontSize: '24px', fontWeight: '500', letterSpacing: '-0.035em', color: '#14181F' }}>Online store</h3>
<p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '23px', color: '#6B7280' }}>Products, cart and checkout for a business that sells.</p>
</article>
<article className="ex" style={{ padding: '26px 26px 28px', background: '#FFFFFF', border: '1px solid #E3E8F2', borderRadius: '8px' }}>
<p style={{ margin: '0', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>03</p>
<h3 style={{ margin: '14px 0 0', fontSize: '24px', fontWeight: '500', letterSpacing: '-0.035em', color: '#14181F' }}>Booking system</h3>
<p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '23px', color: '#6B7280' }}>Appointments, slots and reminders for a salon, clinic or studio.</p>
</article>
<article className="ex" style={{ padding: '26px 26px 28px', background: '#FFFFFF', border: '1px solid #E3E8F2', borderRadius: '8px' }}>
<p style={{ margin: '0', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>04</p>
<h3 style={{ margin: '14px 0 0', fontSize: '24px', fontWeight: '500', letterSpacing: '-0.035em', color: '#14181F' }}>Customer portal</h3>
<p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '23px', color: '#6B7280' }}>A place for clients to log in, track orders and see their history.</p>
</article>
<article className="ex" style={{ padding: '26px 26px 28px', background: '#FFFFFF', border: '1px solid #E3E8F2', borderRadius: '8px' }}>
<p style={{ margin: '0', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>05</p>
<h3 style={{ margin: '14px 0 0', fontSize: '24px', fontWeight: '500', letterSpacing: '-0.035em', color: '#14181F' }}>Marketplace</h3>
<p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '23px', color: '#6B7280' }}>Buyers and sellers in one place, from listings to payments.</p>
</article>
<article className="ex" style={{ padding: '26px 26px 28px', background: '#FFFFFF', border: '1px solid #E3E8F2', borderRadius: '8px' }}>
<p style={{ margin: '0', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>06</p>
<h3 style={{ margin: '14px 0 0', fontSize: '24px', fontWeight: '500', letterSpacing: '-0.035em', color: '#14181F' }}>Client projects</h3>
<p style={{ margin: '6px 0 0', fontSize: '15px', lineHeight: '23px', color: '#6B7280' }}>Websites and tools you design and build for paying clients.</p>
</article>
</div>
<div className="ways" style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '16px' }}>
<div style={{ padding: '28px 30px', borderRadius: '8px', background: '#F2F5FC' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', color: '#1F3D94' }}>In your own business</p>
<p style={{ margin: '8px 0 0', fontSize: '19px', lineHeight: '28px', letterSpacing: '-0.015em', color: '#14181F' }}>Build the website and tools you would normally pay an agency for, and change them whenever you like.</p>
</div>
<div style={{ padding: '28px 30px', borderRadius: '8px', background: '#1F3D94' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', color: '#C9D5F2' }}>As a service</p>
<p style={{ margin: '8px 0 0', fontSize: '19px', lineHeight: '28px', letterSpacing: '-0.015em', color: '#FFFFFF' }}>Offer website and product builds to clients, designed with taste and shipped to a real link.</p>
</div>
</div>
<p style={{ margin: '18px 0 0', fontSize: '13px', color: '#8A92A3' }}>We teach the skill. What you earn from it depends on you, so we don't promise income.</p>
</section>
<section id="curriculum" aria-label="Curriculum" className="sec" style={{ padding: '112px 120px 120px', background: '#FFFFFF' }}>
<div className="sec-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
<div>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>Curriculum</p>
<h2 className="h-2" style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Three weeks. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Seven steps.</span></h2>
</div>
<p className="hint" style={{ margin: '0 0 8px', fontSize: '14px', color: '#8A92A3' }}>Scroll to deal the deck</p>
</div>
<div className="deck" style={{ marginTop: '56px' }}>
{steps.map((s, i) => (<Fragment key={i}>
<article className="card" style={{ position: 'sticky', top: `calc(var(--deck-top) + ${i * 16}px)`, marginBottom: '28px', height: '340px', boxSizing: 'border-box', display: 'grid', gridTemplateColumns: '340px minmax(0, 1fr)', borderRadius: '16px', overflow: 'hidden', background: `${s.bg}`, border: `1px solid ${s.border}` }}>
<div className="card-num" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${s.panel}` }}>
<span className="card-numeral" style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '180px', lineHeight: '1', color: `${s.numColor}` }}>{s.num}</span>
</div>
<div className="card-body" style={{ padding: '44px 56px', display: 'flex', flexDirection: 'column' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
<span style={{ display: 'inline-flex', alignItems: 'center', height: '28px', padding: '0 12px', borderRadius: '999px', background: `${s.chipBg}`, color: `${s.chipFg}`, fontSize: '12px', fontWeight: '600', letterSpacing: '0.02em' }}>{s.weekLabel}</span>
<span style={{ fontSize: '13px', color: `${s.muted}`, fontVariantNumeric: 'tabular-nums' }}>{s.pos} / 07</span>
</div>
<h3 className="card-title" style={{ margin: 'auto 0 0', fontSize: '52px', fontWeight: '500', letterSpacing: '-0.045em', lineHeight: '1', color: `${s.fg}` }}>{s.title}</h3>
<p className="card-text" style={{ margin: '14px 0 0', maxWidth: '560px', fontSize: '19px', lineHeight: '28px', letterSpacing: '-0.015em', color: `${s.muted}` }}>{s.text}</p>
</div>
</article>
</Fragment>))}
</div>
<div style={{ marginTop: '28px', display: 'flex', justifyContent: 'center' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#E3EAFA', boxShadow: 'inset 0 0 0 1px rgba(31,61,148,0.18)', color: '#1F3D94', fontSize: '15px', fontWeight: '600', letterSpacing: '-0.015em' }}>Join the waitlist<span className="btn-arrow" aria-hidden="true" style={{ width: '30px', height: '30px', marginLeft: '12px', marginRight: '-14px', borderRadius: '50%', background: '#1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="10" viewBox="0 0 12 10"><path d="M0 5h10M6 1l4 4-4 4" fill="none" stroke="#fff" strokeWidth="1.5"></path></svg></span></button>
</div>
</section>
<section id="leave" aria-label="What you leave with" className="hs leave" style={{ position: 'relative', height: '853px', marginLeft: bleedOut, marginRight: bleedOut, background: '#F6F8FC', viewTimelineName: '--hs', viewTimelineAxis: 'block' }}>
<div className="hs-pin" style={{ position: 'relative', height: '853px', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
<div className="sec-head leave-head" style={{ padding: `0 ${add(120, '--bleed')}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
<div>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>What you leave with</p>
<h2 className="h-2" style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Not just lessons. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Something to show.</span></h2>
</div>
<p className="hint" style={{ margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#8A92A3' }}>Keep scrolling <svg width="18" height="10" viewBox="0 0 18 10"><path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="#8A92A3" strokeWidth="1.3"></path></svg></p>
</div>
<div className="hs-track" style={{ marginTop: '48px', display: 'flex', gap: '24px', padding: `0 ${add(120, '--bleed')}`, width: 'max-content' }}>
{/* Each card shows a cropped "window" of the real thing you leave with */}
<OutCard n="01" title="A live project" text="On a real, shareable link.">
<Window bar="your-project.vercel.app">
<div style={{ padding: '18px 20px' }}>
<p style={{ margin: '0', fontSize: '12px', color: '#8A92A3' }}>Deployment</p>
<p style={{ margin: '4px 0 0', fontSize: '17px', fontWeight: '500', letterSpacing: '-0.02em', color: '#14181F' }}>Production</p>
<dl style={{ margin: '16px 0 0', display: 'grid', gridTemplateColumns: '84px 1fr', rowGap: '10px', fontSize: '12.5px' }}>
<dt style={{ color: '#8A92A3' }}>Status</dt><dd style={{ margin: '0', display: 'flex', alignItems: 'center', gap: '6px', color: '#14181F' }}><span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#1E9E5A' }}></span>Ready</dd>
<dt style={{ color: '#8A92A3' }}>Branch</dt><dd style={{ margin: '0', fontFamily: MONO, color: '#14181F' }}>main</dd>
<dt style={{ color: '#8A92A3' }}>Shipped</dt><dd style={{ margin: '0', color: '#14181F' }}>Week 3 · 25 Jan</dd>
</dl>
</div>
</Window>
</OutCard>
<OutCard n="02" title="A reusable brief" text="For every idea after this one.">
<Window bar="BRIEF.md">
<pre style={{ margin: '0', padding: '16px 20px', fontFamily: MONO, fontSize: '12px', lineHeight: '19px', color: '#4A5160', whiteSpace: 'pre-wrap' }}>
<span style={{ color: '#14181F' }}># Brief: your idea</span>{'\n\n'}
<span style={{ color: '#1F3D94' }}>## Problem</span>{'\n'}Who is stuck, and on what.{'\n\n'}
<span style={{ color: '#1F3D94' }}>## Users</span>{'\n'}Who opens this first.{'\n\n'}
<span style={{ color: '#1F3D94' }}>## Must have</span>{'\n'}- The one screen that matters
</pre>
</Window>
</OutCard>
<OutCard n="03" title="Your design system" text="Tokens and components that are yours.">
<Window bar="tokens.json">
<div style={{ padding: '6px 20px' }}>
{[["color.brand", "#1F3D94", "#1F3D94"], ["color.ink", "#14181F", "#14181F"], ["color.surface", "#F6F8FC", "#F6F8FC"], ["font.display", "Cormorant Garamond", ""], ["font.body", "DM Sans", ""]].map(([name, value, swatch]) => (
<div key={name} style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '34px', borderBottom: '1px dashed #E6E8EE', fontFamily: MONO, fontSize: '12px' }}>
<span style={{ flex: '1', color: '#4A5160' }}>{name}</span>
{swatch && <span style={{ width: '14px', height: '14px', borderRadius: '3px', background: swatch, boxShadow: 'inset 0 0 0 1px rgba(20,24,31,0.12)' }}></span>}
<span style={{ color: '#14181F' }}>{value}</span>
</div>
))}
</div>
</Window>
</OutCard>
<OutCard n="04" title="A repeatable workflow" text="Brief, build, review. Again and again.">
<Window bar="~/your-project · claude" dark>
<pre style={{ margin: '0', padding: '16px 20px', fontFamily: MONO, fontSize: '12px', lineHeight: '20px', color: '#C9CFDA', whiteSpace: 'pre-wrap' }}>
<span style={{ color: '#8FA6E0' }}>&gt;</span> Read BRIEF.md and plan the first screen.{'\n'}
<span style={{ color: '#7FD1A4' }}>●</span> Plan ready. Want to review it first?{'\n\n'}
<span style={{ color: '#8FA6E0' }}>&gt;</span> Yes. Build it with tokens.json.{'\n'}
<span style={{ color: '#7FD1A4' }}>●</span> Built. Ready for your review.{'\n\n'}
<span style={{ color: '#8FA6E0' }}>&gt;</span> <span style={{ color: '#FFFFFF' }}>_</span>
</pre>
</Window>
</OutCard>
<OutCard n="05" title="Every session" text="Recorded, so you can rewatch any time.">
<Window bar="Recordings">
<div style={{ display: 'flex', gap: '18px', padding: '12px 20px 0', borderBottom: '1px solid #EEF1F6', fontSize: '12px' }}>
<span style={{ paddingBottom: '9px', color: '#14181F', fontWeight: '500', boxShadow: 'inset 0 -1.5px 0 #14181F' }}>Week 1</span><span style={{ color: '#8A92A3' }}>Week 2</span><span style={{ color: '#8A92A3' }}>Week 3</span>
</div>
<div style={{ padding: '4px 20px' }}>
{STEPS.filter((st) => st[2] === "WEEK 1").map(([num, title]) => (
<div key={num} style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '38px', borderBottom: '1px dashed #E6E8EE', fontSize: '12.5px' }}>
<span style={{ width: '22px', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '15px', color: '#1F3D94' }}>{num}</span>
<span style={{ flex: '1', color: '#14181F' }}>{title}</span>
<span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#4A5160' }}><svg width="8" height="9" viewBox="0 0 8 9" aria-hidden="true"><path d="M0 0l8 4.5L0 9z" fill="#4A5160"></path></svg>Recorded</span>
</div>
))}
</div>
</Window>
</OutCard>
<OutCard n="06" title="A builder community" text="Closed, 30 people, and it keeps going." accent>
<Window bar="Cohort 01">
<dl style={{ margin: '0', padding: '10px 20px', fontSize: '12.5px' }}>
{[["Members", "30 seats"], ["Access", "Closed group"], ["Starts", `Mon ${START_DATE}`], ["After 25 Jan", "Stays open"]].map(([k, v]) => (
<div key={k} style={{ display: 'flex', justifyContent: 'space-between', height: '38px', alignItems: 'center', borderBottom: '1px dashed #E6E8EE' }}>
<dt style={{ color: '#8A92A3' }}>{k}</dt><dd style={{ margin: '0', color: '#14181F' }}>{v}</dd>
</div>
))}
</dl>
</Window>
</OutCard>
</div>
</div>
</section>
<section id="instructor" aria-label="Instructors" className="sec" style={{ padding: '112px 120px', background: '#FFFFFF' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>Your instructors</p>
<h2 className="h-2" style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Two builders. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>One room.</span></h2>
<p className="lede" style={{ margin: '18px 0 0', maxWidth: '640px', fontSize: '18px', lineHeight: '28px', letterSpacing: '-0.015em', color: '#4A5160' }}>Between them: design led across 15+ organisations in four countries, and real products designed, built and shipped end to end. Not another AI course from people who only talk about AI.</p>
<div className="inst-grid" style={{ marginTop: '48px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '24px' }}>
<article className="inst" style={{ transition: 'transform 0.25s' }}>
<div className="inst-photo inst-olu" style={{ height: '460px', borderRadius: '8px', background: 'url("/assets/c3735da2b90c9fbfe34bf421c9351434.webp") -294px -227px / 1095px auto no-repeat, #E2DCAE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: '#6B7280' }}><br  /></div>
<div className="inst-head" style={{ marginTop: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
<h3 className="inst-name" style={{ margin: '0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>Oluwanifemi Osunsanya</h3>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '20px', color: '#1F3D94' }}>Senior product designer</span>
</div>
<p className="inst-stat" style={{ margin: '14px 0 0', fontSize: '15px', fontWeight: '600', color: '#1F3D94' }}>Designs and builds the products he ships</p>
<p style={{ margin: '6px 0 0', maxWidth: '480px', fontSize: '16px', lineHeight: '25px', color: '#4A5160' }}>Senior product designer across fintech, B2B and internal tools, who takes his own designs all the way to live code. Built MomentOS on his own, end to end.</p>
</article>
<article className="inst" style={{ transition: 'transform 0.25s' }}>
<div className="inst-photo inst-ken" style={{ height: '460px', borderRadius: '8px', background: 'url("/assets/59b95ed1deb87fa08f6d129c54cb4f7b.jpg") center -24px / auto 566px no-repeat, #1A2133', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: '#6B7280' }}><br  /></div>
<div className="inst-head" style={{ marginTop: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
<h3 className="inst-name" style={{ margin: '0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>Kehinde Okunola</h3>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '20px', color: '#1F3D94' }}>Lead product designer</span>
</div>
<p className="inst-stat" style={{ margin: '14px 0 0', fontSize: '15px', fontWeight: '600', color: '#1F3D94' }}>Led product design at 15+ organisations</p>
<p style={{ margin: '6px 0 0', maxWidth: '480px', fontSize: '16px', lineHeight: '25px', color: '#4A5160' }}>Product Designer and Design Lead who has led design at 15+ organisations across Nigeria, the UK, the USA and Australia, in fintech, digital banking, cross-border payments, health tech, marketplaces and SaaS.</p>
</article>
</div>
</section>
<section id="pricing" aria-label="Price and details" className="sec pricing" style={{ position: 'relative', overflow: 'hidden', marginLeft: bleedOut, marginRight: bleedOut, padding: `112px ${add(120, '--bleed')} 120px` }}>
<img src="/assets/f2e534d91da7a147372865a3c06994fa.jpg" alt="" aria-hidden="true" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 30%, #000 72%, transparent 100%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 30%, #000 72%, transparent 100%)' }} />
<div className="price-card" style={{ position: 'relative', margin: '0 auto', width: '720px', padding: '48px 56px 44px', background: 'rgba(255,255,255,0.95)', border: '1px solid #E3E8F2', borderRadius: '8px', textAlign: 'center' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>Cohort 01</p>
<h2 className="h-price" style={{ margin: '14px 0 0', fontSize: '44px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>A small cohort. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '52px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Real attention.</span></h2>
<div className="stats" style={{ marginTop: '32px', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', borderTop: '1px solid #E6E8EE', borderBottom: '1px solid #E6E8EE' }}>
<div style={{ padding: '18px 8px' }}><p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '30px', color: '#14181F' }}>3</p><p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>weeks</p></div>
<div style={{ padding: '18px 8px', borderLeft: '1px solid #E6E8EE' }}><p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '30px', color: '#14181F' }}>100%</p><p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>live online</p></div>
<div style={{ padding: '18px 8px', borderLeft: '1px solid #E6E8EE' }}><p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '30px', color: '#14181F' }}>{seatsLeft ?? 30}</p><p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>{seatsLeft !== null && seatsLeft < 30 ? 'seats left' : 'seats only'}</p></div>
<div style={{ padding: '18px 8px', borderLeft: '1px solid #E6E8EE' }}><p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '30px', color: '#14181F' }}>All</p><p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>sessions recorded</p></div>
</div>
<div className="prices" style={{ marginTop: '28px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
<div style={{ padding: '22px 20px', borderRadius: '8px', background: earlyBird ? '#F2F5FC' : '#FFFFFF', boxShadow: `inset 0 0 0 1px ${earlyBird ? '#B9C6E6' : '#E6E8EE'}`, textAlign: 'left' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ fontSize: '13px', fontWeight: '600', color: earlyBird ? '#1F3D94' : '#8A92A3' }}>Early bird</span><span style={{ height: '22px', padding: '0 9px', display: 'inline-flex', alignItems: 'center', borderRadius: '999px', background: earlyBird ? '#1F3D94' : '#EEF1F6', color: earlyBird ? '#FFFFFF' : '#8A92A3', fontSize: '11px', fontWeight: '600' }}>{earlyBird ? 'Save ₦50,000' : 'Ended'}</span></div>
<p className="price-num" style={{ margin: '10px 0 0', fontSize: '40px', fontWeight: '500', letterSpacing: '-0.045em', color: earlyBird ? '#14181F' : '#8A92A3', textDecoration: earlyBird ? 'none' : 'line-through' }}>{PRICE_EARLY}</p>
<p style={{ margin: '2px 0 0', fontSize: '13px', color: earlyBird ? '#4A5160' : '#8A92A3' }}>{earlyBird ? `Until ${EARLY_BIRD_LABEL}` : `Ended ${EARLY_BIRD_LABEL}`}</p>
</div>
<div style={{ padding: '22px 20px', borderRadius: '8px', background: earlyBird ? '#FFFFFF' : '#F2F5FC', boxShadow: `inset 0 0 0 1px ${earlyBird ? '#E6E8EE' : '#B9C6E6'}`, textAlign: 'left' }}>
<span style={{ fontSize: '13px', fontWeight: '600', color: earlyBird ? '#8A92A3' : '#1F3D94' }}>Cohort price</span>
<p className="price-num" style={{ margin: '10px 0 0', fontSize: '40px', fontWeight: '500', letterSpacing: '-0.045em', color: earlyBird ? '#8A92A3' : '#14181F' }}>{PRICE_FULL}</p>
<p style={{ margin: '2px 0 0', fontSize: '13px', color: earlyBird ? '#8A92A3' : '#4A5160' }}>{earlyBird ? 'After early bird' : 'Seats still open'}</p>
</div>
</div>
<div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '52px', padding: '0 30px', borderRadius: '999px', background: '#E3EAFA', boxShadow: 'inset 0 0 0 1px rgba(31,61,148,0.18)', color: '#1F3D94', fontSize: '16px', fontWeight: '600', letterSpacing: '-0.015em' }}>Join the waitlist<span className="btn-arrow" aria-hidden="true" style={{ width: '30px', height: '30px', marginLeft: '12px', marginRight: '-14px', borderRadius: '50%', background: '#1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="10" viewBox="0 0 12 10"><path d="M0 5h10M6 1l4 4-4 4" fill="none" stroke="#fff" strokeWidth="1.5"></path></svg></span></button>
</div>
<p style={{ margin: '20px 0 0', fontSize: '13px', lineHeight: '20px', color: '#6B7280' }}>Full refund if you don't join. No refunds once class starts.</p>
</div>
</section>
<section id="faq" aria-label="FAQ" className="sec faq-grid" style={{ padding: '112px 120px', background: '#FFFFFF', display: 'grid', gridTemplateColumns: '420px minmax(0, 1fr)', gap: '80px', alignItems: 'start' }}>
<div>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>FAQ</p>
<h2 className="h-2" style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Good questions.<br  /><span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Short answers.</span></h2>
</div>
<div style={{ borderTop: '1px solid #E6E8EE' }}>
{faqs.map((f, i) => (<Fragment key={i}>
<div style={{ borderBottom: '1px solid #E6E8EE' }}>
<button className="faqb" aria-expanded={f.open} onClick={f.toggle} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '24px', padding: '22px 0', border: '0', background: 'transparent', cursor: 'pointer', textAlign: 'left', fontFamily: '\'DM Sans\', sans-serif', fontSize: '19px', fontWeight: '500', letterSpacing: '-0.025em', color: '#14181F' }}>
<span>{f.q}</span>
<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ flex: 'none', transform: `rotate(${f.rot}deg)`, transition: 'transform 0.2s' }}><path d="M9 3v12M3 9h12" stroke="#1F3D94" strokeWidth="1.5" strokeLinecap="round"></path></svg>
</button>
{f.open && (<>
<p className="faq-a" style={{ margin: '0', padding: '0 60px 24px 0', fontSize: '16px', lineHeight: '25px', letterSpacing: '-0.01em', color: '#4A5160' }}>{f.a}</p>
</>)}
</div>
</Fragment>))}
</div>
</section>
<section aria-label="Final call" className="final" style={{ position: 'relative', overflow: 'hidden', height: '560px', marginLeft: bleedOut, marginRight: bleedOut, textAlign: 'center' }}>
<img src="/assets/f2e534d91da7a147372865a3c06994fa.jpg" alt="" aria-hidden="true" style={{ position: 'absolute', left: '0', top: '0', width: '100%', height: '811px', objectFit: 'cover', objectPosition: 'center top', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 45%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 45%)' }} />
<img className="final-floor" src="/assets/5cb9a4d35d1bf95522bb8fa34fdd0e4f.png" alt="" aria-hidden="true" style={{ position: 'absolute', left: '-80px', top: '370px', width: 'calc(100% + 160px)', height: add(496, '--bleed', 0.31), objectFit: 'cover' }} />
<div className="final-inner" style={{ position: 'relative', paddingTop: '120px' }}>
<h2 className="h-xl" style={{ margin: '0', fontSize: '64px', fontWeight: '500', lineHeight: '0.98', letterSpacing: '-0.05em' }}>You have the idea.<br  /><span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '76px', letterSpacing: '-0.02em', color: '#1F3D94' }}>Now make it real.</span></h2>
<p style={{ margin: '20px auto 0', fontSize: '18px', lineHeight: '27px', letterSpacing: '-0.015em', color: '#4A5160' }}>30 seats. 3 weeks. One real project.</p>
<div className="cta-row" style={{ marginTop: '28px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#E3EAFA', boxShadow: 'inset 0 0 0 1px rgba(31,61,148,0.18)', color: '#1F3D94', fontSize: '15px', fontWeight: '600', letterSpacing: '-0.015em' }}>Join the waitlist<span className="btn-arrow" aria-hidden="true" style={{ width: '30px', height: '30px', marginLeft: '12px', marginRight: '-14px', borderRadius: '50%', background: '#1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="10" viewBox="0 0 12 10"><path d="M0 5h10M6 1l4 4-4 4" fill="none" stroke="#fff" strokeWidth="1.5"></path></svg></span></button>
<a className="btn btn-g" href="#curriculum" style={{ display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #E3E6EC', color: '#14181F', fontSize: '15px', fontWeight: '500', letterSpacing: '-0.015em' }}>View curriculum</a>
</div>
</div>
</section>
<footer className="sec foot" style={{ padding: '48px 120px 0', background: '#FFFFFF', borderTop: '1px solid #E6E8EE' }}>
<div className="foot-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '40px' }}>
<div>
<p style={{ margin: '0', fontSize: '20px', fontWeight: '600', letterSpacing: '-0.035em' }}>Idea to <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '24px', letterSpacing: '0', color: '#1F3D94' }}>Real</span></p>
<p style={{ margin: '10px 0 0', fontSize: '14px', color: '#4A5160' }}>Build with AI, with taste.</p>
</div>
<nav aria-label="Footer" className="foot-nav" style={{ display: 'flex', gap: '28px', fontSize: '14px', color: '#4A5160' }}>
<a className="ftl" href="#course">The course</a><a className="ftl" href="#curriculum">Curriculum</a><a className="ftl" href="#instructor">Instructors</a><a className="ftl" href="#faq">FAQ</a>
</nav>
<div className="foot-meta" style={{ textAlign: 'right', fontSize: '14px', lineHeight: '22px', color: '#4A5160' }}>
<p className="foot-partner" style={{ margin: '0', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>In partnership with <img src="/assets/f144d099162949bb1b920b7209afde40.png" alt="PekinsonX logo" style={{ width: '20px', height: '20px', display: 'block', flex: 'none' }} /><span style={{ color: '#14181F', fontWeight: '500' }}>PekinsonX</span></p>
<p style={{ margin: '0' }}>[CONTACT EMAIL] · [SOCIAL LINKS]</p>
</div>
</div>
{/* Live details + back to top */}
<div className="foot-bar" style={{ marginTop: '40px', paddingTop: '18px', borderTop: '1px dashed #E6E8EE', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: MONO, fontSize: '12px', color: '#8A92A3' }}>
<span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}><span className="ft-live" aria-hidden="true"></span>Lagos <span style={{ color: '#14181F', fontVariantNumeric: 'tabular-nums' }}>{lagosTime}</span> WAT</span>
<span>{cohortStatus}</span>
<button className="ft-top" onClick={toTop} style={{ border: '0', background: 'none', padding: '0', cursor: 'pointer', fontFamily: MONO, fontSize: '12px', color: '#4A5160', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>Back to top<span className="ft-top-arrow" aria-hidden="true"><svg width="10" height="12" viewBox="0 0 10 12"><path d="M5 11V1M1 5l4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.3"></path></svg></span></button>
</div>
{/* Big wordmark: rises from below the footer edge as you reach the end */}
<div className="ft-mark" aria-hidden="true" style={{ marginTop: '36px', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: '0.22em', lineHeight: '0.86', fontSize: '228px', fontWeight: '600', letterSpacing: '-0.06em', color: '#14181F', paddingTop: '10px' }}>
<span style={{ display: 'inline-block' }}>Idea</span><span style={{ display: 'inline-block' }}>to</span><span style={{ display: 'inline-block', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '1.2em', letterSpacing: '-0.02em', color: '#1F3D94', paddingRight: '0.06em' }}>Real</span>
</div>
</footer>
</div>
{bookOpen && (<>
<div role="dialog" aria-modal="true" aria-label="Join the waitlist" className="dialog" data-lenis-prevent style={{ position: 'absolute', top: 0, bottom: 0, left: bleedOut, right: bleedOut, zIndex: '50', background: 'rgba(20,24,31,0.42)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}>
<div className="dialog-card" style={{ position: 'sticky', top: '32px', margin: '32px auto 0', width: '640px', boxSizing: 'border-box', padding: '36px 40px 30px', borderRadius: '20px', background: '#FFFFFF', boxShadow: '0 0 0 1px rgba(20,24,31,0.06)' }}>
{onForm && (<form onSubmit={submit}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
<div><p style={{ margin: '0', fontSize: '12px', fontWeight: '600', letterSpacing: '0.02em', color: '#1F3D94' }}>COHORT 01 · WAITLIST</p>
<h2 className="dialog-h" style={{ margin: '8px 0 0', fontSize: '32px', fontWeight: '500', letterSpacing: '-0.045em', lineHeight: '1.05', color: '#14181F' }}>Join the waitlist. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '36px', letterSpacing: '-0.01em', color: '#1F3D94' }}>Hear first.</span></h2></div>
<button type="button" aria-label="Close" onClick={closeBook} style={{ width: '36px', height: '36px', border: '0', borderRadius: '50%', boxShadow: 'inset 0 0 0 1px #E3E6EC', background: '#FFFFFF', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="12" viewBox="0 0 12 12"><path d="M1 1l10 10M11 1L1 11" stroke="#4A5160" strokeWidth="1.4"></path></svg></button>
</div>
<div className="form-grid" style={{ marginTop: '26px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}><label style={{ display: 'block' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '6px' }}>First name</span><span className="inp" style={{ display: 'flex', alignItems: 'center', height: '46px', padding: '0 14px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC' }}><input type="text" name="given-name" autoComplete="given-name" required maxLength={80} value={form.firstName} onChange={field("firstName")} placeholder="Adaeze" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', color: '#14181F' }} /></span></label><label style={{ display: 'block' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '6px' }}>Last name <span style={{ fontWeight: '400', color: '#8A92A3' }}>(optional)</span></span><span className="inp" style={{ display: 'flex', alignItems: 'center', height: '46px', padding: '0 14px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC' }}><input type="text" name="family-name" autoComplete="family-name" maxLength={80} value={form.lastName} onChange={field("lastName")} placeholder="Okafor" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', color: '#14181F' }} /></span></label><label style={{ display: 'block' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '6px' }}>Email</span><span className="inp" style={{ display: 'flex', alignItems: 'center', height: '46px', padding: '0 14px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC' }}><input type="email" name="email" autoComplete="email" required maxLength={320} value={form.email} onChange={field("email")} placeholder="you@example.com" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', color: '#14181F' }} /></span></label><label style={{ display: 'block' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '6px' }}>WhatsApp number</span><span className="inp" style={{ display: 'flex', alignItems: 'center', height: '46px', padding: '0 14px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC' }}><span style={{ paddingRight: '10px', marginRight: '10px', borderRight: '1px solid #E6E8EE', color: '#4A5160', fontSize: '15px' }}>+234</span><input type="tel" name="tel" autoComplete="tel-national" inputMode="tel" required maxLength={20} value={form.whatsapp} onChange={field("whatsapp")} placeholder="803 000 1234" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', color: '#14181F' }} /></span></label></div>
<div style={{ marginTop: '24px' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '8px' }}>I'm joining as a <span style={{ fontWeight: '400', color: '#8A92A3' }}>(tick all that fit)</span></span>
<div role="group" className="as-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px' }}>{joinAs.map((j, i) => (<Fragment key={i}><button type="button" className="as" role="checkbox" aria-checked={j.on} onClick={j.pick} style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '50px', padding: '0 16px', border: '0', borderRadius: '10px', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', fontWeight: '500', textAlign: 'left', background: `${j.bg}`, color: `${j.fg}`, boxShadow: `${j.ring}` }}><span style={{ width: '18px', height: '18px', boxSizing: 'border-box', borderRadius: '5px', flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: `${j.boxBg}`, boxShadow: `${j.boxRing}` }}><svg width="11" height="9" viewBox="0 0 11 9" style={{ opacity: `${j.tick}` }}><path d="M1 4.5l3 3L10 1" fill="none" stroke="#fff" strokeWidth="1.6"></path></svg></span>{j.name}</button></Fragment>))}</div>
</div>
<div style={{ marginTop: '22px' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '8px' }}>What do you want to build? <span style={{ fontWeight: '400', color: '#8A92A3' }}>(optional)</span></span><textarea data-lenis-prevent className="inp" rows={4} name="idea" maxLength={2000} value={form.idea} onChange={field("idea")} placeholder="Tell us about the idea. A few lines is plenty." style={{ display: 'block', boxSizing: 'border-box', width: '100%', minWidth: '50%', maxWidth: '100%', height: '104px', minHeight: '80px', maxHeight: '280px', resize: 'both', padding: '12px 14px', border: '0', outline: '0', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', lineHeight: '23px', color: '#14181F' }}></textarea></div>
<div style={{ marginTop: '24px', paddingTop: '22px', borderTop: '1px solid #EEF1F6' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: '10px', background: '#F2F5FC' }}>
<div><span style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1F3D94' }}>Cohort 01 · Starts {START_DATE} · Live online</span><span style={{ fontSize: '13px', color: '#4A5160' }}>No payment today. We'll email you when seats open.</span></div>
<span style={{ fontSize: '24px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>{price}</span>
</div></div>
<div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }}><label>Company<input type="text" name="company" tabIndex={-1} autoComplete="off" value={form.company} onChange={field("company")} /></label></div>
{formError && <p role="alert" style={{ margin: '16px 0 0', padding: '10px 14px', borderRadius: '10px', background: '#FDF1F1', color: '#A12C2C', fontSize: '14px', lineHeight: '20px' }}>{formError}</p>}
<button type="submit" disabled={sending} aria-busy={sending} className="btn btn-s" style={{ marginTop: '18px', width: '100%', height: '52px', border: '0', borderRadius: '999px', cursor: sending ? 'progress' : 'pointer', opacity: sending ? 0.7 : 1, background: '#1F3D94', color: '#FFFFFF', fontFamily: '\'DM Sans\', sans-serif', fontSize: '16px', fontWeight: '600', letterSpacing: '-0.015em' }}>{sending ? 'Joining…' : 'Join the waitlist'}</button>
</form>)}
{onSaved && (<>
<div style={{ display: 'flex', justifyContent: 'flex-end' }}><button type="button" aria-label="Close" onClick={closeBook} style={{ width: '36px', height: '36px', border: '0', borderRadius: '50%', boxShadow: 'inset 0 0 0 1px #E3E6EC', background: '#FFFFFF', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="12" viewBox="0 0 12 12"><path d="M1 1l10 10M11 1L1 11" stroke="#4A5160" strokeWidth="1.4"></path></svg></button></div>
<div style={{ textAlign: 'center', padding: '8px 8px 12px' }}>
<span style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#E9EEFA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="26" height="20" viewBox="0 0 26 20"><path d="M2 10l7 7L24 2" fill="none" stroke="#1F3D94" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"></path></svg></span>
<p style={{ margin: '20px 0 0', fontSize: '12px', fontWeight: '600', letterSpacing: '0.02em', color: '#1F3D94' }}>YOU'RE ON THE LIST</p>
<h2 className="dialog-h" style={{ margin: '8px 0 0', fontSize: '32px', fontWeight: '500', letterSpacing: '-0.045em', color: '#14181F' }}>You're in. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '36px', color: '#1F3D94' }}>We'll be in touch.</span></h2>
<p style={{ margin: '12px auto 0', maxWidth: '380px', fontSize: '15px', lineHeight: '23px', color: '#4A5160' }}>Check {form.email || 'your inbox'} for a confirmation. When seats open for payment, you'll be the first to hear.</p>
<button type="button" onClick={closeBook} className="btn btn-g" style={{ marginTop: '24px', height: '44px', padding: '0 22px', border: '0', borderRadius: '999px', cursor: 'pointer', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC', color: '#14181F', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', fontWeight: '500' }}>Back to the page</button>
</div>
</>)}
</div>
</div>
</>)}
</div>

    </div>
    </>
  );
}
