"use client";

import { Fragment, useEffect, useState } from "react";

const PERSONAS = [
  { name: "Designers", now: "You know how to make things look good in Figma. Now you want to go beyond handing off screens and build working products yourself.", leave: "A working product and a workflow that takes your design skills into code." },
  { name: "Founders", now: "You have a business idea or an existing operation that needs better systems. You want to build useful tools without depending on endless handoffs.", leave: "A working version of your idea and a clearer way to build your business systems." },
  { name: "Solo builders", now: "You have ideas you want to bring to life. You want to build independently without every project looking like another AI generated template.", leave: "A live project, a repeatable process, and better judgement about what you build." },
];
const NUMS = ["I", "II", "III"];

const STEPS: [string, string, string, string][] = [
  ["I", "The autopsy", "WEEK 1", "Take apart a real tool Olu built and see why the small details matter."],
  ["II", "The brief", "WEEK 1", "Turn a rough idea into a brief AI can actually follow."],
  ["III", "First build", "WEEK 1", "Claude, Figma and Claude Code working together. Leave with something running."],
  ["IV", "Build time", "WEEK 2", "Build your own project, with Olu, Kenny and the cohort on hand."],
  ["V", "Taste roast", "WEEK 2", "Your build on screen. Honest, kind, specific feedback."],
  ["VI", "Systems", "WEEK 3", "Tokens, components and rules so every build stays consistent."],
  ["VII", "Ship it", "WEEK 3", "Deploy to a real link and demo it to the cohort."],
];

const FAQS = [
  { q: "Do I need to know how to code?", a: "No. You'll learn to build with AI tools, even if code isn't where you start." },
  { q: "Which tools do I need to pay for?", a: "You need at least Claude Pro ($20 a month), which includes Claude Code. Figma, GitHub, Vercel and Convex all have free plans that cover the course." },
  { q: "What if I miss a live session?", a: "Every session is recorded, so you can catch up." },
  { q: "How do I pay?", a: "Fill in your details, then pay by card, transfer or USSD through Paystack. Your receipt and welcome pack arrive by email." },
  { q: "I'm not a designer. Will I keep up?", a: "Yes. It's built for founders and solo builders too. Just come ready to build." },
  { q: "What is the refund policy?", a: "Full refund if you don't join. No refunds once class starts." },
  { q: "Who is PekinsonX?", a: "Our partner on Idea to Real. [PLACEHOLDER]." },
];

const DESIGN_WIDTH = 1440;

export default function Landing() {
  const [persona, setPersona] = useState(0);
  const [open, setOpen] = useState(0);
  const [book, setBook] = useState(0);
  const [as, setAs] = useState<number[]>([]);
  const [zoom, setZoom] = useState(1);

  // The design is a 1440px artboard; scale it down on narrower screens.
  useEffect(() => {
    const fit = () => setZoom(Math.min(1, window.innerWidth / DESIGN_WIDTH));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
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
      pos: "0" + (i + 1),
      top: 104 + i * 16 + "px",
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
  const openBook = () => setBook(1);
  const closeBook = () => setBook(0);
  const confirm = () => setBook(2);

  return (
    <div style={{ zoom, width: DESIGN_WIDTH, margin: "0 auto" }}>

<div style={{ position: 'relative', width: '1440px', height: '9393px', overflow: 'clip', background: '#FFFFFF', color: '#14181F', fontFamily: '\'DM Sans\', sans-serif' }}>
<img src="/assets/f2e534d91da7a147372865a3c06994fa.jpg" alt="" aria-hidden="true" style={{ position: 'absolute', left: '0', top: '90px', width: '1440px', height: '811px', display: 'block', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 34%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 34%)' }} />
<img src="/assets/7d55bd8d7e6798fbb6887d82756cab34.png" alt="An open laptop floating between them" style={{ position: 'absolute', left: '558px', top: '490px', width: '330px', height: '225px', transform: 'rotate(-12deg)', filter: 'drop-shadow(0 18px 24px rgba(31,61,148,0.16))' }} />
<img src="/assets/565bbe4bfff43b3f227022fed1156cf9.png" alt="A painted figure in white robes and a blue sash, reaching down toward the laptop" style={{ position: 'absolute', left: '856px', top: '232px', width: '622px', height: '471px', transform: 'rotate(-13.6deg)' }} />
<img src="/assets/437098995d9ca65a6e9ae83ad8e9446b.png" alt="A painted figure in white and pale blue silk, reaching up toward the laptop" style={{ position: 'absolute', left: '-98px', top: '409px', width: '709px', height: '559px', transform: 'rotate(-11.3deg)' }} />
<img src="/assets/8fa6a38604f1ed7ff663b5b85d30eef7.png" alt="" aria-hidden="true" style={{ position: 'absolute', left: '1050px', top: '430px', width: '520px', height: '450px', pointerEvents: 'none' }} />
<img src="/assets/8fa6a38604f1ed7ff663b5b85d30eef7.png" alt="" aria-hidden="true" style={{ position: 'absolute', left: '-60px', top: '720px', width: '380px', height: '329px', transform: 'scaleX(-1)', pointerEvents: 'none' }} />
<img src="/assets/5cb9a4d35d1bf95522bb8fa34fdd0e4f.png" alt="" aria-hidden="true" style={{ position: 'absolute', left: '-80px', top: '800px', width: '1600px', height: '496px', pointerEvents: 'none' }} />
<header style={{ position: 'absolute', left: '0', right: '0', top: '0', height: '80px', boxSizing: 'border-box', padding: '0 64px', display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
<a href="#" style={{ fontSize: '18px', fontWeight: '600', letterSpacing: '-0.035em' }}>Idea to <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '22px', letterSpacing: '0', color: '#1F3D94' }}>Real</span></a>
<nav style={{ display: 'flex', gap: '32px', fontSize: '14px', letterSpacing: '-0.01em', color: '#4A5160' }}>
<a className="navl" href="#course">The course</a><a className="navl" href="#curriculum">Curriculum</a><a className="navl" href="#instructor">Instructors</a><a className="navl" href="#faq">FAQ</a>
</nav>
<div style={{ display: 'flex', justifyContent: 'flex-end' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#E9EEFA', color: '#1F3D94', fontSize: '14px', fontWeight: '500', letterSpacing: '-0.01em' }}>Book your seat</button>
</div>
</header>
<section style={{ position: 'absolute', left: '0', right: '0', top: '136px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
<span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: '30px', padding: '0 12px 0 6px', borderRadius: '999px', background: '#F2F5FC', fontSize: '13px', letterSpacing: '-0.01em', color: '#4A5160' }}><span style={{ display: 'inline-flex', alignItems: 'center', height: '20px', padding: '0 8px', borderRadius: '999px', background: '#FFFFFF', color: '#1F3D94', fontWeight: '600', fontSize: '12px' }}>Cohort 01</span>Three weeks · Live online</span>
<h1 style={{ margin: '22px 0 0', fontSize: '68px', fontWeight: '500', lineHeight: '0.98', letterSpacing: '-0.05em' }}>Build with AI<br  /><span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '80px', letterSpacing: '-0.02em', color: '#1F3D94' }}>without the slop.</span></h1>
<p style={{ margin: '20px 0 0', width: '548px', fontSize: '18px', lineHeight: '27px', letterSpacing: '-0.015em', color: '#4A5160' }}>Take one idea from a rough brief to a live link in three weeks.<br  />Live online with Claude, Figma and Claude Code. 30 seats only.</p>
<div style={{ marginTop: '30px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#E3EAFA', boxShadow: 'inset 0 0 0 1px rgba(31,61,148,0.18)', color: '#1F3D94', fontSize: '15px', fontWeight: '600', letterSpacing: '-0.015em' }}>Book your seat<span aria-hidden="true" style={{ width: '30px', height: '30px', marginLeft: '12px', marginRight: '-14px', borderRadius: '50%', background: '#1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="10" viewBox="0 0 12 10"><path d="M0 5h10M6 1l4 4-4 4" fill="none" stroke="#fff" strokeWidth="1.5"></path></svg></span></button>
<a className="btn btn-g" href="#curriculum" style={{ display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #E3E6EC', color: '#14181F', fontSize: '15px', fontWeight: '500', letterSpacing: '-0.015em' }}>View curriculum</a>
</div>
</section>
<div style={{ position: 'absolute', left: '0', top: '790px', width: '1440px' }}>
<section id="course" aria-label="Tools and partner" style={{ padding: '70px 120px 40px', background: 'linear-gradient(180deg, rgba(255,255,255,0) 0px, #FFFFFF 64px)' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '14px' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>What you'll build with</p>
<p style={{ margin: '0', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#4A5160' }}>In partnership with <img src="/assets/f144d099162949bb1b920b7209afde40.png" alt="PekinsonX logo" style={{ width: '22px', height: '22px', display: 'block', flex: 'none' }} /><strong style={{ fontWeight: '600', color: '#14181F' }}>PekinsonX</strong></p>
</div>
<div className="tools" style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', borderTop: '1px solid #E6E8EE', borderBottom: '1px solid #E6E8EE' }}>
<div className="tool" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '72px', fontSize: '16px', fontWeight: '500', letterSpacing: '-0.02em', color: '#4A5160' }}><svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="Claude logo"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z" fill="#D97757"></path></svg>Claude</div>
<div className="tool" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '72px', borderLeft: '1px solid #E6E8EE', fontSize: '16px', fontWeight: '500', letterSpacing: '-0.02em', color: '#4A5160' }}><svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="Figma logo"><path d="M4 20a4 4 0 014-4h4v4a4 4 0 01-8 0z" fill="#24CB71"></path><path d="M12 0v8h4a4 4 0 000-8h-4z" fill="#FF7237"></path><path d="M15.967 16a4 4 0 100-8 4 4 0 000 8z" fill="#00B6FF"></path><path d="M4 4a4 4 0 004 4h4V0H8a4 4 0 00-4 4z" fill="#FF3737"></path><path d="M4 12a4 4 0 004 4h4V8H8a4 4 0 00-4 4z" fill="#874FFF"></path></svg>Figma</div>
<div className="tool" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '72px', borderLeft: '1px solid #E6E8EE', fontSize: '16px', fontWeight: '500', letterSpacing: '-0.02em', color: '#4A5160' }}><svg width="24" height="24" viewBox="0 0 24 24" role="img" aria-label="Claude Code logo"><path clipRule="evenodd" fillRule="evenodd" d="M20.998 10.949H24v3.102h-3v3.028h-1.487V20H18v-2.921h-1.487V20H15v-2.921H9V20H7.488v-2.921H6V20H4.487v-2.921H3V14.05H0V10.95h3V5h17.998v5.949zM6 10.949h1.488V8.102H6v2.847zm10.51 0H18V8.102h-1.49v2.847z" fill="#D97757"></path></svg>Claude Code</div>
<div className="tool" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '72px', borderLeft: '1px solid #E6E8EE', fontSize: '16px', fontWeight: '500', letterSpacing: '-0.02em', color: '#4A5160' }}><svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="GitHub logo"><path fill="#181717" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path></svg>GitHub</div>
<div className="tool" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '72px', borderLeft: '1px solid #E6E8EE', fontSize: '16px', fontWeight: '500', letterSpacing: '-0.02em', color: '#4A5160' }}><svg width="20" height="20" viewBox="0 0 24 24" role="img" aria-label="Vercel logo"><path d="m12 1.608 12 20.784H0Z" fill="#000"></path></svg>Vercel</div>
<div className="tool" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', height: '72px', borderLeft: '1px solid #E6E8EE', fontSize: '16px', fontWeight: '500', letterSpacing: '-0.02em', color: '#4A5160' }}><svg width="22" height="22" viewBox="0 0 24 24" role="img" aria-label="Convex logo"><path fill="#EE342F" d="M15.09 18.916c3.488-.387 6.776-2.246 8.586-5.348-.857 7.673-9.247 12.522-16.095 9.545a3.47 3.47 0 0 1-1.547-1.314c-1.539-2.417-2.044-5.492-1.318-8.282 2.077 3.584 6.3 5.78 10.374 5.399m-10.501-7.65c-1.414 3.266-1.475 7.092.258 10.24-6.1-4.59-6.033-14.41-.074-18.953a3.44 3.44 0 0 1 1.893-.707c2.825-.15 5.695.942 7.708 2.977-4.09.04-8.073 2.66-9.785 6.442m11.757-5.437C14.283 2.951 11.053.992 7.515.933c6.84-3.105 15.253 1.929 16.17 9.37a3.6 3.6 0 0 1-.334 2.02c-1.278 2.594-3.647 4.607-6.416 5.352 2.029-3.763 1.778-8.36-.589-11.847"></path></svg>Convex</div>
</div>
</section>
<section aria-label="The slop problem" style={{ padding: '112px 120px 120px', background: '#FFFFFF', textAlign: 'center' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>The problem</p>
<h2 style={{ margin: '16px 0 0', fontSize: '64px', fontWeight: '500', lineHeight: '0.98', letterSpacing: '-0.05em' }}>AI made building easy.<br  /><span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '76px', letterSpacing: '-0.02em', color: '#1F3D94' }}>Taste is still the hard part.</span></h2>
<div aria-label="What slop looks like" style={{ marginTop: '40px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
<span className="slop" style={{ display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#F4F5F8', color: '#8A92A3', fontSize: '15px', textDecoration: 'line-through', textDecorationColor: '#1F3D94' }}>Purple gradients</span>
<span className="slop" style={{ display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#F4F5F8', color: '#8A92A3', fontSize: '15px', textDecoration: 'line-through', textDecorationColor: '#1F3D94' }}>Same layouts</span>
<span className="slop" style={{ display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#F4F5F8', color: '#8A92A3', fontSize: '15px', textDecoration: 'line-through', textDecorationColor: '#1F3D94' }}>Template buttons</span>
<span className="slop" style={{ display: 'inline-flex', alignItems: 'center', height: '40px', padding: '0 18px', borderRadius: '999px', background: '#F4F5F8', color: '#8A92A3', fontSize: '15px', textDecoration: 'line-through', textDecorationColor: '#1F3D94' }}>Nothing considered</span>
</div>
<p style={{ margin: '32px auto 0', maxWidth: '560px', fontSize: '18px', lineHeight: '28px', letterSpacing: '-0.015em', color: '#4A5160' }}>Anyone can prompt an app now. <span style={{ color: '#14181F', fontWeight: '500' }}>Knowing what good looks like is what sets yours apart.</span></p>
</section>
<section aria-label="Who it's for" style={{ padding: '112px 120px', background: '#F6F8FC' }}>
<p style={{ margin: '0', textAlign: 'center', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>Who it's for</p>
<h2 style={{ margin: '14px 0 0', textAlign: 'center', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>You have an idea. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Let's give it shape.</span></h2>
<div style={{ marginTop: '64px', display: 'grid', gridTemplateColumns: '520px minmax(0, 1fr)', gap: '64px', alignItems: 'start' }}>
<div role="tablist" aria-label="Choose who you are" style={{ display: 'flex', flexDirection: 'column', borderTop: '1px solid #DDE2EC' }}>
{personas.map((p, i) => (<Fragment key={i}>
<button role="tab" aria-selected={p.selected} onClick={p.pick} style={{ display: 'flex', alignItems: 'baseline', gap: '18px', padding: '22px 0', border: '0', borderBottom: '1px solid #DDE2EC', background: 'transparent', cursor: 'pointer', textAlign: 'left', fontFamily: '\'DM Sans\', sans-serif' }}>
<span style={{ width: '34px', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '22px', color: `${p.numColor}` }}>{p.num}</span>
<span style={{ fontSize: '44px', fontWeight: '500', letterSpacing: '-0.045em', lineHeight: '1', color: `${p.nameColor}` }}>{p.name}</span>
</button>
</Fragment>))}
</div>
<div role="tabpanel" style={{ padding: '36px 40px 40px', background: '#FFFFFF', border: '1px solid #E3E8F2', borderRadius: '6px' }}>
<p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '26px', color: '#1F3D94' }}>{current.name}</p>
<p style={{ margin: '16px 0 0', fontSize: '19px', lineHeight: '29px', letterSpacing: '-0.015em', color: '#14181F' }}>{current.now}</p>
<div style={{ marginTop: '28px', paddingTop: '22px', borderTop: '1px solid #E6E8EE' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', color: '#1F3D94' }}>You leave with</p>
<p style={{ margin: '8px 0 0', fontSize: '17px', lineHeight: '26px', letterSpacing: '-0.012em', color: '#4A5160' }}>{current.leave}</p>
</div>
</div>
</div>
</section>
<section id="curriculum" aria-label="Curriculum" style={{ padding: '112px 120px 120px', background: '#FFFFFF' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
<div>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>Curriculum</p>
<h2 style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Three weeks. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Seven steps.</span></h2>
</div>
<p style={{ margin: '0 0 8px', fontSize: '14px', color: '#8A92A3' }}>Scroll to deal the deck</p>
</div>
<div className="deck" style={{ marginTop: '56px' }}>
{steps.map((s, i) => (<Fragment key={i}>
<article className="card" style={{ position: 'sticky', top: `${s.top}`, marginBottom: '28px', height: '340px', boxSizing: 'border-box', display: 'grid', gridTemplateColumns: '340px minmax(0, 1fr)', borderRadius: '16px', overflow: 'hidden', background: `${s.bg}`, border: `1px solid ${s.border}`, boxShadow: '0 -10px 40px rgba(20,24,31,0.06), 0 1px 2px rgba(20,24,31,0.04)' }}>
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${s.panel}` }}>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '180px', lineHeight: '1', color: `${s.numColor}` }}>{s.num}</span>
</div>
<div style={{ padding: '44px 56px', display: 'flex', flexDirection: 'column' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
<span style={{ display: 'inline-flex', alignItems: 'center', height: '28px', padding: '0 12px', borderRadius: '999px', background: `${s.chipBg}`, color: `${s.chipFg}`, fontSize: '12px', fontWeight: '600', letterSpacing: '0.02em' }}>{s.week}</span>
<span style={{ fontSize: '13px', color: `${s.muted}`, fontVariantNumeric: 'tabular-nums' }}>{s.pos} / 07</span>
</div>
<h3 style={{ margin: 'auto 0 0', fontSize: '52px', fontWeight: '500', letterSpacing: '-0.045em', lineHeight: '1', color: `${s.fg}` }}>{s.title}</h3>
<p style={{ margin: '14px 0 0', maxWidth: '560px', fontSize: '19px', lineHeight: '28px', letterSpacing: '-0.015em', color: `${s.muted}` }}>{s.text}</p>
</div>
</article>
</Fragment>))}
</div>
<div style={{ marginTop: '28px', display: 'flex', justifyContent: 'center' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#E3EAFA', boxShadow: 'inset 0 0 0 1px rgba(31,61,148,0.18)', color: '#1F3D94', fontSize: '15px', fontWeight: '600', letterSpacing: '-0.015em' }}>Book your seat<span aria-hidden="true" style={{ width: '30px', height: '30px', marginLeft: '12px', marginRight: '-14px', borderRadius: '50%', background: '#1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="10" viewBox="0 0 12 10"><path d="M0 5h10M6 1l4 4-4 4" fill="none" stroke="#fff" strokeWidth="1.5"></path></svg></span></button>
</div>
</section>
<section id="leave" aria-label="What you leave with" className="hs" style={{ position: 'relative', height: '853px', background: '#F6F8FC', viewTimelineName: '--hs', viewTimelineAxis: 'block' }}>
<div className="hs-pin" style={{ position: 'relative', height: '853px', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
<div style={{ padding: '0 120px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
<div>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>What you leave with</p>
<h2 style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Not just lessons. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Something to show.</span></h2>
</div>
<p style={{ margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#8A92A3' }}>Keep scrolling <svg width="18" height="10" viewBox="0 0 18 10"><path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="#8A92A3" strokeWidth="1.3"></path></svg></p>
</div>
<div className="hs-track" style={{ marginTop: '48px', display: 'flex', gap: '24px', padding: '0 120px', width: 'max-content' }}>
<article className="out" style={{ flex: 'none', width: '400px', height: '460px', boxSizing: 'border-box', padding: '32px', borderRadius: '16px', display: 'flex', flexDirection: 'column', background: '#FFFFFF', border: '1px solid #E3E8F2', transition: 'transform 0.25s' }}>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '64px', lineHeight: '0.9', color: '#1F3D94' }}>01</span>
<div style={{ marginTop: 'auto' }}><div style={{ height: '120px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #E3E8F2', overflow: 'hidden' }}><div style={{ display: 'flex', alignItems: 'center', gap: '6px', height: '30px', padding: '0 12px', borderBottom: '1px solid #EEF1F6' }}><span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#DDE2EC' }}></span><span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#DDE2EC' }}></span><span style={{ marginLeft: '8px', flex: '1', height: '18px', borderRadius: '999px', background: '#F2F5FC', fontSize: '11px', lineHeight: '18px', paddingLeft: '10px', color: '#1F3D94' }}>yourproject.vercel.app</span></div><div style={{ padding: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}><span style={{ height: '54px', borderRadius: '6px', background: '#E9EEFA' }}></span><span style={{ height: '54px', borderRadius: '6px', background: '#F2F5FC' }}></span><span style={{ height: '54px', borderRadius: '6px', background: '#F2F5FC' }}></span></div></div></div>
<h3 style={{ margin: '26px 0 0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>A live project</h3>
<p style={{ margin: '6px 0 0', fontSize: '16px', color: '#6B7280' }}>On a real, shareable link.</p>
</article>
<article className="out" style={{ flex: 'none', width: '400px', height: '460px', boxSizing: 'border-box', padding: '32px', borderRadius: '16px', display: 'flex', flexDirection: 'column', background: '#FFFFFF', border: '1px solid #E3E8F2', transition: 'transform 0.25s' }}>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '64px', lineHeight: '0.9', color: '#1F3D94' }}>02</span>
<div style={{ marginTop: 'auto' }}><div style={{ height: '120px', boxSizing: 'border-box', padding: '16px 18px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #E3E8F2' }}><span style={{ display: 'block', fontSize: '11px', fontWeight: '600', color: '#1F3D94' }}>BRIEF.md</span><span style={{ display: 'block', marginTop: '12px', height: '7px', width: '80%', borderRadius: '4px', background: '#DDE2EC' }}></span><span style={{ display: 'block', marginTop: '8px', height: '7px', width: '92%', borderRadius: '4px', background: '#EEF1F6' }}></span><span style={{ display: 'block', marginTop: '8px', height: '7px', width: '64%', borderRadius: '4px', background: '#EEF1F6' }}></span><span style={{ display: 'block', marginTop: '8px', height: '7px', width: '74%', borderRadius: '4px', background: '#EEF1F6' }}></span></div></div>
<h3 style={{ margin: '26px 0 0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>A reusable brief</h3>
<p style={{ margin: '6px 0 0', fontSize: '16px', color: '#6B7280' }}>For every idea after this one.</p>
</article>
<article className="out" style={{ flex: 'none', width: '400px', height: '460px', boxSizing: 'border-box', padding: '32px', borderRadius: '16px', display: 'flex', flexDirection: 'column', background: '#FFFFFF', border: '1px solid #E3E8F2', transition: 'transform 0.25s' }}>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '64px', lineHeight: '0.9', color: '#1F3D94' }}>03</span>
<div style={{ marginTop: 'auto' }}><div style={{ height: '120px', boxSizing: 'border-box', padding: '18px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #E3E8F2', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}><div style={{ display: 'flex', gap: '8px' }}><span style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#1F3D94' }}></span><span style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#E9EEFA' }}></span><span style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#14181F' }}></span><span style={{ width: '30px', height: '30px', borderRadius: '8px', background: '#F6F8FC', boxShadow: 'inset 0 0 0 1px #E3E8F2' }}></span></div><div style={{ display: 'flex', gap: '8px' }}><span style={{ height: '30px', padding: '0 14px', borderRadius: '999px', background: '#E9EEFA', color: '#1F3D94', fontSize: '12px', fontWeight: '600', display: 'inline-flex', alignItems: 'center' }}>Primary</span><span style={{ height: '30px', padding: '0 14px', borderRadius: '999px', boxShadow: 'inset 0 0 0 1px #DDE2EC', fontSize: '12px', display: 'inline-flex', alignItems: 'center', color: '#4A5160' }}>Secondary</span></div></div></div>
<h3 style={{ margin: '26px 0 0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>Your design system</h3>
<p style={{ margin: '6px 0 0', fontSize: '16px', color: '#6B7280' }}>Tokens and components that are yours.</p>
</article>
<article className="out" style={{ flex: 'none', width: '400px', height: '460px', boxSizing: 'border-box', padding: '32px', borderRadius: '16px', display: 'flex', flexDirection: 'column', background: '#FFFFFF', border: '1px solid #E3E8F2', transition: 'transform 0.25s' }}>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '64px', lineHeight: '0.9', color: '#1F3D94' }}>04</span>
<div style={{ marginTop: 'auto' }}><div style={{ height: '120px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #E3E8F2', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', fontSize: '13px', fontWeight: '500', color: '#14181F' }}><span style={{ padding: '8px 12px', borderRadius: '999px', background: '#F2F5FC' }}>Brief</span><svg width="18" height="10" viewBox="0 0 18 10"><path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="#1F3D94" strokeWidth="1.3"></path></svg><span style={{ padding: '8px 12px', borderRadius: '999px', background: '#F2F5FC' }}>Build</span><svg width="18" height="10" viewBox="0 0 18 10"><path d="M0 5h16M12 1l4 4-4 4" fill="none" stroke="#1F3D94" strokeWidth="1.3"></path></svg><span style={{ padding: '8px 12px', borderRadius: '999px', background: '#1F3D94', color: '#FFFFFF' }}>Review</span></div></div>
<h3 style={{ margin: '26px 0 0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>A repeatable workflow</h3>
<p style={{ margin: '6px 0 0', fontSize: '16px', color: '#6B7280' }}>Brief, build, review. Again and again.</p>
</article>
<article className="out" style={{ flex: 'none', width: '400px', height: '460px', boxSizing: 'border-box', padding: '32px', borderRadius: '16px', display: 'flex', flexDirection: 'column', background: '#FFFFFF', border: '1px solid #E3E8F2', transition: 'transform 0.25s' }}>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '64px', lineHeight: '0.9', color: '#1F3D94' }}>05</span>
<div style={{ marginTop: 'auto' }}><div style={{ height: '120px', borderRadius: '10px', background: '#14181F', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}><span style={{ width: '46px', height: '46px', borderRadius: '50%', background: 'rgba(255,255,255,0.14)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="14" height="16" viewBox="0 0 14 16"><path d="M1 1l12 7-12 7z" fill="#fff"></path></svg></span><span style={{ position: 'absolute', left: '14px', right: '14px', bottom: '12px', height: '3px', borderRadius: '2px', background: 'rgba(255,255,255,0.18)' }}><span style={{ display: 'block', width: '38%', height: '3px', borderRadius: '2px', background: '#8FA6E0' }}></span></span></div></div>
<h3 style={{ margin: '26px 0 0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>Every session</h3>
<p style={{ margin: '6px 0 0', fontSize: '16px', color: '#6B7280' }}>Recorded, so you can rewatch any time.</p>
</article>
<article className="out" style={{ flex: 'none', width: '400px', height: '460px', boxSizing: 'border-box', padding: '32px', borderRadius: '16px', display: 'flex', flexDirection: 'column', background: '#1F3D94', border: '1px solid #1F3D94', transition: 'transform 0.25s' }}>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '64px', lineHeight: '0.9', color: '#FFFFFF' }}>06</span>
<div style={{ marginTop: 'auto' }}><div style={{ height: '120px', borderRadius: '10px', background: 'rgba(255,255,255,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ display: 'flex' }}><span style={{ width: '40px', height: '40px', borderRadius: '50%', marginLeft: '0px', background: '#E9EEFA', boxShadow: '0 0 0 3px #1F3D94' }}></span><span style={{ width: '40px', height: '40px', borderRadius: '50%', marginLeft: '-10px', background: '#C9D5F2', boxShadow: '0 0 0 3px #1F3D94' }}></span><span style={{ width: '40px', height: '40px', borderRadius: '50%', marginLeft: '-10px', background: '#A9BBE6', boxShadow: '0 0 0 3px #1F3D94' }}></span><span style={{ width: '40px', height: '40px', borderRadius: '50%', marginLeft: '-10px', background: '#8FA6E0', boxShadow: '0 0 0 3px #1F3D94' }}></span><span style={{ width: '40px', height: '40px', borderRadius: '50%', marginLeft: '-10px', background: '#DCE4F8', boxShadow: '0 0 0 3px #1F3D94' }}></span><span style={{ width: '40px', height: '40px', borderRadius: '50%', marginLeft: '-10px', background: '#FFFFFF', boxShadow: '0 0 0 3px #1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '600', color: '#1F3D94' }}>+25</span></div></div></div>
<h3 style={{ margin: '26px 0 0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#FFFFFF' }}>A builder community</h3>
<p style={{ margin: '6px 0 0', fontSize: '16px', color: '#C9D5F2' }}>Closed, 30 people, and it keeps going.</p>
</article>
</div>
</div>
</section>
<section id="instructor" aria-label="Instructors" style={{ padding: '112px 120px', background: '#FFFFFF' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>Your instructors</p>
<h2 style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Two builders. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>One room.</span></h2>
<div style={{ marginTop: '48px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '24px' }}>
<article className="inst" style={{ transition: 'transform 0.25s' }}>
<div style={{ height: '460px', borderRadius: '8px', background: 'url("/assets/c3735da2b90c9fbfe34bf421c9351434.webp") -294px -227px / 1095px auto no-repeat, #E2DCAE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: '#6B7280' }}><br  /></div>
<div style={{ marginTop: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
<h3 style={{ margin: '0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>Oluwanifemi Osunsanya</h3>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '20px', color: '#1F3D94' }}>Senior product designer</span>
</div>
<p style={{ margin: '8px 0 0', maxWidth: '480px', fontSize: '16px', lineHeight: '25px', color: '#4A5160' }}>Designs and ships fintech and internal tools. Built MomentOS on his own, end to end.</p>
</article>
<article className="inst" style={{ transition: 'transform 0.25s' }}>
<div style={{ height: '460px', borderRadius: '8px', background: 'url("/assets/59b95ed1deb87fa08f6d129c54cb4f7b.jpg") center -24px / auto 566px no-repeat, #1A2133', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: '#6B7280' }}><br  /></div>
<div style={{ marginTop: '22px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
<h3 style={{ margin: '0', fontSize: '30px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>Kehinde Okunola</h3>
<span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '20px', color: '#1F3D94' }}>Lead product designer</span>
</div>
<p style={{ margin: '8px 0 0', maxWidth: '480px', fontSize: '16px', lineHeight: '25px', color: '#4A5160', width: '653px' }}>Product Designer and Design Lead who has led design at 15+ organisations across Nigeria, the UK, the USA and Australia, in fintech, digital banking, cross-border payments, health tech, marketplaces and SaaS.</p>
</article>
</div>
</section>
<section id="pricing" aria-label="Price and details" style={{ position: 'relative', overflow: 'hidden', padding: '112px 120px 120px' }}>
<img src="/assets/f2e534d91da7a147372865a3c06994fa.jpg" alt="" aria-hidden="true" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 30%, #000 72%, transparent 100%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 30%, #000 72%, transparent 100%)' }} />
<div style={{ position: 'relative', margin: '0 auto', width: '720px', padding: '48px 56px 44px', background: 'rgba(255,255,255,0.95)', border: '1px solid #E3E8F2', borderRadius: '8px', boxShadow: '0 30px 80px rgba(31,61,148,0.10)', textAlign: 'center' }}>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>Cohort 01</p>
<h2 style={{ margin: '14px 0 0', fontSize: '44px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>A small cohort. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '52px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Real attention.</span></h2>
<div style={{ marginTop: '32px', display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', borderTop: '1px solid #E6E8EE', borderBottom: '1px solid #E6E8EE' }}>
<div style={{ padding: '18px 8px' }}><p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '30px', color: '#14181F' }}>3</p><p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>weeks</p></div>
<div style={{ padding: '18px 8px', borderLeft: '1px solid #E6E8EE' }}><p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '30px', color: '#14181F' }}>100%</p><p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>live online</p></div>
<div style={{ padding: '18px 8px', borderLeft: '1px solid #E6E8EE' }}><p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '30px', color: '#14181F' }}>30</p><p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>seats only</p></div>
<div style={{ padding: '18px 8px', borderLeft: '1px solid #E6E8EE' }}><p style={{ margin: '0', fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontSize: '30px', color: '#14181F' }}>All</p><p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>sessions recorded</p></div>
</div>
<div style={{ marginTop: '28px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '12px' }}>
<div style={{ padding: '22px 20px', borderRadius: '8px', background: '#F2F5FC', boxShadow: 'inset 0 0 0 1px #B9C6E6', textAlign: 'left' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ fontSize: '13px', fontWeight: '600', color: '#1F3D94' }}>Early bird</span><span style={{ height: '22px', padding: '0 9px', display: 'inline-flex', alignItems: 'center', borderRadius: '999px', background: '#1F3D94', color: '#FFFFFF', fontSize: '11px', fontWeight: '600' }}>Save ₦50,000</span></div>
<p style={{ margin: '10px 0 0', fontSize: '40px', fontWeight: '500', letterSpacing: '-0.045em', color: '#14181F' }}>₦100,000</p>
<p style={{ margin: '2px 0 0', fontSize: '13px', color: '#4A5160' }}>Until [EARLY BIRD DEADLINE]</p>
</div>
<div style={{ padding: '22px 20px', borderRadius: '8px', boxShadow: 'inset 0 0 0 1px #E6E8EE', textAlign: 'left' }}>
<span style={{ fontSize: '13px', fontWeight: '600', color: '#8A92A3' }}>Cohort price</span>
<p style={{ margin: '10px 0 0', fontSize: '40px', fontWeight: '500', letterSpacing: '-0.045em', color: '#8A92A3' }}>₦150,000</p>
<p style={{ margin: '2px 0 0', fontSize: '13px', color: '#8A92A3' }}>After early bird</p>
</div>
</div>
<div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '52px', padding: '0 30px', borderRadius: '999px', background: '#E3EAFA', boxShadow: 'inset 0 0 0 1px rgba(31,61,148,0.18)', color: '#1F3D94', fontSize: '16px', fontWeight: '600', letterSpacing: '-0.015em' }}>Book early bird seat<span aria-hidden="true" style={{ width: '30px', height: '30px', marginLeft: '12px', marginRight: '-14px', borderRadius: '50%', background: '#1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="10" viewBox="0 0 12 10"><path d="M0 5h10M6 1l4 4-4 4" fill="none" stroke="#fff" strokeWidth="1.5"></path></svg></span></button>
</div>
<p style={{ margin: '20px 0 0', fontSize: '13px', lineHeight: '20px', color: '#6B7280' }}>Full refund if you don't join. No refunds once class starts.</p>
</div>
</section>
<section id="faq" aria-label="FAQ" style={{ padding: '112px 120px', background: '#FFFFFF', display: 'grid', gridTemplateColumns: '420px minmax(0, 1fr)', gap: '80px', alignItems: 'start' }}>
<div>
<p style={{ margin: '0', fontSize: '13px', fontWeight: '600', letterSpacing: '-0.01em', color: '#1F3D94' }}>FAQ</p>
<h2 style={{ margin: '14px 0 0', fontSize: '52px', fontWeight: '500', lineHeight: '1.0', letterSpacing: '-0.045em' }}>Good questions.<br  /><span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '60px', letterSpacing: '-0.015em', color: '#1F3D94' }}>Short answers.</span></h2>
</div>
<div style={{ borderTop: '1px solid #E6E8EE' }}>
{faqs.map((f, i) => (<Fragment key={i}>
<div style={{ borderBottom: '1px solid #E6E8EE' }}>
<button className="faqb" aria-expanded={f.open} onClick={f.toggle} style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '24px', padding: '22px 0', border: '0', background: 'transparent', cursor: 'pointer', textAlign: 'left', fontFamily: '\'DM Sans\', sans-serif', fontSize: '19px', fontWeight: '500', letterSpacing: '-0.025em', color: '#14181F' }}>
<span>{f.q}</span>
<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style={{ flex: 'none', transform: `rotate(${f.rot}deg)`, transition: 'transform 0.2s' }}><path d="M9 3v12M3 9h12" stroke="#1F3D94" strokeWidth="1.5" strokeLinecap="round"></path></svg>
</button>
{f.open && (<>
<p style={{ margin: '0', padding: '0 60px 24px 0', fontSize: '16px', lineHeight: '25px', letterSpacing: '-0.01em', color: '#4A5160' }}>{f.a}</p>
</>)}
</div>
</Fragment>))}
</div>
</section>
<section aria-label="Final call" style={{ position: 'relative', overflow: 'hidden', height: '560px', textAlign: 'center' }}>
<img src="/assets/f2e534d91da7a147372865a3c06994fa.jpg" alt="" aria-hidden="true" style={{ position: 'absolute', left: '0', top: '0', width: '1440px', height: '811px', WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 45%)', maskImage: 'linear-gradient(180deg, transparent 0%, #000 45%)' }} />
<img src="/assets/5cb9a4d35d1bf95522bb8fa34fdd0e4f.png" alt="" aria-hidden="true" style={{ position: 'absolute', left: '-80px', top: '370px', width: '1600px', height: '496px' }} />
<div style={{ position: 'relative', paddingTop: '120px' }}>
<h2 style={{ margin: '0', fontSize: '64px', fontWeight: '500', lineHeight: '0.98', letterSpacing: '-0.05em' }}>You have the idea.<br  /><span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '76px', letterSpacing: '-0.02em', color: '#1F3D94' }}>Now make it real.</span></h2>
<p style={{ margin: '20px auto 0', fontSize: '18px', lineHeight: '27px', letterSpacing: '-0.015em', color: '#4A5160' }}>30 seats. 3 weeks. One real project.</p>
<div style={{ marginTop: '28px', display: 'flex', justifyContent: 'center', gap: '10px' }}>
<button className="btn btn-p" onClick={openBook} style={{ border: '0', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#E3EAFA', boxShadow: 'inset 0 0 0 1px rgba(31,61,148,0.18)', color: '#1F3D94', fontSize: '15px', fontWeight: '600', letterSpacing: '-0.015em' }}>Book your seat<span aria-hidden="true" style={{ width: '30px', height: '30px', marginLeft: '12px', marginRight: '-14px', borderRadius: '50%', background: '#1F3D94', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="10" viewBox="0 0 12 10"><path d="M0 5h10M6 1l4 4-4 4" fill="none" stroke="#fff" strokeWidth="1.5"></path></svg></span></button>
<a className="btn btn-g" href="#curriculum" style={{ display: 'inline-flex', alignItems: 'center', height: '48px', padding: '0 24px', borderRadius: '999px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #E3E6EC', color: '#14181F', fontSize: '15px', fontWeight: '500', letterSpacing: '-0.015em' }}>View curriculum</a>
</div>
</div>
</section>
<footer style={{ padding: '48px 120px 44px', background: '#FFFFFF', borderTop: '1px solid #E6E8EE' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '40px' }}>
<div>
<p style={{ margin: '0', fontSize: '20px', fontWeight: '600', letterSpacing: '-0.035em' }}>Idea to <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '24px', letterSpacing: '0', color: '#1F3D94' }}>Real</span></p>
<p style={{ margin: '10px 0 0', fontSize: '14px', color: '#4A5160' }}>Build with AI, with taste.</p>
</div>
<nav aria-label="Footer" style={{ display: 'flex', gap: '28px', fontSize: '14px', color: '#4A5160' }}>
<a className="navl" href="#course">The course</a><a className="navl" href="#curriculum">Curriculum</a><a className="navl" href="#instructor">Instructors</a><a className="navl" href="#faq">FAQ</a>
</nav>
<div style={{ textAlign: 'right', fontSize: '14px', lineHeight: '22px', color: '#4A5160' }}>
<p style={{ margin: '0', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>In partnership with <img src="/assets/f144d099162949bb1b920b7209afde40.png" alt="PekinsonX logo" style={{ width: '20px', height: '20px', display: 'block', flex: 'none' }} /><span style={{ color: '#14181F', fontWeight: '500' }}>PekinsonX</span></p>
<p style={{ margin: '0' }}>[CONTACT EMAIL] · [SOCIAL LINKS]</p>
</div>
</div>
</footer>
</div>
{bookOpen && (<>
<div role="dialog" aria-modal="true" aria-label="Book your seat" style={{ position: 'absolute', inset: '0', zIndex: '50', background: 'rgba(20,24,31,0.42)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}>
<div style={{ position: 'sticky', top: '32px', margin: '32px auto 0', width: '640px', boxSizing: 'border-box', padding: '36px 40px 30px', borderRadius: '20px', background: '#FFFFFF', boxShadow: '0 40px 100px rgba(20,24,31,0.22), 0 2px 6px rgba(20,24,31,0.06)' }}>
{onForm && (<>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
<div><p style={{ margin: '0', fontSize: '12px', fontWeight: '600', letterSpacing: '0.02em', color: '#1F3D94' }}>STEP 1 OF 2 · YOUR DETAILS</p>
<h2 style={{ margin: '8px 0 0', fontSize: '32px', fontWeight: '500', letterSpacing: '-0.045em', lineHeight: '1.05', color: '#14181F' }}>Save your seat. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '36px', letterSpacing: '-0.01em', color: '#1F3D94' }}>Then pay.</span></h2></div>
<button aria-label="Close" onClick={closeBook} style={{ width: '36px', height: '36px', border: '0', borderRadius: '50%', boxShadow: 'inset 0 0 0 1px #E3E6EC', background: '#FFFFFF', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="12" viewBox="0 0 12 12"><path d="M1 1l10 10M11 1L1 11" stroke="#4A5160" strokeWidth="1.4"></path></svg></button>
</div>
<div style={{ marginTop: '26px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}><label style={{ display: 'block' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '6px' }}>First name</span><span className="inp" style={{ display: 'flex', alignItems: 'center', height: '46px', padding: '0 14px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC' }}><input type="text" placeholder="Adaeze" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', color: '#14181F' }} /></span></label><label style={{ display: 'block' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '6px' }}>Last name</span><span className="inp" style={{ display: 'flex', alignItems: 'center', height: '46px', padding: '0 14px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC' }}><input type="text" placeholder="Okafor" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', color: '#14181F' }} /></span></label><label style={{ display: 'block' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '6px' }}>Email</span><span className="inp" style={{ display: 'flex', alignItems: 'center', height: '46px', padding: '0 14px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC' }}><input type="email" placeholder="you@example.com" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', color: '#14181F' }} /></span></label><label style={{ display: 'block' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '6px' }}>WhatsApp number</span><span className="inp" style={{ display: 'flex', alignItems: 'center', height: '46px', padding: '0 14px', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC' }}><span style={{ paddingRight: '10px', marginRight: '10px', borderRight: '1px solid #E6E8EE', color: '#4A5160', fontSize: '15px' }}>+234</span><input type="tel" placeholder="803 000 1234" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'transparent', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', color: '#14181F' }} /></span></label></div>
<div style={{ marginTop: '24px' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '8px' }}>I'm joining as a <span style={{ fontWeight: '400', color: '#8A92A3' }}>(tick all that fit)</span></span>
<div role="group" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '10px' }}>{joinAs.map((j, i) => (<Fragment key={i}><button className="as" role="checkbox" aria-checked={j.on} onClick={j.pick} style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '50px', padding: '0 16px', border: '0', borderRadius: '10px', cursor: 'pointer', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', fontWeight: '500', textAlign: 'left', background: `${j.bg}`, color: `${j.fg}`, boxShadow: `${j.ring}` }}><span style={{ width: '18px', height: '18px', boxSizing: 'border-box', borderRadius: '5px', flex: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: `${j.boxBg}`, boxShadow: `${j.boxRing}` }}><svg width="11" height="9" viewBox="0 0 11 9" style={{ opacity: `${j.tick}` }}><path d="M1 4.5l3 3L10 1" fill="none" stroke="#fff" strokeWidth="1.6"></path></svg></span>{j.name}</button></Fragment>))}</div>
</div>
<div style={{ marginTop: '22px' }}><span style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#4A5160', marginBottom: '8px' }}>What do you want to build? <span style={{ fontWeight: '400', color: '#8A92A3' }}>(optional)</span></span><textarea className="inp" rows={4} placeholder="Tell us about the idea. A few lines is plenty." style={{ display: 'block', boxSizing: 'border-box', width: '100%', minWidth: '50%', maxWidth: '100%', height: '104px', minHeight: '80px', maxHeight: '280px', resize: 'both', padding: '12px 14px', border: '0', outline: '0', borderRadius: '10px', background: '#FFFFFF', boxShadow: 'inset 0 0 0 1px #DDE2EC', fontFamily: '\'DM Sans\', sans-serif', fontSize: '15px', lineHeight: '23px', color: '#14181F' }}></textarea></div>
<div style={{ marginTop: '24px', paddingTop: '22px', borderTop: '1px solid #EEF1F6' }}><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 16px', borderRadius: '10px', background: '#F2F5FC' }}>
<div><span style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: '#1F3D94' }}>Early bird seat</span><span style={{ fontSize: '13px', color: '#4A5160' }}>Cohort 01 · Three weeks · Live online</span></div>
<span style={{ fontSize: '24px', fontWeight: '500', letterSpacing: '-0.04em', color: '#14181F' }}>₦100,000</span>
</div></div>
<label style={{ marginTop: '16px', display: 'flex', gap: '10px', alignItems: 'center', fontSize: '13px', color: '#4A5160', cursor: 'pointer' }}><input type="checkbox" style={{ width: '18px', height: '18px', margin: '0', accentColor: '#1F3D94' }} />I understand refunds aren't available once class starts.</label>
<button onClick={confirm} className="btn" style={{ marginTop: '18px', width: '100%', height: '52px', border: '0', borderRadius: '999px', cursor: 'pointer', background: '#1F3D94', color: '#FFFFFF', fontFamily: '\'DM Sans\', sans-serif', fontSize: '16px', fontWeight: '600', letterSpacing: '-0.015em' }}>Confirm and pay ₦100,000</button>
</>)}
{onSaved && (<>
<div style={{ display: 'flex', justifyContent: 'flex-end' }}><button aria-label="Close" onClick={closeBook} style={{ width: '36px', height: '36px', border: '0', borderRadius: '50%', boxShadow: 'inset 0 0 0 1px #E3E6EC', background: '#FFFFFF', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="12" height="12" viewBox="0 0 12 12"><path d="M1 1l10 10M11 1L1 11" stroke="#4A5160" strokeWidth="1.4"></path></svg></button></div>
<div style={{ textAlign: 'center', padding: '8px 8px 12px' }}>
<span style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#E9EEFA', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}><svg width="26" height="20" viewBox="0 0 26 20"><path d="M2 10l7 7L24 2" fill="none" stroke="#1F3D94" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"></path></svg></span>
<p style={{ margin: '20px 0 0', fontSize: '12px', fontWeight: '600', letterSpacing: '0.02em', color: '#1F3D94' }}>STEP 2 OF 2 · PAYMENT</p>
<h2 style={{ margin: '8px 0 0', fontSize: '32px', fontWeight: '500', letterSpacing: '-0.045em', color: '#14181F' }}>Details saved. <span style={{ fontFamily: '\'Cormorant Garamond\', serif', fontStyle: 'italic', fontWeight: '500', fontSize: '36px', color: '#1F3D94' }}>Opening checkout.</span></h2>
<p style={{ margin: '12px auto 0', maxWidth: '380px', fontSize: '15px', lineHeight: '23px', color: '#4A5160' }}>Paystack will open in a moment. If you close it, we'll hold your details and send you a link to finish.</p>
<div style={{ margin: '22px auto 0', width: '220px', height: '4px', borderRadius: '2px', background: '#EEF1F6', overflow: 'hidden' }}><div className="loadbar" style={{ width: '40%', height: '4px', borderRadius: '2px', background: '#1F3D94' }}></div></div>
</div>
</>)}
</div>
</div>
</>)}
</div>

    </div>
  );
}
