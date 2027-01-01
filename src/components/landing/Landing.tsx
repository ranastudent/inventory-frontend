"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { useT } from "@/lib/i18n";
import { errorMessage } from "@/lib/hooks";
import { Mascot, MascotMessage } from "@/components/Mascot";
import { LangSwitch } from "@/components/LangSwitch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Alert, cn } from "@/components/ui";
import { useSendWhenAwake, WaitingForServer } from "@/components/BackendStatus";
import { GUIDE_CHAPTERS, GUIDE_MINUTES } from "./guide-chapters";

const APK_URL = "https://github.com/ranastudent/inventory-frontend/releases/latest";
const GITHUB = { frontend: "https://github.com/ranastudent/inventory-frontend", backend: "https://github.com/ranastudent/inventory-backend" };

const FEATURES: { icon: string; title: string; text: string }[] = [
  { icon: "🧮", title: "Fast POS with barcode", text: "Scan with a barcode reader or the phone camera, take cash, bKash, Nagad or card, and print or share the receipt." },
  { icon: "💳", title: "Customer due (baki)", text: "Sell on credit, see what every customer owes, take part payments and share a statement." },
  { icon: "🚚", title: "Purchases and suppliers", text: "Record what you buy, what you paid and what you still owe. Stock goes up by itself." },
  { icon: "📈", title: "Reports and export", text: "Sales, profit and loss, stock value, top products and more, as CSV or PDF." },
  { icon: "✨", title: "Free AI helper", text: "Google Gemini writes a daily summary, suggests what to reorder and answers your questions." },
  { icon: "🌐", title: "Bangla and English", text: "Switch the language at any time, with a light or dark theme that is easy on the eyes." },
  { icon: "🏬", title: "Warehouses and batches", text: "Several shops or godowns, stock transfers, batch and expiry tracking for medicine and food." },
  { icon: "📱", title: "Works on any phone", text: "Install it as an app from the browser, or get the Android app. No setup, nothing to buy." }
];

function useInstallPrompt() {
  const [prompt, setPrompt] = useState<(Event & { prompt: () => Promise<void> }) | null>(null);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as Event & { prompt: () => Promise<void> });
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  return prompt;
}

function clock(s: number) {
  const whole = Math.floor(s);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

/** The guide video: mounted only when it scrolls near, never autoplays. */
function GuideVideo() {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [now, setNow] = useState(-1);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return setNear(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Links to /#guide open the guide straight away.
  useEffect(() => {
    if (window.location.hash === "#guide") setNear(true);
  }, []);

  const current = GUIDE_CHAPTERS.findLast((c) => c.start <= now + 0.2)?.start;

  function playFrom(start: number) {
    const v = video.current;
    if (!v) return;
    v.currentTime = start;
    v.play().catch(() => undefined);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <div ref={box} className="surface overflow-hidden rounded-2xl border p-1.5 shadow-pop">
        <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-900">
          {near ? (
            <video
              ref={video}
              controls
              playsInline
              preload="none"
              poster="/videos/stocksathi-guide-poster.jpg"
              width={1920}
              height={1080}
              className="h-full w-full"
              aria-label={t("StockSathi video guide")}
              onTimeUpdate={(e) => setNow(e.currentTarget.currentTime)}
            >
              <source src="/videos/stocksathi-guide.mp4" type="video/mp4" />
              <track default kind="captions" src="/videos/stocksathi-guide.en.vtt" srcLang="en" label="English" />
              <track kind="captions" src="/videos/stocksathi-guide.bn.vtt" srcLang="bn" label="বাংলা" />
            </video>
          ) : null}
        </div>
      </div>
      <nav aria-label={t("Parts of the video")} className="surface rounded-2xl border p-3">
        <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{t("Jump to a part")}</p>
        <ol className="max-h-[22rem] space-y-0.5 overflow-y-auto text-sm">
          {GUIDE_CHAPTERS.map((c) => (
            <li key={c.start}>
              <button
                type="button"
                disabled={!near}
                onClick={() => playFrom(c.start)}
                aria-current={c.start === current ? "step" : undefined}
                className={cn(
                  "flex w-full items-baseline gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-emerald-50 disabled:opacity-60",
                  c.start === current && "bg-emerald-50 font-semibold text-emerald-800"
                )}
              >
                <time className="w-9 flex-none text-xs tabular-nums text-slate-500">{clock(c.start)}</time>
                <span>{t(c.title)}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}

export function Landing() {
  const t = useT();
  const router = useRouter();
  const { user, loading, startDemo } = useAuth();
  const { waiting, run } = useSendWhenAwake();
  const [demoBusy, setDemoBusy] = useState(false);
  const [error, setError] = useState("");
  const install = useInstallPrompt();

  useEffect(() => {
    if (loading) return;
    if (user) router.replace("/dashboard");
    else delete document.documentElement.dataset.authed;
  }, [loading, user, router]);

  async function demo() {
    setError("");
    setDemoBusy(true);
    try {
      await run(() => startDemo("general"));
      router.replace("/dashboard");
    } catch (e) {
      setError(errorMessage(e));
      setDemoBusy(false);
    }
  }

  const primary = "press inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-base font-semibold text-white shadow-lg shadow-emerald-900/15 hover:brightness-110";
  const secondary =
    "press inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-800 hover:border-emerald-400 hover:bg-emerald-50 disabled:opacity-60";

  return (
    <>
      <div className="landing-wait min-h-screen items-center justify-center">
        <MascotMessage mood="think" />
      </div>
      <div className="landing relative min-h-screen overflow-x-hidden">
        <div aria-hidden className="pointer-events-none absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-emerald-300/30 blur-3xl dark:bg-emerald-500/15" />
        <div aria-hidden className="pointer-events-none absolute -right-24 top-72 h-96 w-96 rounded-full bg-amber-300/25 blur-3xl dark:bg-amber-500/10" />

        <header className="glass sticky top-0 z-30 border-b border-slate-200/70">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <Link href="/" className="flex items-center gap-2" aria-label="StockSathi">
              <Image src="/icons/icon-96.png" alt="" width={36} height={36} className="rounded-xl" priority />
              <span className="text-gradient text-xl font-extrabold tracking-tight">StockSathi</span>
            </Link>
            <nav className="ml-6 hidden items-center gap-5 text-sm font-medium text-slate-600 md:flex" aria-label={t("Page sections")}>
              <a href="#guide" className="hover:text-emerald-700">{t("Video guide")}</a>
              <a href="#features" className="hover:text-emerald-700">{t("Features")}</a>
              <a href="#app" className="hover:text-emerald-700">{t("Get the app")}</a>
            </nav>
            <div className="ml-auto flex items-center gap-2">
              <ThemeToggle className="hidden sm:inline-flex" />
              <LangSwitch />
              <Link href="/login" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 sm:inline-block">
                {t("Login")}
              </Link>
            </div>
          </div>
        </header>

        <main>
          <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 md:grid-cols-[1.15fr_1fr] md:pt-20">
            <div className="page-enter">
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                🇧🇩 {t("Free for shops in Bangladesh")}
              </p>
              <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                {t("Your shop's stock, sales and dues,")} <span className="text-gradient">{t("in one simple app.")}</span>
              </h1>
              <p className="mt-4 max-w-xl text-lg text-slate-600">
                {t("StockSathi is an inventory, POS and due (baki) app for grocery shops, pharmacies and small businesses. In Bangla and English, on your computer or phone.")}
              </p>
              {error && (
                <div className="mt-4 max-w-md">
                  <Alert>{error}</Alert>
                </div>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/register" className={primary}>
                  {t("Create free account")}
                </Link>
                <button type="button" onClick={demo} disabled={demoBusy} className={secondary}>
                  {demoBusy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : "🏪"}
                  {waiting ? t("Waiting for the server to wake up…") : t("Try the demo shop")}
                </button>
                <Link href="/login" className="press inline-flex items-center px-3 py-3 text-base font-semibold text-emerald-700 hover:underline">
                  {t("Login")} →
                </Link>
              </div>
              {waiting && (
                <div className="mt-3 max-w-md">
                  <WaitingForServer />
                </div>
              )}
              <p className="mt-4 text-sm text-slate-500">
                {t("The demo shop has sample data and is deleted after 24 hours. No card, no setup.")}{" "}
                <a href="#guide" className="font-medium text-emerald-700 hover:underline">
                  ▶ {t("How to use – watch the video")}
                </a>
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-sm" aria-hidden>
              <div className="surface relative rounded-3xl border p-6 text-center shadow-pop">
                <Mascot mood="wave" size={150} className="mx-auto text-slate-900" />
                <p className="mt-2 text-lg font-bold text-slate-800">{t("Hi, I'm Sathi!")}</p>
                <p className="text-sm text-slate-500">{t("I'll help you keep every taka in order.")}</p>
              </div>
              <div className="surface float-slow absolute -left-8 top-6 hidden rounded-2xl border px-4 py-3 shadow-pop sm:block">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{t("Today's sales")}</p>
                <p className="text-xl font-extrabold text-emerald-700">৳12,450</p>
              </div>
              <div className="surface float-slow-2 absolute -bottom-8 -right-6 hidden rounded-2xl border px-4 py-3 shadow-pop sm:block">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{t("Customer due")}</p>
                <p className="text-xl font-extrabold text-rose-600">৳3,200</p>
              </div>
            </div>
          </section>

          <section id="guide" className="scroll-mt-20 border-y border-slate-200/70 bg-white/40 py-16 dark:bg-transparent">
            <div className="mx-auto max-w-6xl px-4">
              <div className="mb-8 max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">{t("Video guide")}</p>
                <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{t("See how it works in {n} minutes", { n: GUIDE_MINUTES })}</h2>
                <p className="mt-2 text-slate-600">
                  {t("From the first login to the daily work: products, purchases, selling, dues, reports and AI. English voice, with English and Bangla captions (CC button).")}
                </p>
              </div>
              <GuideVideo />
              <p className="mt-3 text-xs text-slate-500">{t("Recorded on the live site with a demo shop: all names and numbers are invented. The voice is made by a computer.")}</p>
            </div>
          </section>

          <section id="features" className="scroll-mt-20 py-16">
            <div className="mx-auto max-w-6xl px-4">
              <div className="mb-8 max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">{t("Features")}</p>
                <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{t("Everything a shop needs, nothing it doesn't")}</h2>
              </div>
              <ul className="stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {FEATURES.map((f) => (
                  <li key={f.title} className="surface lift rounded-2xl border p-5 hover:-translate-y-0.5">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-2xl" aria-hidden>
                      {f.icon}
                    </span>
                    <h3 className="mt-3 font-bold text-slate-900">{t(f.title)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{t(f.text)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="app" className="scroll-mt-20 pb-16">
            <div className="mx-auto max-w-6xl px-4">
              <div className="surface grid items-center gap-8 overflow-hidden rounded-3xl border p-8 md:grid-cols-[1fr_auto] md:p-10">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">{t("Get the app")}</p>
                  <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{t("Keep your shop in your pocket")}</h2>
                  <p className="mt-2 max-w-xl text-slate-600">
                    {t("Install StockSathi from the browser (Chrome: menu ⋮ → Install app, iPhone Safari: Share → Add to Home Screen), or download the Android app.")}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a href={APK_URL} className={primary} target="_blank" rel="noopener noreferrer">
                      🤖 {t("Download Android app")}
                    </a>
                    {install && (
                      <button type="button" onClick={() => install.prompt().catch(() => undefined)} className={secondary}>
                        📲 {t("Install on this device")}
                      </button>
                    )}
                  </div>
                </div>
                <Mascot mood="celebrate" size={140} className="mx-auto text-slate-900" label={t("Sathi celebrates")} />
              </div>

              <div className="bg-brand mt-10 flex flex-col items-center gap-4 rounded-3xl px-6 py-10 text-center sm:flex-row sm:justify-between sm:text-left">
                <div>
                  <h2 className="text-2xl font-extrabold">{t("Ready to try it?")}</h2>
                  <p className="text-emerald-50/90">{t("Open the demo shop in one click, or create your free account.")}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <Link href="/register" className="press rounded-xl bg-white px-5 py-3 font-semibold text-emerald-800 hover:bg-emerald-50">
                    {t("Create free account")}
                  </Link>
                  <button type="button" onClick={demo} disabled={demoBusy} className="press rounded-xl border border-white/60 px-5 py-3 font-semibold text-white hover:bg-white/10 disabled:opacity-60">
                    🏪 {t("Try the demo shop")}
                  </button>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-slate-200/70 py-8 text-sm text-slate-500">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} StockSathi · {t("Made for shops in Bangladesh")}
            </p>
            <nav className="flex flex-wrap gap-4" aria-label={t("More links")}>
              <Link href="/login" className="hover:text-emerald-700">{t("Login")}</Link>
              <Link href="/register" className="hover:text-emerald-700">{t("Create free account")}</Link>
              <a href={GITHUB.frontend} className="hover:text-emerald-700" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href={GITHUB.backend} className="hover:text-emerald-700" target="_blank" rel="noopener noreferrer">API</a>
            </nav>
          </div>
        </footer>
      </div>
    </>
  );
}
