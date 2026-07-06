export function ReviewStatusBadge({ status }: { status: string }) {
  const isPublic = status === "approved" || status === "published";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs ${
        isPublic
          ? "border-emerald-deep/40 bg-emerald-deep/20 text-emerald-bright"
          : "border-hairline bg-hairline-strong text-muted"
      }`}
      title={isPublic ? "This content has been reviewed" : status}
    >
      {isPublic ? "Reviewed content" : status}
    </span>
  );
}
