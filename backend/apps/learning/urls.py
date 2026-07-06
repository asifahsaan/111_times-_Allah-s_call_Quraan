from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter()
router.register("journal", views.JournalViewSet, basename="journal")

urlpatterns = [
    path("bookmarks/", views.create_bookmark, name="bookmark-create"),
    path("bookmarks/<int:direct_address_id>/", views.delete_bookmark, name="bookmark-delete"),
    path("action-progress/", views.action_progress, name="action-progress"),
    path("progress-summary/", views.progress_summary, name="progress-summary"),
    path("course/", views.course, name="course"),
    path("lesson-progress/", views.lesson_progress, name="lesson-progress"),
]

urlpatterns += router.urls
