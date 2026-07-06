import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLang } from "../app/contexts";
import { EmptyState, ErrorState, LoadingCards } from "../components/States";
import { fetchProfile, updateProfile } from "../services/api";
import { isLoggedIn } from "../services/auth";
import type { Profile } from "../types";

const options = {
  preferred_language: [
    { value: "roman_urdu", label: "Roman Urdu" },
    { value: "english", label: "English" },
    { value: "bilingual", label: "Bilingual" },
  ],
  learning_level: [
    { value: "beginner", label: "Beginner" },
    { value: "intermediate", label: "Intermediate" },
    { value: "deep_study", label: "Deep Study" },
  ],
  goal: [
    { value: "daily_action", label: "Daily action" },
    { value: "topic_search", label: "Topic search" },
    { value: "complete_111", label: "Complete the 111 journey" },
  ],
} as const;

export function ProfilePage() {
  const queryClient = useQueryClient();
  const { t, setLang } = useLang();
  const loggedIn = isLoggedIn();
  const query = useQuery({ queryKey: ["profile"], queryFn: fetchProfile, enabled: loggedIn });

  const save = useMutation({
    mutationFn: (data: Partial<Profile>) => updateProfile(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      // Preferred language is actionable: it switches the app language immediately.
      if (data.preferred_language === "roman_urdu") setLang("roman_urdu");
      if (data.preferred_language === "english") setLang("english");
    },
  });

  const labels: Record<keyof typeof options, string> = {
    preferred_language: t("profile.language"),
    learning_level: t("profile.level"),
    goal: t("profile.goal"),
  };

  if (!loggedIn) return <EmptyState message={t("profile.loginFirst")} />;
  if (query.isLoading) return <LoadingCards count={2} />;
  if (query.isError || !query.data) return <ErrorState />;

  const profile = query.data;

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-2xl font-bold">{t("profile.title")}</h1>
      <p className="mb-6 text-sm text-muted">
        {profile.username}
        {profile.email ? ` · ${profile.email}` : ""}
      </p>

      <div className="space-y-6">
        {(Object.keys(options) as Array<keyof typeof options>).map((field) => (
          <section key={field} className="glass-card rounded-2xl p-6">
            <h2 className="mb-1 text-sm font-semibold">{labels[field]}</h2>
            {field === "preferred_language" && (
              <p className="mb-3 text-xs text-muted">{t("profile.langNote")}</p>
            )}
            <div className={`flex flex-wrap gap-2 ${field !== "preferred_language" ? "mt-2" : ""}`}>
              {options[field].map((option) => (
                <button
                  key={option.value}
                  onClick={() => save.mutate({ [field]: option.value })}
                  aria-pressed={profile[field] === option.value}
                  className={`rounded-full border px-4 py-2 text-sm transition ${
                    profile[field] === option.value
                      ? "border-gold/50 bg-gold/15 text-gold"
                      : "border-hairline text-muted hover:bg-hairline"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
      {save.isError && <p className="mt-4 text-sm text-danger">{t("common.saveError")}</p>}
    </div>
  );
}
