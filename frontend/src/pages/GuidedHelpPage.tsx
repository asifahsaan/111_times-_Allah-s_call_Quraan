import { useMutation } from "@tanstack/react-query";
import { Info, SendHorizonal } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { pickExplanation, useLang } from "../app/contexts";
import { ArabicText } from "../components/ArabicText";
import { guidedHelpQuery } from "../services/api";
import type { GuidedHelpResponse } from "../types";

interface ChatItem {
  role: "user" | "assistant";
  text: string;
  response?: GuidedHelpResponse;
}

const suggestions = [
  "I want to control my speech",
  "namaz par dhyan nahi lagta",
  "justice in business",
  "parents ke bare mein",
];

export function GuidedHelpPage() {
  const [input, setInput] = useState("");
  const [chat, setChat] = useState<ChatItem[]>([]);
  const { t, lang } = useLang();

  const ask = useMutation({
    mutationFn: (query: string) => guidedHelpQuery(query, lang),
    onSuccess: (response) => {
      setChat((prev) => [...prev, { role: "assistant", text: response.message, response }]);
    },
    onError: () => {
      setChat((prev) => [...prev, { role: "assistant", text: t("help.error") }]);
    },
  });

  const submit = (question: string) => {
    const q = question.trim();
    if (!q || ask.isPending) return;
    setChat((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    ask.mutate(q);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-1 text-2xl font-bold">{t("help.title")}</h1>
      <p className="mb-4 text-sm text-muted">{t("help.subtitle")}</p>

      {/* What can it do */}
      <section className="glass-card mb-6 rounded-2xl border-l-2 border-l-emerald-deep/60 p-5">
        <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
          <Info size={15} className="mt-0.5 shrink-0 text-emerald-bright" aria-hidden />
          <span>{t("help.what")}</span>
        </p>
      </section>

      {chat.length === 0 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => submit(s)}
              className="rounded-full border border-hairline px-4 py-2 text-sm text-muted hover:bg-hairline hover:text-ink"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div className="mb-6 space-y-4">
        {chat.map((item, i) =>
          item.role === "user" ? (
            <div key={i} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-emerald-deep/25 p-4 text-sm">
              {item.text}
            </div>
          ) : (
            <div key={i} className="max-w-full space-y-3">
              <div className="glass-card max-w-[85%] rounded-2xl rounded-bl-md p-4 text-sm">{item.text}</div>

              {item.response?.results.map((r) => (
                <div key={r.direct_address_id} className="glass-card rounded-2xl p-5">
                  <p className="mb-2 text-sm font-medium text-gold">{r.reference}</p>
                  <ArabicText text={r.arabic} size="md" className="line-clamp-2" />
                  <p className="mt-3 text-sm text-muted">{r.simple_explanation}</p>
                  <p className="mt-2 text-sm">
                    <span className="font-medium text-gold">{t("common.todaysAction")}</span> {r.daily_action}
                  </p>
                  <Link
                    to={`/app/messages/${r.direct_address_id}`}
                    className="mt-3 inline-block rounded-xl bg-emerald-deep/20 px-4 py-2 text-sm font-medium text-emerald-bright hover:bg-emerald-deep/30"
                  >
                    {t("common.deepDive")}
                  </Link>
                </div>
              ))}

              {/* Suggested topics when nothing matched */}
              {item.response && item.response.results.length === 0 && item.response.suggested_topics && (
                <div className="glass-card max-w-[85%] rounded-2xl p-4">
                  <p className="mb-2 text-xs text-muted">{t("help.tryTopic")}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.response.suggested_topics.map((topic) => (
                      <button
                        key={topic.slug}
                        onClick={() => submit(pickExplanation(lang, topic.name, topic.name_roman_urdu))}
                        className="rounded-full border border-hairline px-3 py-1 text-xs text-muted hover:border-gold/40 hover:text-gold"
                      >
                        {pickExplanation(lang, topic.name, topic.name_roman_urdu)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {item.response && item.response.results.length > 0 && (
                <p className="text-xs text-muted italic">{item.response.safety_note}</p>
              )}
            </div>
          ),
        )}
        {ask.isPending && <div className="glass-card w-24 animate-pulse rounded-2xl p-4 text-sm">...</div>}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
        className="sticky bottom-4 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("help.placeholder")}
          aria-label="Ask guided help"
          className="glass-card flex-1 rounded-2xl px-5 py-3.5 text-sm placeholder:text-muted/60 focus:border-gold/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!input.trim() || ask.isPending}
          aria-label="Send"
          className="rounded-2xl bg-emerald-deep px-5 text-bg hover:bg-emerald-bright disabled:opacity-50"
        >
          <SendHorizonal size={18} />
        </button>
      </form>
    </div>
  );
}
