from django.conf import settings
from django.db import models


class ReviewEvent(models.Model):
    """Audit log of review status changes on editorial content."""

    content_label = models.CharField(max_length=128, help_text="e.g. direct_messages.DirectAddress")
    object_id = models.BigIntegerField()
    from_status = models.CharField(max_length=32)
    to_status = models.CharField(max_length=32)
    comment = models.TextField(blank=True)
    actor = models.ForeignKey(settings.AUTH_USER_MODEL, null=True, on_delete=models.SET_NULL, related_name="+")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.content_label}#{self.object_id}: {self.from_status} -> {self.to_status}"


class SourceReference(models.Model):
    """A citable source used by editorial content (tafsir works, articles)."""

    name = models.CharField(max_length=255)
    author = models.CharField(max_length=255, blank=True)
    reference = models.TextField(blank=True, help_text="Volume/page/URL")
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
