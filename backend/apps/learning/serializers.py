from rest_framework import serializers

from apps.direct_messages.models import DirectAddress

from .models import CourseLesson, CourseModule, JournalEntry


class JournalEntrySerializer(serializers.ModelSerializer):
    reference = serializers.SerializerMethodField()
    direct_address_id = serializers.PrimaryKeyRelatedField(
        source="direct_address", queryset=DirectAddress.public.all()
    )

    class Meta:
        model = JournalEntry
        fields = ["id", "direct_address_id", "reference", "prompt", "body", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_reference(self, obj):
        return obj.direct_address.reference


class CourseLessonSerializer(serializers.ModelSerializer):
    direct_address_id = serializers.IntegerField(read_only=True)
    reference = serializers.SerializerMethodField()
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = CourseLesson
        fields = ["id", "title", "description", "direct_address_id", "reference", "display_order", "is_completed"]

    def get_reference(self, obj):
        return obj.direct_address.reference if obj.direct_address else None

    def get_is_completed(self, obj):
        return obj.id in self.context.get("completed_lesson_ids", set())


class CourseModuleSerializer(serializers.ModelSerializer):
    lessons = CourseLessonSerializer(many=True, read_only=True)

    class Meta:
        model = CourseModule
        fields = ["id", "title", "description", "display_order", "lessons"]
