import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { Lang } from "../i18n";
import { translate } from "../i18n";

// ---------- Theme ----------

type Theme = "dark" | "light";
const THEME_KEY = "quraan111_theme";

const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void }>({
  theme: "dark",
  toggleTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

// ---------- Language ----------

const LANG_KEY = "quraan111_lang";

const LangContext = createContext<{
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}>({ lang: "english", setLang: () => {}, t: (key) => key });

export function useLang() {
  return useContext(LangContext);
}

// ---------- Login prompt ----------

const LoginPromptContext = createContext<{ askLogin: () => void }>({ askLogin: () => {} });

export function useLoginPrompt() {
  return useContext(LoginPromptContext);
}

function LoginPromptModal({ onConfirm, onDismiss }: { onConfirm: () => void; onDismiss: () => void }) {
  const { t } = useLang();
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-prompt-title"
      onClick={onDismiss}
    >
      <div className="hero-card w-full max-w-sm rounded-3xl p-6" onClick={(e) => e.stopPropagation()}>
        <h2 id="login-prompt-title" className="text-lg font-bold text-gold">
          {t("loginPrompt.title")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t("loginPrompt.body")}</p>
        <div className="mt-5 flex gap-3">
          <button
            onClick={onConfirm}
            className="flex-1 rounded-xl bg-emerald-deep py-2.5 text-sm font-semibold text-bg hover:bg-emerald-bright"
          >
            {t("loginPrompt.confirm")}
          </button>
          <button
            onClick={onDismiss}
            className="flex-1 rounded-xl border border-hairline py-2.5 text-sm hover:bg-hairline"
          >
            {t("loginPrompt.later")}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Combined provider ----------

export function AppContexts({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem(THEME_KEY) as Theme) || "dark");
  const [lang, setLangState] = useState<Lang>(
    () => (localStorage.getItem(LANG_KEY) as Lang) || "english",
  );
  const [promptOpen, setPromptOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => setTheme((v) => (v === "dark" ? "light" : "dark")), []);

  const setLang = useCallback((value: Lang) => {
    setLangState(value);
    localStorage.setItem(LANG_KEY, value);
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(lang, key, vars),
    [lang],
  );

  const askLogin = useCallback(() => setPromptOpen(true), []);

  const themeValue = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);
  const langValue = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  const promptValue = useMemo(() => ({ askLogin }), [askLogin]);

  return (
    <ThemeContext.Provider value={themeValue}>
      <LangContext.Provider value={langValue}>
        <LoginPromptContext.Provider value={promptValue}>
          {children}
          {promptOpen && (
            <LoginPromptModal
              onConfirm={() => {
                setPromptOpen(false);
                navigate("/login");
              }}
              onDismiss={() => setPromptOpen(false)}
            />
          )}
        </LoginPromptContext.Provider>
      </LangContext.Provider>
    </ThemeContext.Provider>
  );
}

/** Pick the explanation matching the user's language, falling back sensibly. */
export function pickExplanation(lang: Lang, english: string, romanUrdu: string): string {
  return lang === "roman_urdu" ? romanUrdu || english : english || romanUrdu;
}
