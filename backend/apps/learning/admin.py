from django.contrib import admin

from .models import ActionProgress, Bookmark, CourseLesson, CourseModule, JournalEntry


class CourseLessonInline(admin.TabularInline):
    model = CourseLesson
    extra = 0
    raw_id_fields = ["direct_address"]


@admin.register(CourseModule)
class CourseModuleAdmin(admin.ModelAdmin):
    list_display = ["title", "display_order"]
    inlines = [CourseLessonInline]


@admin.register(Bookmark)
class BookmarkAdmin(admin.ModelAdmin):
    list_display = ["user", "direct_address", "created_at"]
    raw_id_fields = ["user", "direct_address"]


@admin.register(ActionProgress)
class ActionProgressAdmin(admin.ModelAdmin):
    list_display = ["user", "direct_address", "status", "completed_at"]
    list_filter = ["status"]
    raw_id_fields = ["user", "direct_address"]


@admin.register(JournalEntry)
class JournalEntryAdmin(admin.ModelAdmin):
    """Journal is private user data — admins should not read/edit bodies."""

    list_display = ["id", "user", "direct_address", "created_at"]
    raw_id_fields = ["user", "direct_address"]

    def has_change_permission(self, request, obj=None):
        return False
