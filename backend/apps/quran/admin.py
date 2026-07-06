from django.contrib import admin

from .models import Ayah, Edition, Surah


class ReadOnlyAdmin(admin.ModelAdmin):
    """Source Quran tables are canonical data — never edited in the app."""

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(Surah)
class SurahAdmin(ReadOnlyAdmin):
    list_display = ["number", "name_en", "name_ar", "name_en_translation", "type"]
    search_fields = ["name_en", "name_ar"]


@admin.register(Ayah)
class AyahAdmin(ReadOnlyAdmin):
    list_display = ["id", "surah", "number_in_surah", "page", "sajda"]
    list_filter = ["surah"]
    search_fields = ["text"]
    list_select_related = ["surah"]


@admin.register(Edition)
class EditionAdmin(ReadOnlyAdmin):
    list_display = ["identifier", "language", "english_name", "format", "type"]
    list_filter = ["language", "type"]
    search_fields = ["identifier", "english_name"]
