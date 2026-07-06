import { useLang } from "../app/contexts";

export function LoadingCards({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4" aria-label="Loading">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="glass-card h-36 animate-pulse rounded-2xl" />
      ))}
    </div>
  );
}

export function ErrorState({ message }: { message?: string }) {
  const { t } = useLang();
  return (
    <div className="glass-card rounded-2xl p-6 text-center">
      <p className="text-danger">{t("common.error")}</p>
      {message && <p className="mt-2 text-sm text-muted">{message}</p>}
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="glass-card rounded-2xl p-8 text-center">
      <p className="text-muted">{message}</p>
    </div>
  );
}
