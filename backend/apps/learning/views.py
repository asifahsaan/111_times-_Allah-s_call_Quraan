from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.direct_messages.models import DirectAddress

from .models import ActionProgress, Bookmark, CourseLesson, CourseModule, JournalEntry, LessonProgress
from .serializers import CourseModuleSerializer, JournalEntrySerializer


def _get_public_direct_address(direct_address_id):
    return DirectAddress.public.filter(id=direct_address_id).first()


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_bookmark(request):
    da = _get_public_direct_address(request.data.get("direct_address_id"))
    if da is None:
        return Response({"detail": "Direct address not found."}, status=status.HTTP_404_NOT_FOUND)
    Bookmark.objects.get_or_create(user=request.user, direct_address=da)
    return Response({"ok": True, "is_bookmarked": True}, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_bookmark(request, direct_address_id):
    Bookmark.objects.filter(user=request.user, direct_address_id=direct_address_id).delete()
    return Response({"ok": True, "is_bookmarked": False})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def action_progress(request):
    da = _get_public_direct_address(request.data.get("direct_address_id"))
    if da is None:
        return Response({"detail": "Direct address not found."}, status=status.HTTP_404_NOT_FOUND)
    new_status = request.data.get("status", ActionProgress.Status.DONE)
    if new_status not in ActionProgress.Status.values:
        return Response({"detail": "Invalid status."}, status=status.HTTP_400_BAD_REQUEST)
    completed_at = timezone.now() if new_status == ActionProgress.Status.DONE else None
    progress, _ = ActionProgress.objects.update_or_create(
        user=request.user,
        direct_address=da,
        defaults={"status": new_status, "completed_at": completed_at},
    )
    return Response({"ok": True, "status": progress.status, "completed_at": progress.completed_at})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def progress_summary(request):
    total = DirectAddress.public.count()
    done = ActionProgress.objects.filter(user=request.user, status=ActionProgress.Status.DONE).count()
    bookmarks = Bookmark.objects.filter(user=request.user).count()
    journal_count = JournalEntry.objects.filter(user=request.user).count()
    return Response(
        {
            "journey_total": total,
            "actions_done": done,
            "bookmarks": bookmarks,
            "journal_entries": journal_count,
        }
    )


class JournalViewSet(viewsets.ModelViewSet):
    """Private journal — always scoped to the requesting user."""

    serializer_class = JournalEntrySerializer
    permission_classes = [IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        qs = JournalEntry.objects.filter(user=self.request.user).select_related(
            "direct_address__ayah__surah"
        )
        direct_address_id = self.request.query_params.get("direct_address_id")
        if direct_address_id:
            qs = qs.filter(direct_address_id=direct_address_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@api_view(["GET"])
def course(request):
    modules = CourseModule.objects.prefetch_related("lessons__direct_address__ayah__surah")
    completed_ids = set()
    if request.user.is_authenticated:
        completed_ids = set(
            LessonProgress.objects.filter(user=request.user).values_list("lesson_id", flat=True)
        )
    data = CourseModuleSerializer(
        modules, many=True, context={"completed_lesson_ids": completed_ids}
    ).data
    return Response({"modules": data})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def lesson_progress(request):
    lesson = CourseLesson.objects.filter(id=request.data.get("lesson_id")).first()
    if lesson is None:
        return Response({"detail": "Lesson not found."}, status=status.HTTP_404_NOT_FOUND)
    LessonProgress.objects.get_or_create(user=request.user, lesson=lesson)
    return Response({"ok": True, "lesson_id": lesson.id, "is_completed": True})
