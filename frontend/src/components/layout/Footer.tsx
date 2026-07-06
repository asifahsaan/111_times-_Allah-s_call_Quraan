import { BookOpen, Heart } from "lucide-react";
import { Link } from "react-router-dom";

const exploreLinks = [
  { to: "/app", label: "Dashboard" },
  { to: "/app/messages", label: "111 Direct Messages" },
  { to: "/app/topics", label: "Topics" },
  { to: "/app/course", label: "Course" },
  { to: "/app/guided-help", label: "Guided Help" },
];

const accountLinks = [
  { to: "/app/journal", label: "Reflection Journal" },
  { to: "/app/profile", label: "Profile & Preferences" },
  { to: "/login", label: "Login" },
  { to: "/register", label: "Create account" },
];

export function Footer() {
  return (
    <footer className="w-full border-t border-hairline bg-bg-2/60">
      <div className="mx-auto max-w-7xl px-6 py-14 md:px-10">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <div className="flex items-center gap-2 font-semibold">
              <BookOpen className="text-gold" size={22} aria-hidden />
              111 Qur'an
            </div>
            <p className="mt-1 text-xs text-muted">Allah's Call to You</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              A focused learning app around the Qur'an's 111 direct-address ayahs — turning "O you who
              believe", "O mankind", and "O human being" into simple, actionable daily guidance.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gold">Explore</h3>
            <ul className="space-y-2">
              {exploreLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-muted transition hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gold">Account</h3>
            <ul className="space-y-2">
              {accountLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-muted transition hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-gold">Content trust</h3>
            <p className="text-sm leading-relaxed text-muted">
              Quran Arabic and translations are sourced from the database. Explanations and daily actions are
              simplified learning notes reviewed by editors. For detailed religious rulings, consult a
              qualified scholar.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-hairline pt-6 text-xs text-muted md:flex-row">
          <p>&copy; {new Date().getFullYear()} 111 Qur'an — Allah's Call to You. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Built with <Heart size={12} className="fill-danger text-danger" aria-hidden /> by
            <span className="font-medium text-gold">Asif Ahsaan</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
