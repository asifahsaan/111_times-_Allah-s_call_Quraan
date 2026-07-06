import { useQuery } from "@tanstack/react-query";
import {
  BookMarked,
  Bookmark,
  CheckCircle2,
  Compass,
  GraduationCap,
  HeartHandshake,
  MessageSquareQuote,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { pickExplanation, useLang } from "../app/contexts";
import { ArabicText } from "../components/ArabicText";
import { ThemeLangToggles } from "../components/layout/AppShell";
import { Footer } from "../components/layout/Footer";
import { OnboardingModal } from "../components/OnboardingModal";
import { useMessageActions } from "../features/useMessageActions";
import { fetchDailyMessage, fetchDirectMessages } from "../services/api";
import { isLoggedIn } from "../services/auth";

const journeySteps = [
  { title: "Read", text: "Arabic ayah + trusted translation." },
  { title: "Understand", text: "Simple Roman Urdu / English explanation." },
  { title: "Act", text: "One practical action for today." },
  { title: "Reflect", text: "Private journal prompt." },
  { title: "Continue", text: "Move through the 111 journey." },
];

const categories = [
  {
    title: "O you who believe",
    subtitle: "يَا أَيُّهَا الَّذِينَ آمَنُوا",
    text: "Direct training and commands for believers — speech, justice, taqwa, relationships.",
    tag: "Believer training",
  },
  {
    title: "O mankind",
    subtitle: "يَا أَيُّهَا النَّاسُ",
    text: "Universal guidance for all of humanity — creation, dignity, and true purpose.",
    tag: "Universal call",
  },
  {
    title: "O human being",
    subtitle: "يَا أَيُّهَا الْإِنسَانُ",
    text: "Personal wake-up calls for every human — from heedlessness to awareness.",
    tag: "Personal wake-up",
  },
];

const features = [
  { icon: Timer, title: "Daily Direct Message", text: "One ayah, one clear explanation, and one small action every day." },
  {
    icon: Compass,
    title: "Guidance by life situation",
    text: "Search in everyday words — even 'namaz' or 'gheebat' — and find the ayahs that speak to it.",
  },
  {
    icon: CheckCircle2,
    title: "Deep Dive without overload",
    text: "Beginner explanation first — tafsir and word notes stay optional.",
  },
  {
    icon: BookMarked,
    title: "Private reflection journal",
    text: "Each ayah asks a personal question. Your answers stay private to your account.",
  },
  {
    icon: GraduationCap,
    title: "111 journey progress",
    text: "The direct calls are organized into a course-style structured journey.",
  },
  {
    icon: HeartHandshake,
    title: "Reviewed, sourced content",
    text: "Arabic from the database, translations attributed, explanations editor-reviewed.",
  },
];

const topicChips = [
  { label: "Speech", slug: "speech" },
  { label: "Parents", slug: "family" },
  { label: "Justice", slug: "justice" },
  { label: "Business", slug: "business" },
  { label: "Taqwa", slug: "taqwa" },
  { label: "Gheebat", slug: "gheebat" },
  { label: "Tawbah", slug: "tawbah" },
];

function DailyHeroCard() {
  const { lang } = useLang();
  const { toggleBookmark, markDone, busy } = useMessageActions();
  const { data: preview } = useQuery({ queryKey: ["daily"], queryFn: () => fetchDailyMessage(), retry: false });

  if (!preview) {
    return (
      <div className="daily-card rounded-[34px] p-6">
        <p className="text-sm text-muted">
          Today's message will appear here once content is imported on the backend.
        </p>
      </div>
    );
  }

  return (
    <article className="daily-card rounded-[34px] p-6" aria-label="Today's direct message">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold">
          Today's Direct Message
        </span>
        <span className="text-sm font-semibold text-muted">{preview.reference}</span>
      </div>

      <ArabicText text={preview.arabic} size="lg" className="mt-4 text-right" />
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {pickExplanation(lang, preview.simple_explanation_english, preview.simple_explanation_roman_urdu)}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {[
          { label: "Allah's command", body: pickExplanation(lang, preview.command_summary, preview.command_summary_roman_urdu) },
          { label: "What to avoid", body: pickExplanation(lang, preview.avoid_summary, preview.avoid_summary_roman_urdu) || "—" },
          { label: "Today's action", body: pickExplanation(lang, preview.daily_action, preview.daily_action_roman_urdu) },
          {
            label: "Reflection",
            body: pickExplanation(lang, preview.reflection_question, preview.reflection_question_roman_urdu),
          },
        ].map((box) => (
          <div key={box.label} className="rounded-2xl border border-hairline bg-black/10 p-3 dark:bg-black/10">
            <b className="mb-1.5 block text-xs font-semibold text-gold">{box.label}</b>
            <p className="text-xs leading-relaxed text-muted">{box.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link
          to={`/app/messages/${preview.id}`}
          className="rounded-2xl bg-emerald-deep px-5 py-3 text-sm font-extrabold text-bg shadow-lg shadow-emerald-deep/25 hover:bg-emerald-bright"
        >
          Deep Dive
        </Link>
        <button
          onClick={() => toggleBookmark(preview.id, preview.is_bookmarked)}
          disabled={busy}
          aria-pressed={preview.is_bookmarked}
          className="inline-flex items-center gap-2 rounded-2xl border border-hairline px-5 py-3 text-sm font-semibold hover:bg-hairline"
        >
          <Bookmark size={15} className={preview.is_bookmarked ? "fill-gold text-gold" : ""} aria-hidden />
          {preview.is_bookmarked ? "Bookmarked" : "Bookmark"}
        </button>
        <button
          onClick={() => markDone(preview.id)}
          disabled={busy || preview.is_done}
          className="inline-flex items-center gap-2 rounded-2xl border border-hairline px-5 py-3 text-sm font-semibold hover:bg-hairline disabled:opacity-60"
        >
          <CheckCircle2 size={15} className={preview.is_done ? "text-emerald-bright" : ""} aria-hidden />
          {preview.is_done ? "Action Done" : "Mark Action Done"}
        </button>
      </div>
    </article>
  );
}

function TopicShowcase() {
  const { lang } = useLang();
  const [activeSlug, setActiveSlug] = useState(topicChips[0].slug);
  const result = useQuery({
    queryKey: ["landing-topic-demo", activeSlug],
    queryFn: () => fetchDirectMessages({ topic: activeSlug, page: 1 }),
  });
  const match = result.data?.results[0];

  return (
    <div className="topic-showcase grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
      <div className="glass-card rounded-[30px] p-6">
        <div className="flex items-center gap-2.5 rounded-2xl border border-hairline bg-black/10 px-4 py-3.5 text-sm text-muted">
          <Search size={16} aria-hidden />
          Search: speech, parents, justice, business, taqwa...
        </div>
        <div className="mt-4 flex flex-wrap gap-2.5">
          {topicChips.map((chip) => (
            <button
              key={chip.slug}
              className="chip"
              aria-pressed={activeSlug === chip.slug}
              onClick={() => setActiveSlug(chip.slug)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <article className="hero-card rounded-[30px] p-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-xs font-bold text-gold">
          Relevant Direct Message
        </span>
        {match ? (
          <>
            <p className="mt-3.5 text-sm font-semibold text-muted">{match.reference}</p>
            <ArabicText text={match.arabic} size="lg" className="my-3 text-right" />
            <p className="text-sm leading-relaxed text-muted">{match.simple_explanation}</p>
            <div className="mt-4 rounded-2xl border border-hairline bg-black/10 p-3.5">
              <b className="mb-1.5 block text-xs font-semibold text-gold">Today's action</b>
              <p className="text-xs leading-relaxed text-muted">
                {pickExplanation(lang, match.daily_action, match.daily_action_roman_urdu)}
              </p>
            </div>
            <Link
              to={`/app/messages/${match.id}`}
              className="mt-4 inline-block rounded-xl bg-emerald-deep/20 px-4 py-2 text-sm font-semibold text-emerald-bright hover:bg-emerald-deep/30"
            >
              Open Deep Dive
            </Link>
          </>
        ) : (
          <p className="mt-4 text-sm text-muted">
            {result.isLoading ? "Searching…" : "No approved message for this topic yet."}
          </p>
        )}
      </article>
    </div>
  );
}

export function LandingPage() {
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const loggedIn = isLoggedIn();

  return (
    <div className="min-h-screen text-ink">
      <header className="sticky top-0 z-50 border-b border-hairline bg-bg-2/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-6 py-3.5 md:px-10">
          <a href="#top" className="flex items-center gap-2.5 font-black tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-gold/30 bg-gradient-to-br from-gold/20 to-emerald-bright/10 text-gold-soft">
              ☾
            </span>
            111 Qur'an
          </a>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {[
              { href: "#concept", label: "Concept" },
              { href: "#journey", label: "How it works" },
              { href: "#topics", label: "Topics" },
              { href: "#trust", label: "Trust" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2.5 text-sm font-bold text-muted transition hover:bg-hairline hover:text-ink"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeLangToggles />
            {loggedIn ? (
              <Link
                to="/app"
                className="rounded-2xl bg-emerald-deep px-4 py-2.5 text-sm font-extrabold text-bg shadow-lg shadow-emerald-deep/25 hover:bg-emerald-bright"
              >
                Open App
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden rounded-2xl px-4 py-2.5 text-sm font-bold text-muted hover:text-ink sm:inline-block">
                  Login
                </Link>
                <button
                  onClick={() => setOnboardingOpen(true)}
                  className="rounded-2xl bg-emerald-deep px-4 py-2.5 text-sm font-extrabold text-bg shadow-lg shadow-emerald-deep/25 hover:bg-emerald-bright"
                >
                  Start Journey
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="px-6 py-16 md:px-10 md:py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-bold text-gold">
                <Sparkles size={14} aria-hidden /> 111 Direct Messages from Qur'an
              </span>
              <h1 className="mt-5 max-w-2xl text-[42px] leading-[0.98] font-black tracking-tight md:text-6xl lg:text-7xl">
                Understand Allah's call to you —{" "}
                <span className="text-gold">simple, structured, actionable.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                In the Qur'an, Allah addresses you directly: <strong className="text-ink">"O you who believe"</strong>,{" "}
                <strong className="text-ink">"O mankind"</strong>, <strong className="text-ink">"O human being"</strong>.
                This app walks you through those 111 direct addresses with a simple explanation, a clear command, and
                one practical action for today.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                {loggedIn ? (
                  <Link
                    to="/app"
                    className="rounded-2xl bg-emerald-deep px-7 py-3.5 font-extrabold text-bg shadow-lg shadow-emerald-deep/25 hover:bg-emerald-bright"
                  >
                    Open App
                  </Link>
                ) : (
                  <button
                    onClick={() => setOnboardingOpen(true)}
                    className="rounded-2xl bg-emerald-deep px-7 py-3.5 font-extrabold text-bg shadow-lg shadow-emerald-deep/25 hover:bg-emerald-bright"
                  >
                    Start 111 Journey
                  </button>
                )}
                <a href="#daily" className="rounded-2xl border border-hairline px-7 py-3.5 font-bold hover:bg-hairline">
                  Explore Today's Message
                </a>
              </div>
              <div className="mt-7 grid max-w-xl grid-cols-4 gap-2.5">
                {[
                  { value: "111", label: "Direct calls journey" },
                  { value: "3", label: "Core categories" },
                  { value: "1", label: "Daily action" },
                  { value: "✓", label: "Reviewed content" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-hairline bg-hairline p-3.5">
                    <b className="block text-xl text-gold">{stat.value}</b>
                    <span className="mt-1.5 block text-xs leading-tight text-muted">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div id="daily">
              <DailyHeroCard />
            </div>
          </div>
        </section>

        {/* Journey strip */}
        <section className="px-6 pb-9 md:px-10" id="journey">
          <div className="glass-card mx-auto grid max-w-7xl grid-cols-1 divide-y divide-hairline overflow-hidden rounded-3xl sm:grid-cols-5 sm:divide-x sm:divide-y-0">
            {journeySteps.map((step, i) => (
              <div key={step.title} className="p-5 text-center">
                <span className="mx-auto mb-2 grid h-8 w-8 place-items-center rounded-full bg-gold font-black text-bg">
                  {i + 1}
                </span>
                <b className="block text-sm">{step.title}</b>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quote banner — the Prophet's ﷺ words on learning the Qur'an */}
        <section className="px-6 py-12 md:px-10">
          <div className="hero-card mx-auto max-w-3xl rounded-[30px] p-8 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold">
              Why understanding matters
            </span>
            <p className="arabic mt-5 text-2xl text-gold-soft md:text-3xl" lang="ar" dir="rtl">
              خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ
            </p>
            <blockquote className="mx-auto mt-4 max-w-xl leading-relaxed text-ink/90 italic">
              "The best of you are those who learn the Qur'an and teach it."
            </blockquote>
            <cite className="mt-2.5 block text-sm text-muted not-italic">
              — Prophet Muhammad ﷺ, Sahih al-Bukhari 5027
            </cite>
          </div>
        </section>

        {/* Problem / concept */}
        <section className="px-6 py-12 md:px-10" id="concept">
          <div className="glass-card mx-auto grid max-w-7xl items-center gap-6 rounded-[34px] p-8 md:grid-cols-2 md:p-10">
            <div>
              <div className="text-xs font-black tracking-widest text-gold uppercase">The real problem</div>
              <h2 className="mt-3 text-3xl leading-tight font-black tracking-tight md:text-4xl">
                A full Qur'an app is powerful, but <span className="text-gold">where do you even start?</span>
              </h2>
              <p className="mt-4 leading-relaxed text-muted">
                Full Qur'an apps are comprehensive — and that's exactly what makes them overwhelming for a
                beginner. 111 Qur'an starts you exactly where Allah called out directly:{" "}
                <strong className="text-ink">O you who believe</strong>, <strong className="text-ink">O mankind</strong>,{" "}
                <strong className="text-ink">O human being</strong>.
              </p>
            </div>
            <div className="grid gap-3">
              {[
                "One ayah at a time, not an overwhelming database.",
                "Simple meaning first, deeper tafsir only when you want it.",
                "Every message ends with one action you can do today.",
              ].map((line) => (
                <div key={line} className="flex items-start gap-3 rounded-2xl border border-hairline bg-hairline p-3.5">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-bright/15 font-black text-emerald-bright">
                    ✓
                  </span>
                  <span className="leading-relaxed text-muted">{line}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Three kinds of call */}
        <section className="px-6 py-12 md:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="ornate-divider mb-10 text-sm">
              <span className="px-2">Three kinds of call</span>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {categories.map((c) => (
                <div key={c.title} className="glass-card rounded-[26px] p-6 text-center">
                  <p className="arabic mb-2 text-2xl text-gold-soft" lang="ar" dir="rtl">
                    {c.subtitle}
                  </p>
                  <h3 className="text-lg font-bold text-gold">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{c.text}</p>
                  <span className="mt-3.5 inline-block rounded-full bg-emerald-bright/10 px-2.5 py-1.5 text-xs font-extrabold text-emerald-bright">
                    {c.tag}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="px-6 py-12 md:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <div className="text-xs font-black tracking-widest text-gold uppercase">What you can do here</div>
              <h2 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
                Beginner-friendly, but depth available when you need it.
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, text }) => (
                <div key={title} className="glass-card min-h-[190px] rounded-[26px] p-6 transition hover:border-gold/30">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-bright/15 text-emerald-bright">
                    <Icon size={20} aria-hidden />
                  </div>
                  <h3 className="mt-3.5 font-bold text-gold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Topic showcase */}
        <section className="px-6 py-12 md:px-10" id="topics">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <div className="text-xs font-black tracking-widest text-gold uppercase">Guidance by situation</div>
              <h2 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
                Reach the Qur'an's direct call from your own life situation.
              </h2>
              <p className="mt-4 leading-relaxed text-muted">
                No need to remember a surah or page number — search "speech", "parents", "justice", or "gheebat"
                and the app finds the relevant direct messages. Try a chip below; it's a live search.
              </p>
            </div>
            <TopicShowcase />
          </div>
        </section>

        {/* Trust */}
        <section className="px-6 py-12 md:px-10" id="trust">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto mb-10 max-w-2xl text-center">
              <div className="text-xs font-black tracking-widest text-gold uppercase">Content you can trust</div>
              <h2 className="mt-3 flex items-center justify-center gap-2 text-3xl font-black tracking-tight md:text-4xl">
                <ShieldCheck className="text-emerald-bright" size={30} aria-hidden /> More important than a beautiful UI.
              </h2>
            </div>
            <div className="glass-card grid gap-4 rounded-[30px] p-8 md:grid-cols-2">
              {[
                { b: "Qur'an Arabic text", rest: " comes from the database — never edited by hand." },
                { b: "Translations", rest: " are attributed to their selected edition/source." },
                { b: "Explanations", rest: " are published only after editorial review." },
                { b: "Guided Help", rest: " retrieves from approved content only — it is not a fatwa system." },
              ].map((item) => (
                <div key={item.b} className="flex items-start gap-3 text-muted">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-bright/15 font-black text-emerald-bright">
                    ✓
                  </span>
                  <span className="leading-relaxed">
                    <b className="text-ink">{item.b}</b>
                    {item.rest}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="px-6 py-16 text-center md:px-10 md:py-20">
          <MessageSquareQuote size={30} className="mx-auto mb-4 text-gold" aria-hidden />
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-2 text-xs font-bold text-gold">
            Start with one message today
          </span>
          <h2 className="mx-auto mt-4 max-w-3xl text-3xl leading-tight font-black tracking-tight md:text-5xl">
            Allah has already called you — <span className="text-gold">now we listen, understand, and answer.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted">
            111 Qur'an keeps V1 simple: one daily message, one clear command, one action, one reflection. That is
            what builds the daily connection.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {loggedIn ? (
              <Link
                to="/app"
                className="rounded-2xl bg-emerald-deep px-9 py-4 font-extrabold text-bg shadow-lg shadow-emerald-deep/25 hover:bg-emerald-bright"
              >
                Open App
              </Link>
            ) : (
              <button
                onClick={() => setOnboardingOpen(true)}
                className="rounded-2xl bg-emerald-deep px-9 py-4 font-extrabold text-bg shadow-lg shadow-emerald-deep/25 hover:bg-emerald-bright"
              >
                Start 111 Journey
              </button>
            )}
            <a href="#daily" className="rounded-2xl border border-hairline px-9 py-4 font-bold hover:bg-hairline">
              View Today's Message
            </a>
          </div>
        </section>
      </main>

      <Footer />

      <OnboardingModal open={onboardingOpen} onClose={() => setOnboardingOpen(false)} />
    </div>
  );
}
