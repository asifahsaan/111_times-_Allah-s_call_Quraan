import {
  BookMarked,
  BookOpen,
  GraduationCap,
  HelpCircle,
  Languages,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageSquareQuote,
  Moon,
  Sun,
  Tags,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useLang, useTheme } from "../../app/contexts";
import { clearSession, getUsername, isLoggedIn } from "../../services/auth";
import { TopSearch } from "./TopSearch";

const navItems = [
  { to: "/app", key: "nav.dashboard", icon: LayoutDashboard, end: true },
  { to: "/app/messages", key: "nav.messages", icon: MessageSquareQuote },
  { to: "/app/topics", key: "nav.topics", icon: Tags },
  { to: "/app/course", key: "nav.course", icon: GraduationCap },
  { to: "/app/journal", key: "nav.journal", icon: BookMarked },
  { to: "/app/guided-help", key: "nav.guidedHelp", icon: HelpCircle },
  { to: "/app/profile", key: "nav.profile", icon: User },
];

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLang();
  return (
    <nav className="flex flex-col gap-1" aria-label="Main navigation">
      {navItems.map(({ to, key, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
              isActive ? "bg-soft text-gold" : "text-muted hover:bg-hairline hover:text-ink"
            }`
          }
        >
          <Icon size={18} aria-hidden />
          {t(key)}
        </NavLink>
      ))}
    </nav>
  );
}

export function ThemeLangToggles() {
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang } = useLang();
  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        title={theme === "dark" ? "Light theme" : "Dark theme"}
        className="rounded-xl border border-hairline p-2.5 text-muted transition hover:bg-hairline hover:text-gold"
      >
        {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
      </button>
      <button
        onClick={() => setLang(lang === "english" ? "roman_urdu" : "english")}
        aria-label="Switch language"
        title={lang === "english" ? "Roman Urdu" : "English"}
        className="flex items-center gap-1.5 rounded-xl border border-hairline px-2.5 py-2.5 text-xs font-medium text-muted transition hover:bg-hairline hover:text-gold"
      >
        <Languages size={17} aria-hidden />
        {lang === "english" ? "EN" : "UR"}
      </button>
    </div>
  );
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { t } = useLang();
  const loggedIn = isLoggedIn();

  const handleLogout = () => {
    clearSession();
    navigate("/");
  };

  return (
    <div className="min-h-screen text-ink lg:flex lg:h-screen lg:overflow-hidden">
      {/* Desktop sidebar — fixed height, does not scroll with page content */}
      <aside className="hidden w-64 shrink-0 border-r border-hairline bg-bg-2/80 p-4 backdrop-blur lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">
        <Link to="/" className="mb-6 flex items-center gap-2 px-2 py-2">
          <BookOpen className="text-gold" size={22} aria-hidden />
          <span className="font-semibold">
            111 Qur'an <span className="block text-xs font-normal text-muted">{t("nav.tagline")}</span>
          </span>
        </Link>
        <SidebarNav />
        <div className="mt-auto space-y-3 pt-4">
          <ThemeLangToggles />
          {loggedIn ? (
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted hover:bg-hairline hover:text-ink"
            >
              <LogOut size={18} aria-hidden /> {t("nav.logout")} ({getUsername()})
            </button>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-gold hover:bg-hairline"
            >
              <LogIn size={18} aria-hidden /> {t("nav.login")}
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile header + main content — its own scroll container on desktop */}
      <div className="flex flex-1 flex-col lg:h-screen lg:overflow-y-auto">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-hairline bg-bg-2/95 px-4 py-3 backdrop-blur lg:hidden">
          <button
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-lg p-2 text-muted hover:bg-hairline"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
          <Link to="/" className="flex flex-1 items-center gap-2 font-semibold">
            <BookOpen className="text-gold" size={20} aria-hidden /> 111 Qur'an
          </Link>
          <ThemeLangToggles />
        </header>

        {mobileOpen && (
          <div className="border-b border-hairline bg-bg-2 p-4 lg:hidden">
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </div>
        )}

        <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 md:px-8 xl:px-12">
          <div className="mb-6 hidden lg:block">
            <TopSearch />
          </div>
          <Outlet />
          <footer className="mt-12 border-t border-hairline pt-6 pb-4 text-xs leading-relaxed text-muted">
            {t("shell.footer")}
          </footer>
        </div>
      </div>
    </div>
  );
}
