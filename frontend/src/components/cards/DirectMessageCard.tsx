import { Bookmark, CheckCircle2 } from "lucide-react";
import { Link } from "react-router-dom";
import { pickExplanation, useLang } from "../../app/contexts";
import { useMessageActions } from "../../features/useMessageActions";
import type { DirectMessageListItem } from "../../types";
import { ArabicText } from "../ArabicText";
import { CategoryBadge } from "../CategoryBadge";

export function DirectMessageCard({ message }: { message: DirectMessageListItem }) {
  const { toggleBookmark } = useMessageActions();
  const { t, lang } = useLang();

  return (
    <article className="glass-card rounded-2xl p-5 transition hover:border-gold/30">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryBadge category={message.category} />
          <span className="text-sm text-muted">{message.reference}</span>
          {message.is_done && (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-bright">
              <CheckCircle2 size={14} aria-hidden /> {t("common.done")}
            </span>
          )}
        </div>
        <button
          onClick={() => toggleBookmark(message.id, message.is_bookmarked)}
          aria-label={message.is_bookmarked ? "Remove bookmark" : "Add bookmark"}
          aria-pressed={message.is_bookmarked}
          className="rounded-lg p-2 hover:bg-hairline"
        >
          <Bookmark size={18} className={message.is_bookmarked ? "fill-gold text-gold" : "text-muted"} />
        </button>
      </div>

      <ArabicText text={message.arabic} size="md" className="line-clamp-2" />
      <p className="mt-3 line-clamp-2 text-sm text-muted">{message.simple_explanation}</p>

      {message.topics.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {message.topics.map((topic) => (
            <span key={topic.slug} className="rounded-full bg-hairline px-2.5 py-0.5 text-xs text-muted">
              {pickExplanation(lang, topic.name, topic.name_roman_urdu)}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <p className="mr-3 line-clamp-1 text-xs text-gold-soft/90">
          <span className="font-medium text-gold">{t("common.todaysAction")}</span>{" "}
          {pickExplanation(lang, message.daily_action, message.daily_action_roman_urdu)}
        </p>
        <Link
          to={`/app/messages/${message.id}`}
          className="shrink-0 rounded-xl bg-emerald-deep/20 px-4 py-2 text-sm font-medium text-emerald-bright hover:bg-emerald-deep/30"
        >
          {t("common.deepDive")}
        </Link>
      </div>
    </article>
  );
}
