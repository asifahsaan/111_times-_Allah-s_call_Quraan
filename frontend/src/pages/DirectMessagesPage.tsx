import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useLang, useLoginPrompt } from "../app/contexts";
import { DirectMessageCard } from "../components/cards/DirectMessageCard";
import { EmptyState, ErrorState, LoadingCards } from "../components/States";
import { TopSearch } from "../components/layout/TopSearch";
import { fetchDirectMessages } from "../services/api";
import { isLoggedIn } from "../services/auth";
import { CATEGORY_LABELS } from "../types";

export function DirectMessagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const q = searchParams.get("q") ?? "";
  const topic = searchParams.get("topic") ?? "";
  const loggedIn = isLoggedIn();
  const { t } = useLang();
  const { askLogin } = useLoginPrompt();

  const filters = [
    { key: "all", label: t("list.all") },
    { key: "ay_imaan_walo", label: CATEGORY_LABELS.ay_imaan_walo },
    { key: "ay_logo", label: CATEGORY_LABELS.ay_logo },
    { key: "ay_insaan", label: CATEGORY_LABELS.ay_insaan },
    { key: "bookmarked", label: t("common.bookmarked") },
    { key: "completed", label: t("list.completed") },
  ];

  const query = useQuery({
    queryKey: ["messages", filter, q, topic, page],
    queryFn: () =>
      fetchDirectMessages({
        category: ["ay_imaan_walo", "ay_logo", "ay_insaan"].includes(filter) ? filter : undefined,
        bookmarked: filter === "bookmarked",
        completed: filter === "completed",
        q: q || undefined,
        topic: topic || undefined,
        page,
      }),
  });

  const selectFilter = (key: string) => {
    if ((key === "bookmarked" || key === "completed") && !loggedIn) {
      askLogin();
      return;
    }
    setFilter(key);
    setPage(1);
  };

  const total = query.data?.count ?? 0;
  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">{t("list.title")}</h1>
      <p className="mb-5 text-sm text-muted">{t("list.subtitle")}</p>

      <div className="mb-4 lg:hidden">
        <TopSearch />
      </div>

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filters">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => selectFilter(f.key)}
            aria-pressed={filter === f.key}
            className={`rounded-full border px-4 py-1.5 text-sm transition ${
              filter === f.key
                ? "border-gold/50 bg-gold/15 text-gold"
                : "border-hairline text-muted hover:bg-hairline"
            }`}
          >
            {f.label}
          </button>
        ))}
        {(q || topic) && (
          <button
            onClick={() => setSearchParams({})}
            className="rounded-full border border-danger/40 px-4 py-1.5 text-sm text-danger hover:bg-danger/10"
          >
            {t("list.clearSearch")}{q ? `: "${q}"` : ""} ×
          </button>
        )}
      </div>

      {query.isLoading && <LoadingCards count={4} />}
      {query.isError && <ErrorState />}
      {query.data && query.data.results.length === 0 && (
        <EmptyState message={t("list.empty")} />
      )}

      <div className="space-y-4">
        {query.data?.results.map((message) => (
          <DirectMessageCard key={message.id} message={message} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-xl border border-hairline px-4 py-2 disabled:opacity-40"
          >
            {t("common.previous")}
          </button>
          <span className="text-muted">
            {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-hairline px-4 py-2 disabled:opacity-40"
          >
            {t("common.next")}
          </button>
        </div>
      )}
    </div>
  );
}
