import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLang } from "../app/contexts";
import type { Lang } from "../i18n";
import { savePendingPreferences } from "../services/auth";
import type { PendingPreferences } from "../services/auth";

const languageOptions: { value: PendingPreferences["preferred_language"]; label: string; hint: string }[] = [
  { value: "roman_urdu", label: "Roman Urdu", hint: "Simple explanation" },
  { value: "english", label: "English", hint: "English first" },
  { value: "bilingual", label: "Bilingual", hint: "Both modes" },
];

const levelOptions: { value: PendingPreferences["learning_level"]; label: string; hint: string }[] = [
  { value: "beginner", label: "Beginner", hint: "Short and clear" },
  { value: "intermediate", label: "Intermediate", hint: "More context" },
  { value: "deep_study", label: "Deep Study", hint: "Tafsir + words" },
];

const goalOptions: { value: PendingPreferences["goal"]; label: string; hint: string }[] = [
  { value: "daily_action", label: "Daily Action", hint: "3 minutes a day" },
  { value: "topic_search", label: "Topic Search", hint: "By life situation" },
  { value: "complete_111", label: "Complete 111", hint: "Structured course" },
];

function OptionGroup<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; hint: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={`rounded-2xl border p-4 text-left transition ${
            value === option.value
              ? "border-emerald-bright/30 bg-emerald-bright/10 text-ink"
              : "border-hairline bg-hairline text-muted hover:bg-hairline-strong"
          }`}
        >
          <strong className="block text-sm">{option.label}</strong>
          <span className="mt-0.5 block text-xs">{option.hint}</span>
        </button>
      ))}
    </div>
  );
}

export function OnboardingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setLang } = useLang();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<PendingPreferences["preferred_language"]>("roman_urdu");
  const [level, setLevel] = useState<PendingPreferences["learning_level"]>("beginner");
  const [goal, setGoal] = useState<PendingPreferences["goal"]>("daily_action");

  if (!open) return null;

  const savePicks = () => {
    savePendingPreferences({ preferred_language: language, learning_level: level, goal });
    if (language === "roman_urdu" || language === "english") setLang(language as Lang);
  };

  const enterApp = () => {
    savePicks();
    onClose();
    // Preferences are applied to the account automatically right after registration/login.
    navigate("/register");
  };

  return (
    <div
      className="fixed inset-0 z-[200] grid place-items-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      onClick={onClose}
    >
      <div
        className="hero-card w-full max-w-2xl rounded-[34px] p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-xs font-bold text-gold">
          Setup your 111 journey
        </span>
        <h2 id="onboarding-title" className="mt-3.5 text-2xl font-black tracking-tight md:text-3xl">
          Make the journey personal first.
        </h2>
        <p className="mt-2 leading-relaxed text-muted">
          These choices are saved to your profile right after you create an account (or log in).
        </p>

        <div className="mt-2">
          <p className="text-xs font-bold tracking-wide text-gold uppercase">Preferred language</p>
          <OptionGroup options={languageOptions} value={language} onChange={setLanguage} />
        </div>
        <div className="mt-5">
          <p className="text-xs font-bold tracking-wide text-gold uppercase">Learning level</p>
          <OptionGroup options={levelOptions} value={level} onChange={setLevel} />
        </div>
        <div className="mt-5">
          <p className="text-xs font-bold tracking-wide text-gold uppercase">Goal</p>
          <OptionGroup options={goalOptions} value={goal} onChange={setGoal} />
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/login"
            onClick={savePicks}
            className="text-sm font-semibold text-muted underline-offset-2 hover:text-ink hover:underline"
          >
            Already have an account? Log in
          </Link>
          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-hairline px-5 py-3 text-sm font-bold hover:bg-hairline"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={enterApp}
              className="rounded-2xl bg-emerald-deep px-6 py-3 text-sm font-extrabold text-bg shadow-lg shadow-emerald-deep/25 hover:bg-emerald-bright"
            >
              Create account & enter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
