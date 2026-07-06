import type { Category } from "../types";
import { CATEGORY_LABELS } from "../types";

const styles: Record<Category, string> = {
  ay_imaan_walo: "bg-emerald-deep/25 text-emerald-bright border-emerald-deep/40",
  ay_logo: "bg-gold/15 text-gold border-gold/40",
  ay_insaan: "bg-sky-500/15 text-sky-300 border-sky-500/40",
  other: "bg-hairline-strong text-muted border-hairline",
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className={`inline-block rounded-full border px-3 py-0.5 text-xs font-medium ${styles[category]}`}>
      {CATEGORY_LABELS[category]}
    </span>
  );
}
