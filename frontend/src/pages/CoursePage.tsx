import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle } from "lucide-react";
import { Link } from "react-router-dom";
import { useLang, useLoginPrompt } from "../app/contexts";
import { EmptyState, ErrorState, LoadingCards } from "../components/States";
import { fetchCourse, markLessonDone } from "../services/api";
import { isLoggedIn } from "../services/auth";

export function CoursePage() {
  const queryClient = useQueryClient();
  const { askLogin } = useLoginPrompt();
  const { t } = useLang();
  const query = useQuery({ queryKey: ["course"], queryFn: fetchCourse });

  const complete = useMutation({
    mutationFn: markLessonDone,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["course"] }),
  });

  const handleComplete = (lessonId: number) => {
    if (!isLoggedIn()) {
      askLogin();
      return;
    }
    complete.mutate(lessonId);
  };

  if (query.isLoading) return <LoadingCards count={3} />;
  if (query.isError) return <ErrorState />;

  const modules = query.data?.modules ?? [];

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">{t("course.title")}</h1>
      <p className="mb-6 text-sm text-muted">{t("course.subtitle")}</p>
      {modules.length === 0 && <EmptyState message={t("course.empty")} />}
      <div className="space-y-6">
        {modules.map((module) => {
          const done = module.lessons.filter((l) => l.is_completed).length;
          return (
            <section key={module.id} className="glass-card rounded-2xl p-6">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-gold">{module.title}</h2>
                <span className="text-xs text-muted">
                  {done}/{module.lessons.length} {t("course.complete")}
                </span>
              </div>
              <p className="mb-4 text-sm text-muted">{module.description}</p>
              <ul className="space-y-2">
                {module.lessons.map((lesson) => (
                  <li key={lesson.id} className="flex items-center gap-3 rounded-xl bg-hairline px-4 py-3">
                    <button
                      onClick={() => handleComplete(lesson.id)}
                      disabled={lesson.is_completed || complete.isPending}
                      aria-label={lesson.is_completed ? "Lesson complete" : "Mark lesson complete"}
                      className="shrink-0"
                    >
                      {lesson.is_completed ? (
                        <CheckCircle2 size={20} className="text-emerald-bright" />
                      ) : (
                        <Circle size={20} className="text-muted hover:text-gold" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{lesson.title}</p>
                      {lesson.description && (
                        <p className="truncate text-xs text-muted">{lesson.description}</p>
                      )}
                    </div>
                    {lesson.direct_address_id && (
                      <Link
                        to={`/app/messages/${lesson.direct_address_id}`}
                        className="shrink-0 text-xs text-emerald-bright hover:underline"
                      >
                        {t("common.open")}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
