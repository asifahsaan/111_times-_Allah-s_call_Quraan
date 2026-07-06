import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Bookmark, CheckCircle2, PenLine } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { pickExplanation, useLang } from "../app/contexts";
import { ArabicText } from "../components/ArabicText";
import { CategoryBadge } from "../components/CategoryBadge";
import { ReviewStatusBadge } from "../components/ReviewStatusBadge";
import { ErrorState, LoadingCards } from "../components/States";
import { useMessageActions } from "../features/useMessageActions";
import { fetchDirectMessage } from "../services/api";

const tabs = ["Meaning", "Action", "Words", "Tafsir", "Related"] as const;
type Tab = (typeof tabs)[number];
const tabKeys: Record<Tab, string> = {
  Meaning: "detail.meaning",
  Action: "detail.action",
  Words: "detail.words",
  Tafsir: "detail.tafsir",
  Related: "detail.related",
};

export function DirectMessageDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("Meaning");
  const { toggleBookmark, markDone, busy } = useMessageActions();
  const { t, lang } = useLang();

  const query = useQuery({
    queryKey: ["message", id],
    queryFn: () => fetchDirectMessage(Number(id)),
    enabled: Boolean(id),
  });

  if (query.isLoading) return <LoadingCards count={2} />;
  if (query.isError || !query.data) return <ErrorState message={t("detail.notFound")} />;

  const m = query.data;

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted hover:text-ink"
      >
        <ArrowLeft size={16} aria-hidden /> {t("common.back")}
      </button>

      <div className="hero-card rounded-3xl p-6 md:p-8">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <CategoryBadge category={m.category} />
          <span className="text-sm text-muted">{m.reference}</span>
          <ReviewStatusBadge status={m.review_status} />
        </div>
        {m.display_title && <h1 className="mb-4 text-xl font-bold">{m.display_title}</h1>}

        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-1 border-b border-hairline" role="tablist">
          {tabs.map((tabName) => (
            <button
              key={tabName}
              role="tab"
              aria-selected={tab === tabName}
              onClick={() => setTab(tabName)}
              className={`px-4 py-2.5 text-sm transition ${
                tab === tabName ? "border-b-2 border-gold font-medium text-gold" : "text-muted hover:text-ink"
              }`}
            >
              {t(tabKeys[tabName])}
            </button>
          ))}
        </div>

        {tab === "Meaning" && (
          <div className="space-y-5">
            <ArabicText text={m.arabic} size="xl" />
            <div>
              <p className="leading-relaxed text-ink/90 italic">"{m.translation.text}"</p>
              <p className="mt-1 text-xs text-muted">— {m.translation.edition_identifier}</p>
            </div>
            <div className="rounded-2xl bg-hairline p-4">
              <h2 className="mb-2 text-sm font-semibold text-gold">{t("detail.simpleExplanation")}</h2>
              <p className="text-sm leading-relaxed">
                {pickExplanation(lang, m.simple_explanation_english, m.simple_explanation_roman_urdu)}
              </p>
              {m.simple_explanation_english && m.simple_explanation_roman_urdu && (
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {lang === "roman_urdu" ? m.simple_explanation_english : m.simple_explanation_roman_urdu}
                </p>
              )}
            </div>
          </div>
        )}

        {tab === "Action" && (
          <div className="grid gap-4 md:grid-cols-2">
            {[
              {
                title: t("detail.command"),
                body: pickExplanation(lang, m.command_summary, m.command_summary_roman_urdu),
                style: "border-emerald-deep/40 bg-emerald-deep/10",
              },
              {
                title: t("detail.avoid"),
                body: pickExplanation(lang, m.avoid_summary, m.avoid_summary_roman_urdu) || "—",
                style: "border-danger/30 bg-danger/10",
              },
              {
                title: t("detail.dailyAction"),
                body: pickExplanation(lang, m.daily_action, m.daily_action_roman_urdu),
                style: "border-gold/30 bg-gold/10",
              },
              {
                title: t("detail.reflectionQ"),
                body: pickExplanation(lang, m.reflection_question, m.reflection_question_roman_urdu),
                style: "border-hairline bg-hairline",
              },
            ].map((card) => (
              <div key={card.title} className={`rounded-2xl border p-5 ${card.style}`}>
                <h2 className="mb-2 text-sm font-semibold text-gold">{card.title}</h2>
                <p className="text-sm leading-relaxed">{card.body}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "Words" &&
          (m.word_notes.length === 0 ? (
            <p className="text-sm text-muted">{t("detail.noWords")}</p>
          ) : (
            <div className="space-y-3">
              {m.word_notes.map((w) => (
                <div key={w.id} className="flex flex-wrap items-baseline gap-3 rounded-2xl bg-hairline p-4">
                  <span className="arabic text-xl text-gold-soft" lang="ar" dir="rtl">
                    {w.arabic_word}
                  </span>
                  {w.transliteration && <span className="text-sm text-muted italic">{w.transliteration}</span>}
                  <span className="text-sm">{w.simple_meaning}</span>
                  {w.note && <p className="w-full text-sm text-muted">{w.note}</p>}
                </div>
              ))}
            </div>
          ))}

        {tab === "Tafsir" &&
          (m.tafsir_notes.length === 0 ? (
            <p className="text-sm text-muted">{t("detail.noTafsir")}</p>
          ) : (
            <div className="space-y-4">
              {m.tafsir_notes.map((t) => (
                <div key={t.id} className="rounded-2xl bg-hairline p-5">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {t.title && <h3 className="font-semibold">{t.title}</h3>}
                    <ReviewStatusBadge status={t.status} />
                  </div>
                  <p className="text-sm leading-relaxed">{t.summary}</p>
                  <p className="mt-3 text-xs text-muted">
                    Source: {t.source_name}
                    {t.source_reference ? ` — ${t.source_reference}` : ""}
                  </p>
                </div>
              ))}
            </div>
          ))}

        {tab === "Related" &&
          (m.related.length === 0 ? (
            <p className="text-sm text-muted">{t("detail.noRelated")}</p>
          ) : (
            <div className="space-y-3">
              {m.related.map((r) => (
                <Link
                  key={r.direct_address_id}
                  to={`/app/messages/${r.direct_address_id}`}
                  className="block rounded-2xl bg-hairline p-4 hover:bg-hairline-strong"
                >
                  <span className="text-sm font-medium">{r.reference}</span>
                  {r.display_title && <span className="ml-2 text-sm text-muted">{r.display_title}</span>}
                  <span className="ml-2 rounded-full bg-hairline-strong px-2 py-0.5 text-xs text-muted">
                    {r.relation_type.replace("_", " ")}
                  </span>
                </Link>
              ))}
            </div>
          ))}

        {/* Sticky actions */}
        <div className="mt-8 flex flex-wrap gap-3 border-t border-hairline pt-6">
          <button
            onClick={() => toggleBookmark(m.id, m.is_bookmarked)}
            disabled={busy}
            aria-pressed={m.is_bookmarked}
            className="inline-flex items-center gap-2 rounded-xl border border-hairline px-4 py-2.5 text-sm hover:bg-hairline"
          >
            <Bookmark size={16} className={m.is_bookmarked ? "fill-gold text-gold" : ""} aria-hidden />
            {m.is_bookmarked ? t("common.bookmarked") : t("common.bookmark")}
          </button>
          <button
            onClick={() => markDone(m.id)}
            disabled={busy || m.is_done}
            className="inline-flex items-center gap-2 rounded-xl border border-hairline px-4 py-2.5 text-sm hover:bg-hairline disabled:opacity-60"
          >
            <CheckCircle2 size={16} className={m.is_done ? "text-emerald-bright" : ""} aria-hidden />
            {m.is_done ? t("common.done") : t("common.markDone")}
          </button>
          <Link
            to={`/app/journal?direct_address_id=${m.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-deep/20 px-4 py-2.5 text-sm font-medium text-emerald-bright hover:bg-emerald-deep/30"
          >
            <PenLine size={16} aria-hidden /> {t("common.writeReflection")}
          </Link>
        </div>
      </div>
    </div>
  );
}
