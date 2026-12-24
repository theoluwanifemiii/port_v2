"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ConvexProvider, ConvexReactClient, useAction, useMutation, useQuery } from "convex/react";
import { anyApi } from "convex/server";
import { ConvexError } from "convex/values";

// Idea to Real admin: leads (everyone on the waitlist) and students (paid).
// Data lives in Convex; every call carries the admin's session token.

const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || "https://merry-wombat-529.convex.cloud";
const TOKEN_KEY = "itr_admin_session";
const TZ = "Africa/Lagos";
const EARLY_BIRD_ENDS = Date.parse("2027-01-05T00:00:00+01:00");
const COHORT_STARTS = Date.parse("2027-01-11T00:00:00+01:00");
const SESSIONS = ["11 Jan", "18 Jan", "25 Jan"];
const PLANS = [
  { id: "early", label: "Early bird", amount: 100000 },
  { id: "full", label: "Cohort price", amount: 150000 },
  { id: "other", label: "Other amount", amount: 0 },
] as const;
const STATUSES = [
  { id: "new", label: "New" },
  { id: "contacted", label: "Contacted" },
  { id: "interested", label: "Interested" },
  { id: "not_now", label: "Not now" },
] as const;
const CHECKLIST = [
  { key: "whatsappGroup", label: "Added to the WhatsApp group" },
  { key: "classLink", label: "Sent the class link" },
  { key: "claudePro", label: "Has Claude Pro" },
] as const;

type Note = { text: string; by: string; at: number };
type Person = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  whatsapp: string;
  roles: string[];
  idea: string;
  status: string;
  stage?: string;
  source?: string;
  followUpAt?: number;
  notes?: Note[];
  payment?: { plan: string; amount: number; reference: string; paidAt: number; recordedBy: string };
  onboarding?: { whatsappGroup: boolean; classLink: boolean; claudePro: boolean };
  attendance?: boolean[];
  projectTitle?: string;
  projectLink?: string;
  certificateSent?: boolean;
  signups: number;
  createdAt: number;
  updatedAt: number;
};
type Activity = { _id: string; actor: string; personId?: string; personName: string; action: string; at: number };
type Overview = { me: string; people: Person[]; activity: Activity[]; seats: { total: number; taken: number } } | null;

/* ---------- helpers ---------- */

const naira = (n: number) => "₦" + Math.round(n).toLocaleString("en-NG");
const fullName = (p: Person) => [p.firstName, p.lastName].filter(Boolean).join(" ");
const initials = (p: Person) => ((p.firstName[0] || "") + (p.lastName[0] || "")).toUpperCase() || "?";
const statusOf = (p: Person) => (p.status === "waitlist" ? "new" : p.status);
const isStudent = (p: Person) => p.stage === "student";
const dayLabel = (ms: number, withYear = false) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: TZ });
const timeLabel = (ms: number) => new Date(ms).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ });
const lagosDate = (ms: number) => new Date(ms).toLocaleDateString("en-CA", { timeZone: TZ }); // YYYY-MM-DD
const fromLagosDate = (d: string) => Date.parse(`${d}T09:00:00+01:00`);
const endOfToday = () => Date.parse(`${lagosDate(Date.now())}T23:59:59+01:00`);

function ago(ms: number) {
  const s = Math.max(0, (Date.now() - ms) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)}d ago`;
  return dayLabel(ms);
}

const SOURCE_LABEL: Record<string, string> = {
  instagram: "Instagram",
  ig: "Instagram",
  whatsapp: "WhatsApp",
  wa: "WhatsApp",
  linkedin: "LinkedIn",
  x: "X",
  twitter: "X",
  facebook: "Facebook",
  tiktok: "TikTok",
  google: "Google",
  email: "Email",
  friend: "A friend",
  direct: "Direct",
};
const sourceLabel = (s?: string) => (s ? SOURCE_LABEL[s] ?? s.charAt(0).toUpperCase() + s.slice(1) : "Direct");

const waDigits = (w: string) => w.replace(/\D/g, "");
function waLink(p: Person, me: string) {
  const text = isStudent(p)
    ? `Hi ${p.firstName}, it's ${me} from Idea to Real. `
    : `Hi ${p.firstName}, it's ${me} from Idea to Real. Thanks for joining the waitlist for Cohort 01, starting Monday 11 January. Any questions before seats open?`;
  return `https://wa.me/${waDigits(p.whatsapp)}?text=${encodeURIComponent(text)}`;
}

function errorText(e: unknown) {
  if (e instanceof ConvexError) return typeof e.data === "string" ? e.data : "Something went wrong.";
  return "Something went wrong. Check your connection and try again.";
}

function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows
    .map((r) => r.map((c) => (/[",\n]/.test(String(c)) ? `"${String(c).replace(/"/g, '""')}"` : String(c))).join(","))
    .join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}
function writeToken(t: string | null) {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, t);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {}
}

/* ---------- icons ---------- */

const Icon = {
  wa: (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.07.9.92-2.98-.2-.31a8.2 8.2 0 1 1 6.85 3.72Zm4.5-6.13c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06a6.7 6.7 0 0 1-3.3-2.89c-.25-.43.25-.4.71-1.33.08-.16.04-.3-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.41-.56-.42h-.47a.9.9 0 0 0-.66.31 2.77 2.77 0 0 0-.86 2.06 4.8 4.8 0 0 0 1 2.56 11 11 0 0 0 4.22 3.73c1.57.68 2.19.74 2.97.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.22-.17-.47-.29Z"/></svg>
  ),
  mail: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>
  ),
  search: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>
  ),
  down: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg>
  ),
  close: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
  ),
  check: (
    <svg width="11" height="9" viewBox="0 0 11 9" aria-hidden="true"><path d="M1 4.5l3 3L10 1" fill="none" stroke="currentColor" strokeWidth="1.8"/></svg>
  ),
  link: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>
  ),
};

/* ---------- app shell ---------- */

export default function AdminPage() {
  const [client, setClient] = useState<ConvexReactClient | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.documentElement.classList.remove("is-loading");
    const c = new ConvexReactClient(CONVEX_URL);
    setClient(c);
    setToken(readToken());
    setReady(true);
    return () => {
      c.close();
    };
  }, []);

  if (!ready || !client) return <div className="adm" />;
  const signIn = (t: string) => {
    writeToken(t);
    setToken(t);
  };
  const signOutLocal = () => {
    writeToken(null);
    setToken(null);
  };

  return (
    <ConvexProvider client={client}>
      <div className="adm">{token ? <Dashboard token={token} onSignedOut={signOutLocal} /> : <Login onSignedIn={signIn} />}</div>
    </ConvexProvider>
  );
}

function Wordmark() {
  return (
    <span className="wm">
      Idea to <em>Real</em>
    </span>
  );
}

/* ---------- sign in ---------- */

function Login({ onSignedIn }: { onSignedIn: (token: string) => void }) {
  const requestCode = useAction(anyApi.auth.requestCode);
  const verifyCode = useAction(anyApi.auth.verifyCode);
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(e?: FormEvent) {
    e?.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter your email address.");
    setBusy(true);
    setError("");
    try {
      const r = (await requestCode({ email })) as { ok: boolean; error?: string };
      if (r.ok) setStep("code");
      else setError(r.error || "Couldn't send the code.");
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    if (code.replace(/\D/g, "").length !== 6) return setError("Enter the 6 digit code from the email.");
    setBusy(true);
    setError("");
    try {
      const r = (await verifyCode({ email, code })) as { ok: boolean; token?: string; error?: string };
      if (r.ok && r.token) return onSignedIn(r.token);
      setError(r.error || "That code isn't right.");
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  }

  return (
    <div className="login">
      <div className="login-card">
        <Wordmark />
        <h1>
          Cohort <em>admin</em>
        </h1>
        {step === "email" ? (
          <form onSubmit={send}>
            <p className="login-sub">Sign in with the email that has admin access. We'll send you a 6 digit code.</p>
            <label className="fld">
              <span>Email</span>
              <input type="email" autoComplete="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            {error && <p className="err">{error}</p>}
            <button className="btn btn-p btn-wide" disabled={busy}>{busy ? "Sending…" : "Send code"}</button>
            <div className="login-alt">
              <button
                type="button"
                className="lnk"
                onClick={() => {
                  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter your email address first.");
                  setError("");
                  setStep("code");
                }}
              >
                I already have a code
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={verify}>
            <p className="login-sub">
              If <strong>{email.trim()}</strong> has admin access, a code is on its way. It works for 10 minutes.
            </p>
            <label className="fld">
              <span>Code</span>
              <input className="code-in" inputMode="numeric" autoComplete="one-time-code" autoFocus maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} placeholder="000000" />
            </label>
            {error && <p className="err">{error}</p>}
            <button className="btn btn-p btn-wide" disabled={busy}>{busy ? "Checking…" : "Sign in"}</button>
            <div className="login-alt">
              <button type="button" className="lnk" onClick={() => { setStep("email"); setCode(""); setError(""); }}>Use another email</button>
              <button type="button" className="lnk" disabled={busy} onClick={() => send()}>Send a new code</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

/* ---------- dashboard ---------- */

type Tab = "leads" | "students" | "activity";

function Dashboard({ token, onSignedOut }: { token: string; onSignedOut: () => void }) {
  const data = useQuery(anyApi.admin.overview, { token }) as Overview | undefined;
  const signOut = useMutation(anyApi.auth.signOut);
  const [tab, setTab] = useState<Tab>("leads");
  const [openId, setOpenId] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (data === null) onSignedOut();
  }, [data, onSignedOut]);

  const notify = (msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3200);
  };
  // Runs a change; shows the error, and signs out if the session has ended.
  const run = async (fn: () => Promise<unknown>, done?: string) => {
    try {
      await fn();
      if (done) notify(done);
      return true;
    } catch (e) {
      if (e instanceof ConvexError && e.data === "signed_out") onSignedOut();
      else notify(errorText(e));
      return false;
    }
  };

  if (!data) {
    return (
      <div className="loading">
        <Wordmark />
        <p>Loading the cohort…</p>
      </div>
    );
  }

  const leads = data.people.filter((p) => !isStudent(p));
  const students = data.people.filter(isStudent);
  const open = openId ? data.people.find((p) => p._id === openId) ?? null : null;

  return (
    <>
      <header className="top">
        <div className="top-in">
          <div className="top-l">
            <Wordmark />
            <span className="tag">Admin</span>
            <span className="top-cohort">Cohort 01 · Starts Mon 11 Jan</span>
          </div>
          <div className="top-r">
            <span className="me">
              <span className="me-dot">{data.me.charAt(0)}</span>
              {data.me}
            </span>
            <button
              className="btn btn-g btn-sm"
              onClick={async () => {
                try {
                  await signOut({ token });
                } catch {}
                onSignedOut();
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="wrap">
        <Stats people={data.people} seats={data.seats} />

        <div className="tabs" role="tablist">
          <TabBtn on={tab === "leads"} onClick={() => setTab("leads")} label="Leads" count={leads.length} />
          <TabBtn on={tab === "students"} onClick={() => setTab("students")} label="Students" count={students.length} />
          <TabBtn on={tab === "activity"} onClick={() => setTab("activity")} label="Activity" />
        </div>

        {tab === "leads" && <LeadsView leads={leads} onOpen={setOpenId} />}
        {tab === "students" && <StudentsView students={students} onOpen={setOpenId} />}
        {tab === "activity" && <ActivityView items={data.activity} people={data.people} onOpen={setOpenId} />}
      </main>

      {open && (
        <Drawer
          key={open._id}
          person={open}
          me={data.me}
          token={token}
          seatsLeft={data.seats.total - data.seats.taken}
          activity={data.activity.filter((a) => a.personId === open._id)}
          run={run}
          onClose={() => setOpenId(null)}
          onConverted={() => setTab("students")}
        />
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </>
  );
}

function TabBtn({ on, onClick, label, count }: { on: boolean; onClick: () => void; label: string; count?: number }) {
  return (
    <button role="tab" aria-selected={on} className={`tab${on ? " on" : ""}`} onClick={onClick}>
      {label}
      {count !== undefined && <span className="tab-n">{count}</span>}
    </button>
  );
}

/* ---------- stats ---------- */

function Stats({ people, seats }: { people: Person[]; seats: { total: number; taken: number } }) {
  const now = Date.now();
  const leads = people.filter((p) => !isStudent(p));
  const newThisWeek = leads.filter((p) => now - p.createdAt < 7 * 86400_000).length;
  const collected = people.reduce((s, p) => s + (isStudent(p) ? p.payment?.amount ?? 0 : 0), 0);
  const left = Math.max(0, seats.total - seats.taken);
  const ebDays = Math.ceil((EARLY_BIRD_ENDS - now) / 86400_000);
  const startDays = Math.ceil((COHORT_STARTS - now) / 86400_000);
  const due = leads.filter((p) => p.followUpAt && p.followUpAt <= endOfToday()).length;

  return (
    <section className="stats">
      <div className="stat stat-seats">
        <p className="stat-k">Seats taken</p>
        <p className="stat-v">
          {seats.taken}
          <span className="stat-of"> / {seats.total}</span>
        </p>
        <div className="seatbar" aria-label={`${seats.taken} of ${seats.total} seats taken`}>
          {Array.from({ length: seats.total }, (_, i) => (
            <i key={i} className={i < seats.taken ? "on" : ""} />
          ))}
        </div>
        <p className="stat-s">{left === 0 ? "Cohort is full" : `${left} seat${left === 1 ? "" : "s"} left, shown live on the site`}</p>
      </div>
      <div className="stat">
        <p className="stat-k">Leads</p>
        <p className="stat-v">{leads.length}</p>
        <p className="stat-s">
          {newThisWeek} new this week{due > 0 && <span className="due-s"> · {due} follow up{due === 1 ? "" : "s"} due</span>}
        </p>
      </div>
      <div className="stat">
        <p className="stat-k">Collected</p>
        <p className="stat-v">{naira(collected)}</p>
        <p className="stat-s">
          {seats.taken} paid student{seats.taken === 1 ? "" : "s"}
        </p>
      </div>
      <div className="stat">
        <p className="stat-k">{ebDays > 0 ? "Early bird" : "Cohort starts"}</p>
        <p className="stat-v">
          {ebDays > 0 ? ebDays : Math.max(0, startDays)}
          <span className="stat-of"> {(ebDays > 0 ? ebDays : startDays) === 1 ? "day" : "days"}</span>
        </p>
        <p className="stat-s">{ebDays > 0 ? `₦100,000 until Mon 4 Jan · cohort starts in ${startDays} days` : "Full price ₦150,000 now"}</p>
      </div>
    </section>
  );
}

/* ---------- leads ---------- */

function LeadsView({ leads, onOpen }: { leads: Person[]; onOpen: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [source, setSource] = useState("all");

  const sources = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of leads) m.set(p.source || "direct", (m.get(p.source || "direct") || 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [leads]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: leads.length, due: 0 };
    for (const p of leads) {
      c[statusOf(p)] = (c[statusOf(p)] || 0) + 1;
      if (p.followUpAt && p.followUpAt <= endOfToday()) c.due++;
    }
    return c;
  }, [leads]);

  const list = leads.filter((p) => {
    if (status === "due" ? !(p.followUpAt && p.followUpAt <= endOfToday()) : status !== "all" && statusOf(p) !== status) return false;
    if (source !== "all" && (p.source || "direct") !== source) return false;
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return [fullName(p), p.email, p.whatsapp, waDigits(p.whatsapp), p.idea].some((f) => f.toLowerCase().includes(s));
  });

  const exportCsv = () =>
    downloadCsv(`idea-to-real-leads-${lagosDate(Date.now())}.csv`, [
      ["Name", "Email", "WhatsApp", "Joining as", "Wants to build", "Came from", "Status", "Follow up", "Joined", "Notes"],
      ...list.map((p) => [
        fullName(p),
        p.email,
        p.whatsapp,
        p.roles.join("; "),
        p.idea,
        sourceLabel(p.source),
        STATUSES.find((s) => s.id === statusOf(p))?.label ?? statusOf(p),
        p.followUpAt ? dayLabel(p.followUpAt, true) : "",
        dayLabel(p.createdAt, true),
        (p.notes ?? []).map((n) => `${n.by}: ${n.text}`).join(" | "),
      ]),
    ]);

  return (
    <section>
      <div className="bar">
        <Search value={q} onChange={setQ} placeholder="Search name, email, number or idea" />
        <div className="bar-r">
          <select className="sel" value={source} onChange={(e) => setSource(e.target.value)} aria-label="Filter by source">
            <option value="all">All sources</option>
            {sources.map(([s, n]) => (
              <option key={s} value={s}>
                {sourceLabel(s)} ({n})
              </option>
            ))}
          </select>
          <button className="btn btn-g btn-sm" onClick={exportCsv} disabled={!list.length}>
            {Icon.down} Export CSV
          </button>
        </div>
      </div>

      <div className="chips">
        <Chip on={status === "all"} onClick={() => setStatus("all")} label="All" n={counts.all} />
        {STATUSES.map((s) => (
          <Chip key={s.id} on={status === s.id} onClick={() => setStatus(s.id)} label={s.label} n={counts[s.id] || 0} dot={s.id} />
        ))}
        {counts.due > 0 && <Chip on={status === "due"} onClick={() => setStatus("due")} label="Follow up due" n={counts.due} warn />}
      </div>

      {sources.length > 0 && (
        <p className="sources">
          <span>Where leads come from</span>
          {sources.map(([s, n]) => (
            <button key={s} className={`src${source === s ? " on" : ""}`} onClick={() => setSource(source === s ? "all" : s)}>
              {sourceLabel(s)} <b>{n}</b>
            </button>
          ))}
        </p>
      )}

      {leads.length === 0 ? (
        <Empty title="No leads yet" body="People who join the waitlist on ideatoreal.olusworks.xyz show up here as soon as they sign up." />
      ) : list.length === 0 ? (
        <Empty title="Nobody matches" body="Try another search or clear the filters." />
      ) : (
        <div className="tbl">
          <div className="tr th tr-lead">
            <span>Name</span>
            <span>WhatsApp</span>
            <span>Joining as</span>
            <span>Came from</span>
            <span>Status</span>
            <span>Follow up</span>
            <span>Joined</span>
          </div>
          {list.map((p) => {
            const due = p.followUpAt && p.followUpAt <= endOfToday();
            return (
              <button key={p._id} className="tr tr-lead" onClick={() => onOpen(p._id)}>
                <PersonCell p={p} />
                <span className="c-m">{p.whatsapp}</span>
                <span className="c-m">{p.roles.length ? p.roles.join(", ") : <i className="nil">Not given</i>}</span>
                <span className="c-src"><SourcePill s={p.source} /></span>
                <span className="c-st"><StatusPill s={statusOf(p)} /></span>
                <span className={`c-fu${due ? " due" : ""}`}>{p.followUpAt ? (due ? `Due ${dayLabel(p.followUpAt)}` : dayLabel(p.followUpAt)) : <i className="nil">None</i>}</span>
                <span className="c-m c-when">{ago(p.createdAt)}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ---------- students ---------- */

function StudentsView({ students, onOpen }: { students: Person[]; onOpen: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "todo" | "missed">("all");
  const sessionsHeld = SESSIONS.filter((_, i) => Date.now() >= Date.parse(`2027-01-${["11", "18", "25"][i]}T10:00:00+01:00`)).length;

  const onboardDone = (p: Person) => CHECKLIST.filter((c) => p.onboarding?.[c.key]).length;
  const missed = (p: Person) => (p.attendance ?? []).slice(0, sessionsHeld).some((a) => !a);

  const list = students.filter((p) => {
    if (filter === "todo" && onboardDone(p) === CHECKLIST.length) return false;
    if (filter === "missed" && !missed(p)) return false;
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return [fullName(p), p.email, p.whatsapp, p.projectTitle ?? "", p.payment?.reference ?? ""].some((f) => f.toLowerCase().includes(s));
  });

  const exportCsv = () =>
    downloadCsv(`idea-to-real-students-${lagosDate(Date.now())}.csv`, [
      ["Name", "Email", "WhatsApp", "Joining as", "Plan", "Amount", "Reference", "Paid on", ...CHECKLIST.map((c) => c.label), ...SESSIONS.map((s) => `Attended ${s}`), "Project", "Project link", "Certificate sent", "Came from"],
      ...list.map((p) => [
        fullName(p),
        p.email,
        p.whatsapp,
        p.roles.join("; "),
        PLANS.find((x) => x.id === p.payment?.plan)?.label ?? "",
        p.payment?.amount ?? "",
        p.payment?.reference ?? "",
        p.payment ? dayLabel(p.payment.paidAt, true) : "",
        ...CHECKLIST.map((c) => (p.onboarding?.[c.key] ? "Yes" : "No")),
        ...SESSIONS.map((_, i) => (p.attendance?.[i] ? "Yes" : "No")),
        p.projectTitle ?? "",
        p.projectLink ?? "",
        p.certificateSent ? "Yes" : "No",
        sourceLabel(p.source),
      ]),
    ]);

  const todo = students.filter((p) => onboardDone(p) < CHECKLIST.length).length;
  const missedN = students.filter(missed).length;

  return (
    <section>
      <div className="bar">
        <Search value={q} onChange={setQ} placeholder="Search name, email, project or payment reference" />
        <div className="bar-r">
          <button className="btn btn-g btn-sm" onClick={exportCsv} disabled={!list.length}>
            {Icon.down} Export CSV
          </button>
        </div>
      </div>
      <div className="chips">
        <Chip on={filter === "all"} onClick={() => setFilter("all")} label="All" n={students.length} />
        <Chip on={filter === "todo"} onClick={() => setFilter("todo")} label="Onboarding to do" n={todo} />
        {sessionsHeld > 0 && <Chip on={filter === "missed"} onClick={() => setFilter("missed")} label="Missed a session" n={missedN} warn={missedN > 0} />}
      </div>

      {students.length === 0 ? (
        <Empty title="No students yet" body="Open a lead and use Mark as paid. They move here with their payment, onboarding checklist and attendance." />
      ) : list.length === 0 ? (
        <Empty title="Nobody matches" body="Try another search or clear the filters." />
      ) : (
        <div className="tbl">
          <div className="tr th tr-stu">
            <span>Name</span>
            <span>Paid</span>
            <span>Onboarding</span>
            <span>Attendance</span>
            <span>Project</span>
            <span>Certificate</span>
          </div>
          {list.map((p) => {
            const done = onboardDone(p);
            return (
              <button key={p._id} className="tr tr-stu" onClick={() => onOpen(p._id)}>
                <PersonCell p={p} />
                <span className="c-paid">
                  <b>{p.payment ? naira(p.payment.amount) : "Not recorded"}</b>
                  <small>{p.payment ? `${PLANS.find((x) => x.id === p.payment?.plan)?.label ?? ""} · ${dayLabel(p.payment.paidAt)}` : ""}</small>
                </span>
                <span className="c-ob">
                  <span className="ob-dots">
                    {CHECKLIST.map((c) => (
                      <i key={c.key} className={p.onboarding?.[c.key] ? "on" : ""} title={c.label} />
                    ))}
                  </span>
                  <small>{done === CHECKLIST.length ? "Ready" : `${done} of ${CHECKLIST.length}`}</small>
                </span>
                <span className="c-att">
                  {SESSIONS.map((s, i) => (
                    <i key={s} className={p.attendance?.[i] ? "on" : i < sessionsHeld ? "miss" : ""} title={`${s}: ${p.attendance?.[i] ? "present" : i < sessionsHeld ? "absent" : "upcoming"}`}>
                      {s.split(" ")[0]}
                    </i>
                  ))}
                </span>
                <span className="c-m c-proj">{p.projectTitle || <i className="nil">Not set</i>}</span>
                <span className="c-cert">{p.certificateSent ? <span className="pill pill-ok">Sent</span> : <i className="nil">Not yet</i>}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

/* ---------- activity ---------- */

function ActivityView({ items, people, onOpen }: { items: Activity[]; people: Person[]; onOpen: (id: string) => void }) {
  if (!items.length) return <Empty title="Nothing yet" body="Every change you or Kehinde make shows up here, newest first." />;
  const ids = new Set(people.map((p) => p._id));
  const groups: [string, Activity[]][] = [];
  for (const a of items) {
    const d = dayLabel(a.at, true);
    const g = groups[groups.length - 1];
    if (g && g[0] === d) g[1].push(a);
    else groups.push([d, [a]]);
  }
  const today = dayLabel(Date.now(), true);
  return (
    <section className="act">
      {groups.map(([d, list]) => (
        <div key={d} className="act-g">
          <p className="act-d">{d === today ? "Today" : d}</p>
          <div className="act-list">
            {list.map((a) => {
              const canOpen = a.personId && ids.has(a.personId);
              return (
                <div key={a._id} className="act-i">
                  <span className="me-dot">{a.actor.charAt(0)}</span>
                  <p>
                    <b>{a.actor}</b> {a.action}
                    {a.personName && (
                      <>
                        {" · "}
                        {canOpen ? (
                          <button className="lnk" onClick={() => onOpen(a.personId!)}>{a.personName}</button>
                        ) : (
                          <span>{a.personName}</span>
                        )}
                      </>
                    )}
                  </p>
                  <time>{timeLabel(a.at)}</time>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}

/* ---------- detail drawer ---------- */

type Run = (fn: () => Promise<unknown>, done?: string) => Promise<boolean>;

function Drawer({
  person: p,
  me,
  token,
  seatsLeft,
  activity,
  run,
  onClose,
  onConverted,
}: {
  person: Person;
  me: string;
  token: string;
  seatsLeft: number;
  activity: Activity[];
  run: Run;
  onClose: () => void;
  onConverted: () => void;
}) {
  const updateLead = useMutation(anyApi.admin.updateLead);
  const updateStudent = useMutation(anyApi.admin.updateStudent);
  const addNote = useMutation(anyApi.admin.addNote);
  const markPaid = useMutation(anyApi.admin.markPaid);
  const moveBack = useMutation(anyApi.admin.moveBackToLeads);
  const removePerson = useMutation(anyApi.admin.removePerson);
  const student = isStudent(p);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const id = p._id;
  const setFollowUp = (ms: number | null) => run(() => updateLead({ token, id, followUpAt: ms }), ms ? `Follow up set for ${dayLabel(ms)}` : "Follow up cleared");
  const inDays = (n: number) => fromLagosDate(lagosDate(Date.now() + n * 86400_000));

  return (
    <div className="dw-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="dw" role="dialog" aria-label={fullName(p)}>
        <div className="dw-head">
          <div className="dw-id">
            <span className="av av-lg">{initials(p)}</span>
            <div>
              <h2>{fullName(p)}</h2>
              <p>
                {student ? "Student" : "Lead"} · joined {dayLabel(p.createdAt, true)}
                {p.signups > 1 && ` · signed up ${p.signups} times`}
              </p>
            </div>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">{Icon.close}</button>
        </div>

        <div className="dw-actions">
          <a className="btn btn-p btn-sm" href={waLink(p, me)} target="_blank" rel="noreferrer">{Icon.wa} WhatsApp</a>
          <a className="btn btn-g btn-sm" href={`mailto:${p.email}`}>{Icon.mail} Email</a>
        </div>

        <div className="dw-body">
          {!student && (
            <Block title="Status">
              <div className="seg">
                {STATUSES.map((s) => (
                  <button key={s.id} className={statusOf(p) === s.id ? "on" : ""} onClick={() => statusOf(p) !== s.id && run(() => updateLead({ token, id, status: s.id }), `Moved to ${s.label}`)}>
                    <i className={`dot dot-${s.id}`} />
                    {s.label}
                  </button>
                ))}
              </div>
            </Block>
          )}

          {!student && (
            <Block title="Follow up" aside={p.followUpAt ? <button className="lnk" onClick={() => setFollowUp(null)}>Clear</button> : null}>
              <div className="fu">
                <input type="date" className="inp" value={p.followUpAt ? lagosDate(p.followUpAt) : ""} onChange={(e) => e.target.value && setFollowUp(fromLagosDate(e.target.value))} />
                <div className="fu-q">
                  <button onClick={() => setFollowUp(inDays(1))}>Tomorrow</button>
                  <button onClick={() => setFollowUp(inDays(3))}>In 3 days</button>
                  <button onClick={() => setFollowUp(inDays(7))}>Next week</button>
                </div>
              </div>
            </Block>
          )}

          {student && p.payment && (
            <Block title="Payment">
              <dl className="kv">
                <dt>Amount</dt>
                <dd><b>{naira(p.payment.amount)}</b> · {PLANS.find((x) => x.id === p.payment?.plan)?.label}</dd>
                <dt>Paid on</dt>
                <dd>{dayLabel(p.payment.paidAt, true)}</dd>
                <dt>Reference</dt>
                <dd>{p.payment.reference || <i className="nil">None</i>}</dd>
                <dt>Recorded by</dt>
                <dd>{p.payment.recordedBy}</dd>
              </dl>
            </Block>
          )}

          {student && (
            <Block title="Onboarding">
              <div className="checks">
                {CHECKLIST.map((c) => {
                  const on = !!p.onboarding?.[c.key];
                  return (
                    <button key={c.key} className={`chk${on ? " on" : ""}`} role="checkbox" aria-checked={on} onClick={() => run(() => updateStudent({ token, id, onboarding: { key: c.key, value: !on } }))}>
                      <span className="box">{Icon.check}</span>
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </Block>
          )}

          {student && (
            <Block title="Attendance">
              <div className="att">
                {SESSIONS.map((s, i) => {
                  const on = !!p.attendance?.[i];
                  return (
                    <button key={s} className={on ? "on" : ""} aria-pressed={on} onClick={() => run(() => updateStudent({ token, id, attendance: { session: i, value: !on } }))}>
                      <small>Week {i + 1}</small>
                      <b>Mon {s}</b>
                      <span>{on ? "Present" : "Not marked"}</span>
                    </button>
                  );
                })}
              </div>
            </Block>
          )}

          {student && <ProjectBlock p={p} token={token} run={run} updateStudent={updateStudent} />}

          <Block title="Details">
            <dl className="kv">
              <dt>Email</dt>
              <dd><a href={`mailto:${p.email}`}>{p.email}</a></dd>
              <dt>WhatsApp</dt>
              <dd><a href={waLink(p, me)} target="_blank" rel="noreferrer">{p.whatsapp}</a></dd>
              <dt>Joining as</dt>
              <dd>{p.roles.length ? p.roles.join(", ") : <i className="nil">Not given</i>}</dd>
              <dt>Came from</dt>
              <dd><SourceEdit p={p} token={token} run={run} updateLead={updateLead} /></dd>
            </dl>
            <div className="idea">
              <p className="idea-k">Wants to build</p>
              <p className="idea-v">{p.idea || <i className="nil">Not given</i>}</p>
            </div>
          </Block>

          <Notes p={p} token={token} run={run} addNote={addNote} />

          {!student && <PayBlock p={p} token={token} seatsLeft={seatsLeft} run={run} markPaid={markPaid} onConverted={onConverted} />}

          {activity.length > 0 && (
            <Block title="History">
              <ul className="hist">
                {activity.slice(0, 12).map((a) => (
                  <li key={a._id}>
                    <span><b>{a.actor}</b> {a.action}</span>
                    <time>{dayLabel(a.at)} · {timeLabel(a.at)}</time>
                  </li>
                ))}
              </ul>
            </Block>
          )}

          <div className="danger">
            {student && (
              <button className="lnk" onClick={() => window.confirm(`Move ${fullName(p)} back to Leads? Their payment record will be removed.`) && run(() => moveBack({ token, id }), "Moved back to Leads")}>
                Move back to Leads
              </button>
            )}
            <button
              className="lnk lnk-red"
              onClick={async () => {
                if (!window.confirm(`Remove ${fullName(p)} from the list? This can't be undone.`)) return;
                if (await run(() => removePerson({ token, id }), `${fullName(p)} removed`)) onClose();
              }}
            >
              Remove from the list
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}

function Block({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="blk">
      <div className="blk-h">
        <h3>{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

type MutFn = (args: Record<string, unknown>) => Promise<unknown>;

function SourceEdit({ p, token, run, updateLead }: { p: Person; token: string; run: Run; updateLead: MutFn }) {
  const [edit, setEdit] = useState(false);
  const [val, setVal] = useState(p.source ?? "");
  if (!edit)
    return (
      <span className="src-edit">
        {sourceLabel(p.source)}
        <button className="lnk" onClick={() => setEdit(true)}>Change</button>
      </span>
    );
  return (
    <form
      className="inline-f"
      onSubmit={async (e) => {
        e.preventDefault();
        if (await run(() => updateLead({ token, id: p._id, source: val }), "Source updated")) setEdit(false);
      }}
    >
      <input className="inp inp-sm" autoFocus list="src-list" value={val} onChange={(e) => setVal(e.target.value)} placeholder="instagram, whatsapp, friend…" />
      <datalist id="src-list">
        {["instagram", "whatsapp", "linkedin", "x", "friend", "email", "direct"].map((s) => <option key={s} value={s} />)}
      </datalist>
      <button className="btn btn-p btn-xs">Save</button>
      <button type="button" className="lnk" onClick={() => setEdit(false)}>Cancel</button>
    </form>
  );
}

function Notes({ p, token, run, addNote }: { p: Person; token: string; run: Run; addNote: MutFn }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const notes = [...(p.notes ?? [])].reverse();
  return (
    <Block title="Notes">
      <form
        className="note-f"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!text.trim()) return;
          setBusy(true);
          if (await run(() => addNote({ token, id: p._id, text }))) setText("");
          setBusy(false);
        }}
      >
        <textarea className="inp" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a note: what they said, what they need, when to call back" />
        <button className="btn btn-g btn-sm" disabled={busy || !text.trim()}>Add note</button>
      </form>
      {notes.length > 0 && (
        <ul className="notes">
          {notes.map((n, i) => (
            <li key={i}>
              <p>{n.text}</p>
              <span>{n.by} · {dayLabel(n.at)} {timeLabel(n.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

function ProjectBlock({ p, token, run, updateStudent }: { p: Person; token: string; run: Run; updateStudent: MutFn }) {
  const [title, setTitle] = useState(p.projectTitle ?? "");
  const [link, setLink] = useState(p.projectLink ?? "");
  const dirty = title.trim() !== (p.projectTitle ?? "") || link.trim() !== (p.projectLink ?? "");
  const href = link.trim() && (/^https?:\/\//.test(link.trim()) ? link.trim() : `https://${link.trim()}`);
  return (
    <Block title="Project">
      <div className="proj">
        <label className="fld fld-sm">
          <span>What they're building</span>
          <input className="inp" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={p.idea ? p.idea.slice(0, 60) : "Project name"} />
        </label>
        <label className="fld fld-sm">
          <span>Live link</span>
          <div className="with-link">
            <input className="inp" value={link} onChange={(e) => setLink(e.target.value)} placeholder="their-project.vercel.app" />
            {href && !dirty && <a className="icon-btn" href={href} target="_blank" rel="noreferrer" aria-label="Open project">{Icon.link}</a>}
          </div>
        </label>
        {dirty && (
          <button className="btn btn-p btn-sm" onClick={() => run(() => updateStudent({ token, id: p._id, projectTitle: title, projectLink: link }), "Project saved")}>
            Save project
          </button>
        )}
        <button className={`chk${p.certificateSent ? " on" : ""}`} role="checkbox" aria-checked={!!p.certificateSent} onClick={() => run(() => updateStudent({ token, id: p._id, certificateSent: !p.certificateSent }))}>
          <span className="box">{Icon.check}</span>
          Certificate sent
        </button>
      </div>
    </Block>
  );
}

function PayBlock({ p, token, seatsLeft, run, markPaid, onConverted }: { p: Person; token: string; seatsLeft: number; run: Run; markPaid: MutFn; onConverted: () => void }) {
  const [open, setOpen] = useState(false);
  const [plan, setPlan] = useState<string>(Date.now() < EARLY_BIRD_ENDS ? "early" : "full");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [date, setDate] = useState(lagosDate(Date.now()));
  const [busy, setBusy] = useState(false);
  const planAmount = PLANS.find((x) => x.id === plan)?.amount ?? 0;
  const value = plan === "other" ? Number(amount.replace(/[^\d]/g, "")) : planAmount;

  if (seatsLeft <= 0)
    return (
      <div className="pay pay-full">
        <p><b>The cohort is full.</b> All 30 seats are taken, so nobody else can be marked as paid.</p>
      </div>
    );

  if (!open)
    return (
      <div className="pay">
        <div>
          <p className="pay-t">Paid for a seat?</p>
          <p className="pay-s">Record the payment and move {p.firstName} to Students. {seatsLeft} seat{seatsLeft === 1 ? "" : "s"} left.</p>
        </div>
        <button className="btn btn-p btn-sm" onClick={() => setOpen(true)}>Mark as paid</button>
      </div>
    );

  return (
    <form
      className="pay pay-open"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!(value > 0)) return;
        setBusy(true);
        const ok = await run(() => markPaid({ token, id: p._id, plan, amount: value, reference, paidAt: fromLagosDate(date) }), `${p.firstName} is now a student`);
        setBusy(false);
        if (ok) onConverted();
      }}
    >
      <p className="pay-t">Mark {p.firstName} as paid</p>
      <div className="plans">
        {PLANS.map((x) => (
          <button type="button" key={x.id} className={plan === x.id ? "on" : ""} onClick={() => setPlan(x.id)}>
            <small>{x.label}</small>
            <b>{x.amount ? naira(x.amount) : "Custom"}</b>
          </button>
        ))}
      </div>
      {plan === "other" && (
        <label className="fld fld-sm">
          <span>Amount paid (₦)</span>
          <input className="inp" inputMode="numeric" autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="120000" />
        </label>
      )}
      <div className="pay-row">
        <label className="fld fld-sm">
          <span>Payment reference</span>
          <input className="inp" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Paystack ref or transfer note" />
        </label>
        <label className="fld fld-sm">
          <span>Paid on</span>
          <input className="inp" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>
      <div className="pay-go">
        <button type="button" className="lnk" onClick={() => setOpen(false)}>Cancel</button>
        <button className="btn btn-p btn-sm" disabled={busy || !(value > 0)}>{busy ? "Saving…" : `Confirm ${value > 0 ? naira(value) : ""} and move to Students`}</button>
      </div>
    </form>
  );
}

/* ---------- small parts ---------- */

function PersonCell({ p }: { p: Person }) {
  return (
    <span className="c-name">
      <span className="av">{initials(p)}</span>
      <span className="c-name-t">
        <b>{fullName(p)}</b>
        <small>{p.email}</small>
      </span>
    </span>
  );
}

function StatusPill({ s }: { s: string }) {
  return (
    <span className={`pill pill-${s}`}>
      <i className={`dot dot-${s}`} />
      {STATUSES.find((x) => x.id === s)?.label ?? s}
    </span>
  );
}

function SourcePill({ s }: { s?: string }) {
  return <span className="spill">{sourceLabel(s)}</span>;
}

function Chip({ on, onClick, label, n, dot, warn }: { on: boolean; onClick: () => void; label: string; n: number; dot?: string; warn?: boolean }) {
  return (
    <button className={`chip${on ? " on" : ""}${warn ? " warn" : ""}`} onClick={onClick}>
      {dot && <i className={`dot dot-${dot}`} />}
      {label}
      <span>{n}</span>
    </button>
  );
}

function Search({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className="search">
      {Icon.search}
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label="Search" />
    </label>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="empty">
      <p className="empty-t">{title}</p>
      <p className="empty-b">{body}</p>
    </div>
  );
}
