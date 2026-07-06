import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BookMarked, CheckCircle2, PenLine, Tags } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { pickExplanation, useLang } from "../app/contexts";
import { DailyMessageCard } from "../components/cards/DailyMessageCard";
import { CategoryBadge } from "../components/CategoryBadge";
import { ErrorState, LoadingCards } from "../components/States";
import {
  fetchDailyMessage,
  fetchJournal,
  fetchJourneyStats,
  fetchProfile,
  fetchProgressSummary,
  fetchTopics,
} from "../services/api";
import { isLoggedIn } from "../services/auth";

export function DashboardPage() {
  const [afterOrder, setAfterOrder] = useState<number | undefined>(undefined);
  const loggedIn = isLoggedIn();
  const { t, lang } = useLang();

  const daily = useQuery({ queryKey: ["daily", afterOrder], queryFn: () => fetchDailyMessage(afterOrder) });
  const journey = useQuery({ queryKey: ["journey"], queryFn: fetchJourneyStats });
  const topics = useQuery({ queryKey: ["topics"], queryFn: fetchTopics });
  const progress = useQuery({ queryKey: ["progress"], queryFn: fetchProgressSummary, enabled: loggedIn });
  const journal = useQuery({ queryKey: ["journal"], queryFn: () => fetchJournal(), enabled: loggedIn });
  const profile = useQuery({ queryKey: ["profile"], queryFn: fetchProfile, enabled: loggedIn });

  if (daily.isLoading) return <LoadingCards count={2} />;
  if (daily.isError || !daily.data) return <ErrorState message={t("dash.errorSeed")} />;

  const message = daily.data;
  const stats = journey.data;
  const done = stats?.done ?? 0;
  const total = stats?.journey_total ?? message.journey_total ?? 0;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const goal = profile.data?.goal ?? "daily_action";

  return (
    <div className="space-y-6">
      {loggedIn && <p className="text-sm text-muted italic">{t(`dash.goal.${goal}`)}</p>}

      <DailyMessageCard message={message} onNext={() => setAfterOrder(message.display_order)} />

      {/* Journey progress */}
      {stats && (
        <section className="glass-card rounded-2xl p-6" aria-label="Journey progress">
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-gold">{t("dash.journey")}</h2>
            <span className="text-xs text-muted">
              {done} {t("dash.ofMessages")} {stats.journey_total}
              {stats.journey_total < stats.planned_total && ` (${stats.journey_total}/${stats.planned_total} imported)`}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-hairline-strong" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-deep to-gold transition-all"
              style={{ width: `${Math.max(percent, 2)}%` }}
            />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {stats.categories.map((cat) => (
              <Link
                key={cat.key}
                to={`/app/messages`}
                className="rounded-xl bg-hairline p-3 transition hover:bg-hairline-strong"
              >
                <CategoryBadge category={cat.key} />
                <p className="mt-2 text-xs text-muted">
                  {loggedIn ? `${cat.done}/${cat.total}` : cat.total} {loggedIn ? t("course.complete") : ""}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Personal stats */}
      {loggedIn && progress.data && (
        <section className="grid grid-cols-3 gap-4" aria-label="Progress summary">
          {[
            { label: t("dash.actionsDone"), value: progress.data.actions_done, icon: CheckCircle2 },
            { label: t("dash.bookmarks"), value: progress.data.bookmarks, icon: BookMarked },
            { label: t("dash.reflections"), value: progress.data.journal_entries, icon: PenLine },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="glass-card rounded-2xl p-4 text-center">
              <Icon size={16} className="mx-auto mb-1 text-emerald-bright" aria-hidden />
              <p className="text-2xl font-bold text-gold">{value}</p>
              <p className="mt-1 text-xs text-muted">{label}</p>
            </div>
          ))}
        </section>
      )}

      {/* Quick topics */}
      {topics.data && topics.data.length > 0 && (
        <section className="glass-card rounded-2xl p-6" aria-label="Topics">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gold">
              <Tags size={15} aria-hidden /> {t("dash.exploreTopics")}
            </h2>
            <Link to="/app/topics" className="flex items-center gap-1 text-xs text-emerald-bright hover:underline">
              {t("nav.topics")} <ArrowRight size={13} aria-hidden />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {topics.data.slice(0, 8).map((topic) => (
              <Link
                key={topic.slug}
                to={`/app/messages?topic=${topic.slug}`}
                className="rounded-full border border-hairline px-3.5 py-1.5 text-xs text-muted transition hover:border-gold/40 hover:text-gold"
              >
                {pickExplanation(lang, topic.name, topic.name_roman_urdu)} · {topic.message_count}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recent reflections */}
      {loggedIn && journal.data && journal.data.length > 0 && (
        <section className="glass-card rounded-2xl p-6" aria-label="Recent reflections">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gold">{t("dash.recentReflections")}</h2>
            <Link to="/app/journal" className="flex items-center gap-1 text-xs text-emerald-bright hover:underline">
              {t("nav.journal")} <ArrowRight size={13} aria-hidden />
            </Link>
          </div>
          <div className="space-y-3">
            {journal.data.slice(0, 2).map((entry) => (
              <Link
                key={entry.id}
                to={`/app/messages/${entry.direct_address_id}`}
                className="block rounded-xl bg-hairline p-3 transition hover:bg-hairline-strong"
              >
                <p className="text-xs font-medium text-gold">{entry.reference}</p>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{entry.body}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!loggedIn && (
        <p className="text-center text-sm text-muted">
          <Link to="/login" className="text-gold underline">
            {t("dash.loginWord")}
          </Link>{" "}
          {t("dash.loginCta")}
        </p>
      )}
    </div>
  );
}
