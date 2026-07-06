import { Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLang } from "../../app/contexts";

export function TopSearch() {
  const [value, setValue] = useState("");
  const navigate = useNavigate();
  const { t } = useLang();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) navigate(`/app/messages?q=${encodeURIComponent(value.trim())}`);
  };

  return (
    <form onSubmit={submit} role="search" className="relative">
      <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t("search.placeholder")}
        aria-label="Search direct messages"
        className="w-full rounded-2xl border border-hairline bg-hairline py-3 pr-4 pl-11 text-sm text-ink placeholder:text-muted/70 focus:border-gold/50 focus:outline-none"
      />
    </form>
  );
}
