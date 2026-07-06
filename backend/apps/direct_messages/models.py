"""
Curated product layer: the 111 direct-address ayahs.

Everything here is editorial content and carries a review status.
Only `approved`/`published` items appear on public APIs.
"""
from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models

from apps.quran.models import Ayah


class DirectAddressCategory(models.TextChoices):
    AY_IMAAN_WALO = "ay_imaan_walo", "Ay imaan walo"
    AY_LOGO = "ay_logo", "Ay logo"
    AY_INSAAN = "ay_insaan", "Ay insaan"
    OTHER = "other", "Other"


class ReviewStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PENDING_REVIEW = "pending_review", "Pending Review"
    APPROVED = "approved", "Approved"
    PUBLISHED = "published", "Published"
    REJECTED = "rejected", "Rejected"


# Allowed review-status transitions (editorial workflow).
ALLOWED_STATUS_TRANSITIONS = {
    ReviewStatus.DRAFT: {ReviewStatus.PENDING_REVIEW, ReviewStatus.REJECTED},
    ReviewStatus.PENDING_REVIEW: {ReviewStatus.APPROVED, ReviewStatus.REJECTED, ReviewStatus.DRAFT},
    ReviewStatus.APPROVED: {ReviewStatus.PUBLISHED, ReviewStatus.PENDING_REVIEW, ReviewStatus.REJECTED},
    ReviewStatus.PUBLISHED: {ReviewStatus.PENDING_REVIEW, ReviewStatus.REJECTED},
    ReviewStatus.REJECTED: {ReviewStatus.DRAFT},
}


def validate_status_transition(old_status: str, new_status: str) -> None:
    if old_status == new_status:
        return
    allowed = ALLOWED_STATUS_TRANSITIONS.get(old_status, set())
    if new_status not in allowed:
        raise ValidationError(
            f"Invalid review status transition: {old_status} -> {new_status}."
        )


class Difficulty(models.TextChoices):
    BEGINNER = "beginner", "Beginner"
    INTERMEDIATE = "intermediate", "Intermediate"
    DEEP = "deep", "Deep Study"


class PublicManager(models.Manager):
    """Returns only content that may be shown to public users."""

    def get_queryset(self):
        return super().get_queryset().filter(status__in=settings.PUBLIC_REVIEW_STATUSES)


class Topic(models.Model):
    slug = models.SlugField(max_length=64, unique=True)
    name = models.CharField(max_length=128, help_text="English")
    name_roman_urdu = models.CharField(max_length=128, blank=True, help_text="Roman Urdu")
    description = models.TextField(blank=True, help_text="English")
    description_roman_urdu = models.TextField(blank=True, help_text="Roman Urdu")
    display_order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["display_order", "slug"]

    def __str__(self):
        return self.name


class DirectAddress(models.Model):
    # db_constraint=False: source table `ayahs` comes from an external dump
    # (unsigned int PK), so we join without a database-level FK.
    ayah = models.OneToOneField(
        Ayah,
        on_delete=models.DO_NOTHING,
        db_constraint=False,
        related_name="+",
    )
    category = models.CharField(max_length=32, choices=DirectAddressCategory.choices)
    display_title = models.CharField(max_length=255, blank=True)
    display_order = models.IntegerField(unique=True, help_text="1-111 journey order")
    phrase_ar = models.CharField(max_length=255, blank=True)
    phrase_roman = models.CharField(max_length=255, blank=True)
    simple_explanation_roman_urdu = models.TextField()
    simple_explanation_english = models.TextField(blank=True)
    command_summary = models.TextField(help_text="Allah ka hukam (English)")
    command_summary_roman_urdu = models.TextField(blank=True, help_text="Allah ka hukam (Roman Urdu)")
    avoid_summary = models.TextField(blank=True, help_text="Kis se bachna hai (English)")
    avoid_summary_roman_urdu = models.TextField(blank=True, help_text="Kis se bachna hai (Roman Urdu)")
    daily_action = models.TextField(help_text="Aaj ka amal (English)")
    daily_action_roman_urdu = models.TextField(blank=True, help_text="Aaj ka amal (Roman Urdu)")
    reflection_question = models.TextField(help_text="English")
    reflection_question_roman_urdu = models.TextField(blank=True, help_text="Roman Urdu")
    difficulty = models.CharField(max_length=16, choices=Difficulty.choices, default=Difficulty.BEGINNER)
    status = models.CharField(max_length=16, choices=ReviewStatus.choices, default=ReviewStatus.DRAFT)
    source_notes = models.TextField(blank=True, help_text="Editorial/source notes (not public)")
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    topics = models.ManyToManyField(Topic, blank=True, related_name="direct_addresses")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = models.Manager()
    public = PublicManager()

    class Meta:
        ordering = ["display_order"]
        verbose_name = "Direct Address"
        verbose_name_plural = "Direct Addresses"
        indexes = [
            models.Index(fields=["category"]),
            models.Index(fields=["status"]),
        ]

    def __str__(self):
        return f"#{self.display_order} {self.reference}"

    @property
    def reference(self) -> str:
        surah = self.ayah.surah
        return f"{surah.name_en} {surah.number}:{self.ayah.number_in_surah}"

    def clean(self):
        # Content-quality gates before approval/publication.
        if self.status in (ReviewStatus.APPROVED, ReviewStatus.PUBLISHED):
            missing = [
                name
                for name, value in [
                    ("simple_explanation_roman_urdu", self.simple_explanation_roman_urdu),
                    ("command_summary", self.command_summary),
                    ("daily_action", self.daily_action),
                    ("reflection_question", self.reflection_question),
                ]
                if not (value or "").strip()
            ]
            if missing:
                raise ValidationError(
                    {field: "Required before approval/publication." for field in missing}
                )


class WordNote(models.Model):
    direct_address = models.ForeignKey(DirectAddress, on_delete=models.CASCADE, related_name="word_notes")
    arabic_word = models.CharField(max_length=128)
    transliteration = models.CharField(max_length=128, blank=True)
    simple_meaning = models.CharField(max_length=255)
    note = models.TextField(blank=True)
    display_order = models.IntegerField(default=0)
    source_reference = models.TextField(blank=True)
    status = models.CharField(max_length=16, choices=ReviewStatus.choices, default=ReviewStatus.DRAFT)

    objects = models.Manager()
    public = PublicManager()

    class Meta:
        ordering = ["display_order", "id"]

    def __str__(self):
        return self.arabic_word


class TafsirNote(models.Model):
    direct_address = models.ForeignKey(DirectAddress, on_delete=models.CASCADE, related_name="tafsir_notes")
    title = models.CharField(max_length=255, blank=True)
    summary = models.TextField(help_text="Reviewed tafsir summary")
    source_name = models.CharField(max_length=255, help_text="e.g. Ibn Kathir, Sa'di")
    source_reference = models.TextField(blank=True, help_text="Volume/page/link")
    language = models.CharField(max_length=16, default="roman_urdu")
    status = models.CharField(max_length=16, choices=ReviewStatus.choices, default=ReviewStatus.DRAFT)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)

    objects = models.Manager()
    public = PublicManager()

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"{self.source_name}: {self.title or self.summary[:40]}"

    def clean(self):
        if self.status in (ReviewStatus.APPROVED, ReviewStatus.PUBLISHED):
            if not (self.source_name or "").strip():
                raise ValidationError({"source_name": "Source required before approval."})


class RelatedDirectAddress(models.Model):
    class RelationType(models.TextChoices):
        SAME_TOPIC = "same_topic", "Same Topic"
        CONTINUATION = "continuation", "Continuation"
        CONTRAST = "contrast", "Contrast"

    from_direct_address = models.ForeignKey(DirectAddress, on_delete=models.CASCADE, related_name="related_links")
    to_direct_address = models.ForeignKey(DirectAddress, on_delete=models.CASCADE, related_name="+")
    relation_type = models.CharField(max_length=32, choices=RelationType.choices, default=RelationType.SAME_TOPIC)
    note = models.TextField(blank=True)

    class Meta:
        unique_together = [("from_direct_address", "to_direct_address")]
        verbose_name_plural = "Related direct addresses"

    def __str__(self):
        return f"{self.from_direct_address_id} -> {self.to_direct_address_id}"
