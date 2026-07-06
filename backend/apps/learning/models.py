from django.conf import settings
from django.db import models

from apps.direct_messages.models import DirectAddress


class Bookmark(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="bookmarks")
    direct_address = models.ForeignKey(
        DirectAddress, on_delete=models.CASCADE, related_name="learning_bookmarks"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("user", "direct_address")]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user_id} -> {self.direct_address_id}"


class ActionProgress(models.Model):
    class Status(models.TextChoices):
        NOT_STARTED = "not_started", "Not Started"
        DONE = "done", "Done"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="action_progress")
    direct_address = models.ForeignKey(DirectAddress, on_delete=models.CASCADE, related_name="action_progress")
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.NOT_STARTED)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("user", "direct_address")]
        verbose_name_plural = "Action progress"

    def __str__(self):
        return f"{self.user_id} {self.direct_address_id} {self.status}"


class JournalEntry(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="journal_entries")
    direct_address = models.ForeignKey(
        DirectAddress, on_delete=models.CASCADE, related_name="journal_entries"
    )
    prompt = models.TextField(blank=True, help_text="Reflection prompt shown at write time")
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name_plural = "Journal entries"
        indexes = [models.Index(fields=["user", "created_at"])]

    def __str__(self):
        return f"journal {self.id} by user {self.user_id}"


class DailyAssignment(models.Model):
    """Which direct address was assigned to a user on a given date."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="daily_assignments")
    direct_address = models.ForeignKey(DirectAddress, on_delete=models.CASCADE, related_name="+")
    date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("user", "date")]


class CourseModule(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    display_order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order"]

    def __str__(self):
        return self.title


class CourseLesson(models.Model):
    module = models.ForeignKey(CourseModule, on_delete=models.CASCADE, related_name="lessons")
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    direct_address = models.ForeignKey(
        DirectAddress, null=True, blank=True, on_delete=models.SET_NULL, related_name="lessons"
    )
    display_order = models.IntegerField(default=0)

    class Meta:
        ordering = ["display_order"]

    def __str__(self):
        return self.title


class LessonProgress(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="lesson_progress")
    lesson = models.ForeignKey(CourseLesson, on_delete=models.CASCADE, related_name="progress")
    completed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("user", "lesson")]
        verbose_name_plural = "Lesson progress"
