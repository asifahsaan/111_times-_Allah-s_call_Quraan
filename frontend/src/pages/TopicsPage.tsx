import { useQuery } from "@tanstack/react-query";
import { Info } from "lucide-react";
import { Link } from "react-router-dom";
import { pickExplanation, useLang } from "../app/contexts";
import { EmptyState, ErrorState, LoadingCards } from "../components/States";
import { fetchJourneyStats, fetchTopics } from "../services/api";

export function TopicsPage() {
  const query = useQuery({ queryKey: ["topics"], queryFn: fetchTopics });
  const journey = useQuery({ queryKey: ["journey"], queryFn: fetchJourneyStats });
  const { t, lang } = useLang();

  if (query.isLoading) return <LoadingCards count={4} />;
  if (query.isError) return <ErrorState />;

  const topics = (query.data ?? []).filter((topic) => topic.message_count > 0);
  const imported = journey.data?.journey_total;

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">{t("topics.title")}</h1>
      <p className="mb-5 text-sm text-muted">{t("topics.subtitle")}</p>

      {/* Why these topics? */}
      <section className="glass-card mb-6 rounded-2xl border-l-2 border-l-gold/60 p-5">
        <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-gold">
          <Info size={15} aria-hidden /> {t("topics.whyTitle")}
        </h2>
        <p className="text-sm leading-relaxed text-muted">{t("topics.why")}</p>
        {imported !== undefined && imported < 111 && (
          <p className="mt-2 text-xs text-muted italic">{t("topics.sampleNote", { n: imported })}</p>
        )}
      </section>

      {topics.length === 0 && <EmptyState message={t("topics.empty")} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {topics.map((topic) => (
          <Link
            key={topic.slug}
            to={`/app/messages?topic=${topic.slug}`}
            className="glass-card rounded-2xl p-5 transition hover:border-gold/30"
          >
            <h2 className="font-semibold text-gold">{pickExplanation(lang, topic.name, topic.name_roman_urdu)}</h2>
            {topic.description && (
              <p className="mt-1 line-clamp-3 text-sm text-muted">
                {pickExplanation(lang, topic.description, topic.description_roman_urdu)}
              </p>
            )}
            <p className="mt-3 text-xs text-emerald-bright">
              {topic.message_count} {topic.message_count === 1 ? t("topics.message") : t("topics.messages")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
