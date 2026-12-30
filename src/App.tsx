import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Loader2, Mail, MessageSquareText, PenLine, User, X } from "lucide-react";
import { useEngine } from "./useEngine";

/** n8n webhook that stores the feedback in Supabase and emails a Groq-written reply. */
const WEBHOOK_URL = import.meta.env.VITE_WEBHOOK_URL ?? "https://hassan115.app.n8n.cloud/webhook/feedback";
const DEMO_MAIL = "mailto:contact.hassanshahzad@gmail.com?subject=Feedback%20Autoreply%20demo&body=Hi%20Hassan%2C%20I%27d%20like%20to%20try%20Feedback%20Autoreply.%20A%20good%20time%20for%20me%20is%3A%20";
const CODE = "https://github.com/Hassan-Shahzad2/Feedback_responser";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Fields = { name: string; email: string; feedback: string };
type Errors = Partial<Record<keyof Fields, string>>;
type Result = { ok: true; name: string } | { ok: false; message: string } | null;

const steps = [
  { n: "01", title: "Write it down", text: "Name, email, and whatever's on your mind." },
  { n: "02", title: "It's read", text: "Every message is captured — nothing filed away unread." },
  { n: "03", title: "Reply arrives", text: "A considered, personal reply lands in your inbox." },
];

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Please enter your name.";
  if (!f.email.trim()) e.email = "Please enter your email.";
  else if (!EMAIL_REGEX.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (!f.feedback.trim()) e.feedback = "Please share some feedback.";
  return e;
}

export default function App() {
  const [fields, setFields] = useState<Fields>({ name: "", email: "", feedback: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const { engine, submissionFailed } = useEngine();

  const set = (k: keyof Fields) => (v: string) => {
    setFields((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(fields);
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const payload = { name: fields.name.trim(), email: fields.email.trim(), feedback: fields.feedback.trim() };
    setLoading(true);
    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
      setResult({ ok: true, name: payload.name });
      setFields({ name: "", email: "", feedback: "" });
    } catch (err) {
      console.error("Feedback submission failed:", err);
      setResult({ ok: false, message: "We could not send your feedback. Please try again in a moment." });
      submissionFailed();
    } finally {
      setLoading(false);
    }
  }

  const chars = fields.feedback.length;

  return (
    <div className="relative min-h-svh overflow-hidden bg-ink-950 text-paper">
      <Backdrop />

      <main className="relative mx-auto grid min-h-svh max-w-6xl items-center gap-12 px-5 py-12 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:py-16">
        {/* ── Left: story ── */}
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-paper/15 bg-paper/5 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-amber">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber" />
            Feedback, answered
          </span>
          <h1 className="mt-6 font-display text-[clamp(2.4rem,5.4vw,4.2rem)] font-semibold leading-[1.02] tracking-tight">
            Tell us what's on your mind.
            <br />
            <em className="font-medium text-amber">We'll write back.</em>
          </h1>
          <p className="mt-5 max-w-md text-[15.5px] leading-relaxed text-paper/65">
            Every message is read properly — then a considered reply lands in your inbox. No forms swallowed into silence.
          </p>

          <div className="mt-10 flex items-center gap-6">
            <Seal state={result?.ok ? "done" : listening ? "listening" : "idle"} />
            <ol className="grid gap-4">
              {steps.map((s, i) => (
                <motion.li
                  key={s.n}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.25 + i * 0.1, duration: 0.5 }}
                  className="flex gap-3"
                >
                  <span className="font-mono text-[11px] text-amber/80">{s.n}</span>
                  <div>
                    <h3 className="text-sm font-semibold">{s.title}</h3>
                    <p className="text-[13px] text-paper/55">{s.text}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </motion.section>

        {/* ── Right: form card ── */}
        <motion.section
          initial={{ opacity: 0, y: 24, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="absolute -inset-3 rounded-[28px] bg-gradient-to-br from-rust/30 via-amber/10 to-teal/20 blur-2xl" aria-hidden />
          <div className="relative rounded-[22px] bg-paper p-6 text-[#241c11] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.75)] sm:p-8">
            {/* stationery rule lines */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[22px] opacity-60"
              style={{ backgroundImage: "repeating-linear-gradient(180deg, transparent 0 31px, rgba(30,22,10,0.06) 31px 32px)" }}
            />
            {engine === "off" ? <RestingLetter /> : <>
            <header className="relative">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-rust">Dear team,</p>
              <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">Send your feedback</h2>
              <p className="mt-1 text-sm text-[#241c11]/60">Fill this in and we'll take it from here.</p>
            </header>

            <form onSubmit={onSubmit} noValidate className="relative mt-7 grid gap-5">
              <Field label="Full name" icon={<User size={16} />} error={errors.name}>
                <input
                  value={fields.name}
                  onChange={(e) => set("name")(e.target.value)}
                  placeholder="e.g. Hassan Shahzad"
                  autoComplete="name"
                  className={inputCls(!!errors.name)}
                />
              </Field>
              <Field label="Email address" icon={<Mail size={16} />} error={errors.email}>
                <input
                  type="email"
                  value={fields.email}
                  onChange={(e) => set("email")(e.target.value)}
                  placeholder="e.g. hassan@example.com"
                  autoComplete="email"
                  className={inputCls(!!errors.email)}
                />
              </Field>
              <Field label="Your feedback" icon={<MessageSquareText size={16} />} error={errors.feedback} top hint={`${chars} chars`}>
                <textarea
                  rows={5}
                  value={fields.feedback}
                  onChange={(e) => set("feedback")(e.target.value)}
                  onFocus={() => setListening(true)}
                  onBlur={() => setListening(false)}
                  placeholder="Tell us what worked, what didn't, and what you'd change…"
                  className={inputCls(!!errors.feedback) + " resize-y"}
                />
              </Field>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="group mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-rust px-6 font-semibold text-paper shadow-[0_14px_30px_-12px_rgba(193,80,46,0.9)] transition-colors hover:bg-rust-dark disabled:cursor-wait disabled:opacity-80"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" /> Sending…
                  </>
                ) : (
                  <>
                    Send feedback <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </motion.button>
              <p className="text-center text-[12px] text-[#241c11]/50">Replies are written with AI and sent from our inbox.</p>
            </form>
            </>}
          </div>
        </motion.section>
      </main>

      <ResultModal result={result} onClose={() => setResult(null)} />
    </div>
  );
}

/** Takes the form's place, as a short letter, while the n8n workflow is switched off. */
function RestingLetter() {
  return (
    <div role="status" className="relative py-2">
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-rust">Dear visitor,</p>
      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight">The mailroom is taking a short break</h2>
      <div className="mt-4 grid gap-4 text-[15.5px] leading-[1.75] text-[#241c11]/75">
        <p>This is an independent project. To keep it free, the part that reads and answers your messages runs for demos instead of around the clock.</p>
        <p>If you'd like to see it write back, send me a short note and I'll gladly open it up for you.</p>
      </div>
      <p className="mt-5 font-display text-xl italic text-[#241c11]">Warmly, Hassan</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href={DEMO_MAIL} className="inline-flex h-12 items-center gap-2 rounded-xl bg-rust px-6 font-semibold text-paper shadow-[0_14px_30px_-12px_rgba(193,80,46,0.9)] transition-colors hover:bg-rust-dark">
          <Mail size={18} /> Ask for a demo
        </a>
        <a href={CODE} target="_blank" rel="noopener" className="inline-flex h-12 items-center gap-2 rounded-xl border border-[#241c11]/20 px-6 font-semibold text-[#241c11] transition-colors hover:border-teal">
          See how it works <ArrowRight size={18} />
        </a>
      </div>
    </div>
  );
}

const inputCls = (invalid: boolean) =>
  `w-full rounded-xl border bg-white/70 py-3 pl-10 pr-4 text-[15px] text-[#241c11] outline-none transition placeholder:text-[#241c11]/35 focus:bg-white focus:ring-4 ${
    invalid ? "border-rust/70 focus:ring-rust/15" : "border-[#241c11]/12 focus:border-teal focus:ring-teal/15"
  }`;

function Field({
  label,
  icon,
  error,
  top,
  hint,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  error?: string;
  top?: boolean;
  hint?: string;
  children: React.ReactElement;
}) {
  return (
    <label className="grid gap-1.5">
      <span className="flex items-center justify-between text-[13px] font-semibold text-[#241c11]/80">
        {label}
        {hint && <span className="font-mono text-[11px] font-normal text-[#241c11]/40">{hint}</span>}
      </span>
      <span className="relative">
        <span className={`pointer-events-none absolute left-3.5 text-[#241c11]/40 ${top ? "top-3.5" : "top-1/2 -translate-y-1/2"}`}>{icon}</span>
        {children}
      </span>
      <AnimatePresence>
        {error && (
          <motion.span
            role="alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="text-[12.5px] font-medium text-rust"
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

/** The wax seal: idle → glows while you write → stamps a check on success. */
function Seal({ state }: { state: "idle" | "listening" | "done" }) {
  return (
    <div className="relative grid h-28 w-28 shrink-0 place-items-center" aria-hidden>
      <motion.div
        animate={{ scale: state === "listening" ? 1.08 : 1, opacity: state === "idle" ? 0.35 : 0.7 }}
        className="absolute inset-0 rounded-full bg-rust/40 blur-xl"
      />
      <svg viewBox="0 0 100 100" className="seal-ring absolute inset-0 h-full w-full text-amber/60">
        <defs>
          <path id="ring" d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
        </defs>
        <text fontSize="8.5" fill="currentColor" letterSpacing="3" fontFamily="IBM Plex Mono, monospace">
          <textPath href="#ring">READ · REPLIED · SEALED · </textPath>
        </text>
      </svg>
      <motion.div
        animate={state === "done" ? { scale: [1, 0.82, 1.06, 1], rotate: [0, -8, 4, 0] } : { scale: 1, rotate: 0 }}
        transition={{ duration: 0.6 }}
        className="relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-rust to-rust-dark text-paper shadow-[inset_0_-4px_10px_rgba(0,0,0,0.35),0_10px_24px_-8px_rgba(193,80,46,0.9)]"
      >
        <AnimatePresence mode="wait">
          {state === "done" ? (
            <motion.span key="c" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <Check size={28} strokeWidth={3} />
            </motion.span>
          ) : (
            <motion.span key="p" initial={{ scale: 0 }} animate={{ scale: 1, rotate: state === "listening" ? [0, -10, 10, 0] : 0 }} exit={{ scale: 0 }} transition={{ rotate: { repeat: state === "listening" ? Infinity : 0, duration: 1.2 } }}>
              <PenLine size={24} />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function ResultModal({ result, onClose }: { result: Result; onClose: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!result) return;
    btn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [result, onClose]);

  return (
    <AnimatePresence>
      {result && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 grid place-items-center bg-ink-950/70 p-5 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: 24, scale: 0.96, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 12, opacity: 0 }}
            transition={{ type: "spring", damping: 22, stiffness: 260 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl bg-paper p-7 text-center text-[#241c11] shadow-2xl"
          >
            <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded-full p-1.5 text-[#241c11]/50 hover:bg-[#241c11]/5">
              <X size={18} />
            </button>
            <div className={`mx-auto grid h-14 w-14 place-items-center rounded-full ${result.ok ? "bg-teal/15 text-teal" : "bg-rust/15 text-rust"}`}>
              {result.ok ? <Check size={28} strokeWidth={2.6} /> : <X size={28} strokeWidth={2.6} />}
            </div>
            <h3 id="modal-title" className="mt-4 font-display text-2xl font-semibold">
              {result.ok ? "Message sent" : "Something went wrong"}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#241c11]/70">
              {result.ok ? (
                <>
                  Thanks, <strong>{result.name}</strong> — your feedback is in. We'll reply by email shortly.
                </>
              ) : (
                result.message
              )}
            </p>
            <button
              ref={btn}
              onClick={onClose}
              className={`mt-6 h-11 w-full rounded-xl font-semibold text-paper ${result.ok ? "bg-teal hover:bg-[#2c655c]" : "bg-rust hover:bg-rust-dark"}`}
            >
              {result.ok ? "Done" : "Try again"}
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Backdrop() {
  const dots = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        size: 2 + ((i * 37) % 4),
        left: (i * 53) % 100,
        dur: 14 + ((i * 7) % 12),
        delay: (i * 1.3) % 14,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-rust/20 blur-[120px]" />
      <div className="absolute -bottom-40 -right-32 h-[560px] w-[560px] rounded-full bg-teal/20 blur-[130px]" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "linear-gradient(rgba(238,233,219,1) 1px, transparent 1px), linear-gradient(90deg, rgba(238,233,219,1) 1px, transparent 1px)", backgroundSize: "56px 56px" }}
      />
      {dots.map((d) => (
        <span key={d.id} className="dot" style={{ width: d.size, height: d.size, left: `${d.left}vw`, animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s` }} />
      ))}
    </div>
  );
}
