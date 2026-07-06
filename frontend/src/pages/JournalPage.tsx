import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EmptyState, ErrorState, LoadingCards } from "../components/States";
import {
  createJournalEntry,
  deleteJournalEntry,
  fetchDirectMessage,
  fetchDirectMessages,
  fetchJournal,
  updateJournalEntry,
} from "../services/api";
import { pickExplanation, useLang } from "../app/contexts";
import { isLoggedIn } from "../services/auth";
import { CATEGORY_LABELS } from "../types";

export function JournalPage() {
  const [searchParams] = useSearchParams();
  const preselected = Number(searchParams.get("direct_address_id")) || undefined;
  const queryClient = useQueryClient();

  const [selectedId, setSelectedId] = useState<number | undefined>(preselected);
  const [body, setBody] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const loggedIn = isLoggedIn();
  const { t, lang } = useLang();

  const messages = useQuery({
    queryKey: ["messages", "journal-picker"],
    queryFn: () => fetchDirectMessages({ page: 1 }),
    enabled: loggedIn,
  });
  const selectedMessage = useQuery({
    queryKey: ["message", selectedId],
    queryFn: () => fetchDirectMessage(selectedId!),
    enabled: loggedIn && Boolean(selectedId),
  });
  const entries = useQuery({ queryKey: ["journal"], queryFn: () => fetchJournal(), enabled: loggedIn });

  useEffect(() => {
    if (!selectedId && messages.data?.results.length) {
      setSelectedId(messages.data.results[0].id);
    }
  }, [messages.data, selectedId]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["journal"] });
    queryClient.invalidateQueries({ queryKey: ["progress"] });
  };

  const save = useMutation({
    mutationFn: () => {
      if (editingId) {
        return updateJournalEntry(editingId, { direct_address_id: selectedId!, body });
      }
      return createJournalEntry({
        direct_address_id: selectedId!,
        prompt: selectedMessage.data
          ? pickExplanation(lang, selectedMessage.data.reflection_question, selectedMessage.data.reflection_question_roman_urdu)
          : "",
        body,
      });
    },
    onSuccess: () => {
      setBody("");
      setEditingId(null);
      invalidate();
    },
  });

  const remove = useMutation({ mutationFn: deleteJournalEntry, onSuccess: invalidate });

  if (!loggedIn) {
    return <EmptyState message={t("journal.loginFirst")} />;
  }

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">{t("journal.title")}</h1>
      <p className="mb-6 text-sm text-muted">{t("journal.private")}</p>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Editor */}
        <section className="glass-card h-fit rounded-2xl p-6" aria-label="Journal editor">
          <label htmlFor="da-select" className="mb-2 block text-sm font-medium">
            {t("journal.select")}
          </label>
          <select
            id="da-select"
            value={selectedId ?? ""}
            onChange={(e) => setSelectedId(Number(e.target.value))}
            className="mb-4 w-full rounded-xl border border-hairline bg-bg-2 px-4 py-2.5 text-sm"
          >
            {messages.data?.results.map((m) => (
              <option key={m.id} value={m.id}>
                {m.reference} — {CATEGORY_LABELS[m.category]}
              </option>
            ))}
          </select>

          {selectedMessage.data && (
            <p className="mb-4 rounded-xl bg-hairline p-3 text-sm text-muted">
              <span className="text-emerald-bright">{t("journal.prompt")}</span>{" "}
              {pickExplanation(lang, selectedMessage.data.reflection_question, selectedMessage.data.reflection_question_roman_urdu)}
            </p>
          )}

          <label htmlFor="journal-body" className="mb-2 block text-sm font-medium">
            {editingId ? t("journal.editTitle") : t("journal.todays")}
          </label>
          <textarea
            id="journal-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={6}
            placeholder={t("journal.placeholder")}
            className="w-full rounded-xl border border-hairline bg-bg-2 px-4 py-3 text-sm placeholder:text-muted/60 focus:border-gold/50 focus:outline-none"
          />
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => save.mutate()}
              disabled={!body.trim() || !selectedId || save.isPending}
              className="rounded-xl bg-emerald-deep px-5 py-2.5 text-sm font-semibold text-bg hover:bg-emerald-bright disabled:opacity-50"
            >
              {editingId ? t("common.update") : t("common.save")}
            </button>
            {editingId && (
              <button
                onClick={() => {
                  setEditingId(null);
                  setBody("");
                }}
                className="rounded-xl border border-hairline px-5 py-2.5 text-sm hover:bg-hairline"
              >
                {t("common.cancel")}
              </button>
            )}
          </div>
          {save.isError && <p className="mt-3 text-sm text-danger">{t("common.saveError")}</p>}
        </section>

        {/* Saved notes */}
        <section aria-label="Saved reflections">
          {entries.isLoading && <LoadingCards count={3} />}
          {entries.isError && <ErrorState />}
          {entries.data && entries.data.length === 0 && (
            <EmptyState message={t("journal.firstNote")} />
          )}
          <div className="space-y-4">
            {entries.data?.map((entry) => (
              <article key={entry.id} className="glass-card rounded-2xl p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <Link
                    to={`/app/messages/${entry.direct_address_id}`}
                    className="text-sm font-medium text-gold hover:underline"
                  >
                    {entry.reference}
                  </Link>
                  <span className="text-xs text-muted">
                    {new Date(entry.created_at).toLocaleDateString()}
                  </span>
                </div>
                {entry.prompt && <p className="mb-1 text-xs text-muted italic">{entry.prompt}</p>}
                <p className="line-clamp-3 text-sm leading-relaxed">{entry.body}</p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => {
                      setEditingId(entry.id);
                      setSelectedId(entry.direct_address_id);
                      setBody(entry.body);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted hover:bg-hairline hover:text-ink"
                  >
                    <Pencil size={13} aria-hidden /> {t("common.edit")}
                  </button>
                  <button
                    onClick={() => remove.mutate(entry.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-danger/80 hover:bg-danger/10"
                  >
                    <Trash2 size={13} aria-hidden /> {t("common.delete")}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
