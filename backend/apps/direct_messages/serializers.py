from django.conf import settings
from rest_framework import serializers

from .models import DirectAddress, DirectAddressCategory, TafsirNote, Topic, WordNote


class TopicSerializer(serializers.ModelSerializer):
    message_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Topic
        fields = [
            "id",
            "slug",
            "name",
            "name_roman_urdu",
            "description",
            "description_roman_urdu",
            "display_order",
            "message_count",
        ]


class WordNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = WordNote
        fields = ["id", "arabic_word", "transliteration", "simple_meaning", "note", "source_reference"]


class TafsirNoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = TafsirNote
        fields = ["id", "title", "summary", "source_name", "source_reference", "language", "status"]


class DirectAddressBaseSerializer(serializers.ModelSerializer):
    """Shared read-only presentation fields.

    Views must pass a `translations` dict ({ayah_id: text}) and, for
    authenticated users, `bookmarked_ids` / `done_ids` sets via context.
    """

    reference = serializers.SerializerMethodField()
    surah = serializers.SerializerMethodField()
    ayah_number_in_surah = serializers.IntegerField(source="ayah.number_in_surah", read_only=True)
    category_label = serializers.SerializerMethodField()
    arabic = serializers.CharField(source="ayah.text", read_only=True)
    translation = serializers.SerializerMethodField()
    is_bookmarked = serializers.SerializerMethodField()
    is_done = serializers.SerializerMethodField()

    def get_reference(self, obj):
        return obj.reference

    def get_surah(self, obj):
        surah = obj.ayah.surah
        return {"number": surah.number, "name_en": surah.name_en, "name_ar": surah.name_ar}

    def get_category_label(self, obj):
        return DirectAddressCategory(obj.category).label if obj.category else ""

    def get_translation(self, obj):
        translations = self.context.get("translations", {})
        return translations.get(obj.ayah_id, "")

    def get_is_bookmarked(self, obj):
        return obj.id in self.context.get("bookmarked_ids", set())

    def get_is_done(self, obj):
        return obj.id in self.context.get("done_ids", set())


class DirectAddressListSerializer(DirectAddressBaseSerializer):
    topics = TopicSerializer(many=True, read_only=True)
    simple_explanation = serializers.SerializerMethodField()

    class Meta:
        model = DirectAddress
        fields = [
            "id",
            "reference",
            "surah",
            "ayah_number_in_surah",
            "category",
            "category_label",
            "display_title",
            "display_order",
            "phrase_roman",
            "arabic",
            "translation",
            "simple_explanation",
            "daily_action",
            "daily_action_roman_urdu",
            "topics",
            "is_bookmarked",
            "is_done",
        ]

    def get_simple_explanation(self, obj):
        return obj.simple_explanation_english or obj.simple_explanation_roman_urdu


class DirectAddressDetailSerializer(DirectAddressBaseSerializer):
    topics = TopicSerializer(many=True, read_only=True)
    word_notes = serializers.SerializerMethodField()
    tafsir_notes = serializers.SerializerMethodField()
    related = serializers.SerializerMethodField()
    translation = serializers.SerializerMethodField()
    review_status = serializers.CharField(source="status", read_only=True)

    class Meta:
        model = DirectAddress
        fields = [
            "id",
            "reference",
            "surah",
            "ayah_number_in_surah",
            "category",
            "category_label",
            "display_title",
            "display_order",
            "phrase_ar",
            "phrase_roman",
            "arabic",
            "translation",
            "simple_explanation_roman_urdu",
            "simple_explanation_english",
            "command_summary",
            "command_summary_roman_urdu",
            "avoid_summary",
            "avoid_summary_roman_urdu",
            "daily_action",
            "daily_action_roman_urdu",
            "reflection_question",
            "reflection_question_roman_urdu",
            "difficulty",
            "topics",
            "word_notes",
            "tafsir_notes",
            "related",
            "review_status",
            "is_bookmarked",
            "is_done",
        ]

    def get_translation(self, obj):
        translations = self.context.get("translations", {})
        return {
            "edition_identifier": settings.DEFAULT_TRANSLATION_IDENTIFIER,
            "text": translations.get(obj.ayah_id, ""),
        }

    def get_word_notes(self, obj):
        publics = [n for n in obj.word_notes.all() if n.status in settings.PUBLIC_REVIEW_STATUSES]
        return WordNoteSerializer(publics, many=True).data

    def get_tafsir_notes(self, obj):
        publics = [n for n in obj.tafsir_notes.all() if n.status in settings.PUBLIC_REVIEW_STATUSES]
        return TafsirNoteSerializer(publics, many=True).data

    def get_related(self, obj):
        items = []
        for link in obj.related_links.all():
            target = link.to_direct_address
            if target.status not in settings.PUBLIC_REVIEW_STATUSES:
                continue
            items.append(
                {
                    "direct_address_id": target.id,
                    "reference": target.reference,
                    "category": target.category,
                    "display_title": target.display_title,
                    "relation_type": link.relation_type,
                    "note": link.note,
                }
            )
        return items
