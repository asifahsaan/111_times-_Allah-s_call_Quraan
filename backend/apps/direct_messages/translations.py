"""Helpers for fetching translation text for ayahs from the source tables."""
from django.conf import settings

from apps.quran.models import AyahEdition, Edition


def get_default_edition() -> Edition | None:
    return Edition.objects.filter(identifier=settings.DEFAULT_TRANSLATION_IDENTIFIER).first()


def get_translations_for_ayahs(ayah_ids: list[int], edition: Edition | None = None) -> dict[int, str]:
    """Return {ayah_id: translation_text} for the given ayahs in one query."""
    edition = edition or get_default_edition()
    if edition is None or not ayah_ids:
        return {}
    rows = AyahEdition.objects.filter(ayah_id__in=ayah_ids, edition_id=edition.id).values_list("ayah_id", "data")
    return dict(rows)
