import { Bookmark, CheckCircle2, ChevronRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { pickExplanation, useLang } from "../../app/contexts";
import { useMessageActions } from "../../features/useMessageActions";
import type { DirectMessageDetail } from "../../types";
import { ArabicText } from "../ArabicText";
import { CategoryBadge } from "../CategoryBadge";

interface Props {
  message: DirectMessageDetail;
  onNext?: () => void;
}

export function DailyMessageCard({ message, onNext }: Props) {
  const { toggleBookmark, markDone, busy } = useMessageActions();
  const { t, lang } = useLang();

  return (
    <section className="hero-card rounded-3xl p-6 md:p-8" aria-label="Today's direct message">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Sparkles size={16} className="text-gold" aria-hidden />
        <span className="text-xs tracking-wide text-gold uppercase">{t("dash.today")}</span>
        <CategoryBadge category={message.category} />
        <span className="text-sm text-muted">{message.reference}</span>
      </div>

      <ArabicText text={message.arabic} size="xl" />
      <p className="mt-4 text-sm leading-relaxed text-ink/90 italic">"{message.translation.text}"</p>
      <p className="mt-1 text-xs text-muted">— {message.translation.edition_identifier}</p>

      <p className="mt-5 leading-relaxed text-ink">
        {pickExplanation(lang, message.simple_explanation_english, message.simple_explanation_roman_urdu)}
      </p>

      <div className="mt-5 rounded-2xl border border-gold/25 bg-gold/10 p-4">
        <p className="text-sm">
          <span className="font-semibold text-gold">{t("common.todaysAction")}</span>{" "}
          {pickExplanation(lang, message.daily_action, message.daily_action_roman_urdu)}
        </p>
      </div>

      <p className="mt-4 text-sm text-muted">
        <span className="text-emerald-bright">{t("common.reflection")}</span>{" "}
        {pickExplanation(lang, message.reflection_question, message.reflection_question_roman_urdu)}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to={`/app/messages/${message.id}`}
          className="rounded-xl bg-emerald-deep px-5 py-2.5 text-sm font-semibold text-bg hover:bg-emerald-bright"
        >
          {t("common.deepDive")}
        </Link>
        <button
          onClick={() => toggleBookmark(message.id, message.is_bookmarked)}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-xl border border-hairline px-4 py-2.5 text-sm hover:bg-hairline"
          aria-pressed={message.is_bookmarked}
        >
          <Bookmark size={16} className={message.is_bookmarked ? "fill-gold text-gold" : ""} aria-hidden />
          {message.is_bookmarked ? t("common.bookmarked") : t("common.bookmark")}
        </button>
        <button
          onClick={() => markDone(message.id)}
          disabled={busy || message.is_done}
          className="inline-flex items-center gap-2 rounded-xl border border-hairline px-4 py-2.5 text-sm hover:bg-hairline disabled:opacity-60"
        >
          <CheckCircle2 size={16} className={message.is_done ? "text-emerald-bright" : ""} aria-hidden />
          {message.is_done ? t("common.done") : t("common.markDone")}
        </button>
        {onNext && (
          <button
            onClick={onNext}
            className="inline-flex items-center gap-1 rounded-xl px-4 py-2.5 text-sm text-muted hover:bg-hairline hover:text-ink"
          >
            {t("common.nextMessage")} <ChevronRight size={16} aria-hidden />
          </button>
        )}
      </div>
    </section>
  );
}
