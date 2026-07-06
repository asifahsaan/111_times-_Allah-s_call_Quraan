from django.contrib import admin, messages
from django.core.exceptions import ValidationError
from django.utils import timezone

from apps.content_review.models import ReviewEvent

from .models import (
    DirectAddress,
    RelatedDirectAddress,
    ReviewStatus,
    TafsirNote,
    Topic,
    WordNote,
    validate_status_transition,
)


class WordNoteInline(admin.TabularInline):
    model = WordNote
    extra = 0


class TafsirNoteInline(admin.StackedInline):
    model = TafsirNote
    extra = 0


class RelatedInline(admin.TabularInline):
    model = RelatedDirectAddress
    fk_name = "from_direct_address"
    extra = 0


def _transition(modeladmin, request, queryset, new_status):
    changed, skipped = 0, 0
    for obj in queryset:
        try:
            validate_status_transition(obj.status, new_status)
            old = obj.status
            obj.status = new_status
            if new_status in (ReviewStatus.APPROVED, ReviewStatus.PUBLISHED):
                obj.reviewed_by = request.user
                obj.reviewed_at = timezone.now()
            obj.full_clean(exclude=["ayah"])
            obj.save()
            ReviewEvent.objects.create(
                content_label="direct_messages.DirectAddress",
                object_id=obj.id,
                from_status=old,
                to_status=new_status,
                actor=request.user,
            )
            changed += 1
        except ValidationError as exc:
            skipped += 1
            messages.warning(request, f"{obj}: {'; '.join(exc.messages)}")
    if changed:
        messages.success(request, f"{changed} item(s) moved to {new_status}.")
    if skipped:
        messages.warning(request, f"{skipped} item(s) skipped (invalid transition or missing fields).")


@admin.action(description="Mark pending review")
def mark_pending_review(modeladmin, request, queryset):
    _transition(modeladmin, request, queryset, ReviewStatus.PENDING_REVIEW)


@admin.action(description="Approve")
def approve(modeladmin, request, queryset):
    _transition(modeladmin, request, queryset, ReviewStatus.APPROVED)


@admin.action(description="Publish")
def publish(modeladmin, request, queryset):
    _transition(modeladmin, request, queryset, ReviewStatus.PUBLISHED)


@admin.action(description="Reject")
def reject(modeladmin, request, queryset):
    _transition(modeladmin, request, queryset, ReviewStatus.REJECTED)


@admin.register(DirectAddress)
class DirectAddressAdmin(admin.ModelAdmin):
    list_display = ["display_order", "reference", "category", "status", "reviewed_by", "updated_at"]
    list_filter = ["status", "category", "difficulty", "topics"]
    search_fields = [
        "display_title",
        "simple_explanation_roman_urdu",
        "simple_explanation_english",
        "command_summary",
        "ayah__surah__name_en",
    ]
    filter_horizontal = ["topics"]
    raw_id_fields = ["ayah"]
    readonly_fields = ["reviewed_by", "reviewed_at", "created_at", "updated_at"]
    inlines = [WordNoteInline, TafsirNoteInline, RelatedInline]
    actions = [mark_pending_review, approve, publish, reject]
    list_select_related = ["ayah", "ayah__surah", "reviewed_by"]

    def save_model(self, request, obj, form, change):
        if change and "status" in form.changed_data:
            old_status = DirectAddress.objects.get(pk=obj.pk).status
            validate_status_transition(old_status, obj.status)
            if obj.status in (ReviewStatus.APPROVED, ReviewStatus.PUBLISHED):
                obj.reviewed_by = request.user
                obj.reviewed_at = timezone.now()
            ReviewEvent.objects.create(
                content_label="direct_messages.DirectAddress",
                object_id=obj.pk,
                from_status=old_status,
                to_status=obj.status,
                actor=request.user,
            )
        super().save_model(request, obj, form, change)


@admin.register(Topic)
class TopicAdmin(admin.ModelAdmin):
    list_display = ["slug", "name", "display_order"]
    prepopulated_fields = {"slug": ["name"]}


@admin.register(TafsirNote)
class TafsirNoteAdmin(admin.ModelAdmin):
    list_display = ["direct_address", "source_name", "language", "status"]
    list_filter = ["status", "language", "source_name"]


@admin.register(WordNote)
class WordNoteAdmin(admin.ModelAdmin):
    list_display = ["direct_address", "arabic_word", "simple_meaning", "status"]
    list_filter = ["status"]
