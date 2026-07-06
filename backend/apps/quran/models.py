"""
Read-only mappings of the existing Quran source tables (imported from
data/quran.sql). These tables are canonical source data: the app never
writes to them, so all models are `managed = False`.
"""
from django.db import models


class Surah(models.Model):
    id = models.PositiveIntegerField(primary_key=True)
    number = models.IntegerField()
    name_ar = models.CharField(max_length=255)
    name_en = models.CharField(max_length=255)
    name_en_translation = models.CharField(max_length=255)
    type = models.CharField(max_length=255)
    created_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        managed = False
        db_table = "surahs"
        ordering = ["number"]

    def __str__(self):
        return f"{self.number}. {self.name_en}"


class Ayah(models.Model):
    id = models.PositiveIntegerField(primary_key=True)
    number = models.IntegerField(help_text="Global ayah number (1-6236)")
    text = models.TextField(help_text="Arabic text")
    number_in_surah = models.IntegerField()
    page = models.IntegerField()
    surah = models.ForeignKey(Surah, on_delete=models.DO_NOTHING, db_column="surah_id", related_name="ayahs")
    hizb_id = models.IntegerField(null=True, blank=True)
    juz_id = models.IntegerField(null=True, blank=True)
    sajda = models.BooleanField(default=False)
    created_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        managed = False
        db_table = "ayahs"
        ordering = ["id"]

    def __str__(self):
        return f"{self.surah_id}:{self.number_in_surah}"

    @property
    def reference(self) -> str:
        return f"{self.surah.name_en} {self.surah.number}:{self.number_in_surah}"


class Edition(models.Model):
    id = models.PositiveIntegerField(primary_key=True)
    identifier = models.CharField(max_length=255, unique=True)
    language = models.CharField(max_length=255)
    name = models.CharField(max_length=255)
    # Existing dump uses camelCase column `englishName`.
    english_name = models.CharField(db_column="englishName", max_length=255, blank=True)
    format = models.CharField(max_length=255)
    type = models.CharField(max_length=255)
    created_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        managed = False
        db_table = "editions"
        ordering = ["id"]

    def __str__(self):
        return self.identifier


class AyahEdition(models.Model):
    id = models.PositiveIntegerField(primary_key=True)
    ayah = models.ForeignKey(Ayah, on_delete=models.DO_NOTHING, db_column="ayah_id", related_name="edition_texts")
    edition = models.ForeignKey(Edition, on_delete=models.DO_NOTHING, db_column="edition_id", related_name="ayah_texts")
    data = models.TextField()
    is_audio = models.BooleanField(default=False)
    created_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        managed = False
        db_table = "ayah_edition"

    def __str__(self):
        return f"ayah={self.ayah_id} edition={self.edition_id}"
