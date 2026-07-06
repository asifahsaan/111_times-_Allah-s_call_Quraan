import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLoginPrompt } from "../app/contexts";
import { addBookmark, markActionDone, removeBookmark } from "../services/api";
import { isLoggedIn } from "../services/auth";

/** Bookmark / mark-done mutations. Guests get a login prompt instead of a hard redirect. */
export function useMessageActions() {
  const queryClient = useQueryClient();
  const { askLogin } = useLoginPrompt();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["messages"] });
    queryClient.invalidateQueries({ queryKey: ["message"] });
    queryClient.invalidateQueries({ queryKey: ["daily"] });
    queryClient.invalidateQueries({ queryKey: ["progress"] });
    queryClient.invalidateQueries({ queryKey: ["journey"] });
  };

  const requireLogin = (): boolean => {
    if (!isLoggedIn()) {
      askLogin();
      return false;
    }
    return true;
  };

  const bookmark = useMutation({
    mutationFn: ({ id, bookmarked }: { id: number; bookmarked: boolean }) =>
      bookmarked ? removeBookmark(id) : addBookmark(id),
    onSuccess: invalidate,
  });

  const done = useMutation({
    mutationFn: (id: number) => markActionDone(id),
    onSuccess: invalidate,
  });

  return {
    toggleBookmark: (id: number, bookmarked: boolean) => {
      if (requireLogin()) bookmark.mutate({ id, bookmarked });
    },
    markDone: (id: number) => {
      if (requireLogin()) done.mutate(id);
    },
    busy: bookmark.isPending || done.isPending,
  };
}
