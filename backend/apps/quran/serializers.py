from rest_framework import serializers

from .models import Ayah, Edition, Surah


class SurahSerializer(serializers.ModelSerializer):
    class Meta:
        model = Surah
        fields = ["id", "number", "name_ar", "name_en", "name_en_translation", "type"]


class AyahSerializer(serializers.ModelSerializer):
    surah_number = serializers.IntegerField(source="surah.number", read_only=True)
    surah_name_en = serializers.CharField(source="surah.name_en", read_only=True)

    class Meta:
        model = Ayah
        fields = [
            "id",
            "number",
            "text",
            "number_in_surah",
            "page",
            "surah_id",
            "surah_number",
            "surah_name_en",
            "sajda",
        ]


class EditionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Edition
        fields = ["id", "identifier", "language", "name", "english_name", "format", "type"]
