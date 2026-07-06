"""
Test fixtures.

The Quran source tables (surahs/ayahs/editions/ayah_edition) are unmanaged
models mapped onto an external dump, so Django's test runner does not create
them. We create minimal versions here with a small, known dataset.
"""
import pytest
from django.db import connection

SOURCE_SCHEMA = [
    """
    CREATE TABLE IF NOT EXISTS surahs (
        id INT UNSIGNED NOT NULL PRIMARY KEY,
        number INT NOT NULL,
        name_ar VARCHAR(255) NOT NULL,
        name_en VARCHAR(255) NOT NULL,
        name_en_translation VARCHAR(255) NOT NULL,
        type VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NULL,
        updated_at TIMESTAMP NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS ayahs (
        id INT UNSIGNED NOT NULL PRIMARY KEY,
        number INT NOT NULL,
        text TEXT NOT NULL,
        number_in_surah INT NOT NULL,
        page INT NOT NULL,
        surah_id INT NOT NULL,
        hizb_id INT NOT NULL,
        juz_id INT NOT NULL,
        sajda TINYINT(1) NOT NULL,
        created_at TIMESTAMP NULL,
        updated_at TIMESTAMP NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS editions (
        id INT UNSIGNED NOT NULL PRIMARY KEY,
        identifier VARCHAR(255) NOT NULL,
        language VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        englishName VARCHAR(255) NOT NULL,
        format VARCHAR(255) NOT NULL,
        type VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NULL,
        updated_at TIMESTAMP NULL
    )
    """,
    """
    CREATE TABLE IF NOT EXISTS ayah_edition (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        ayah_id INT UNSIGNED NOT NULL,
        edition_id INT UNSIGNED NOT NULL,
        data TEXT NOT NULL,
        is_audio TINYINT(1) NOT NULL,
        created_at TIMESTAMP NULL,
        updated_at TIMESTAMP NULL
    )
    """,
]

SOURCE_DATA = [
    "INSERT INTO surahs (id, number, name_ar, name_en, name_en_translation, type) VALUES "
    "(2, 2, 'البقرة', 'Al-Baqara', 'The Cow', 'Medinan'), "
    "(33, 33, 'الأحزاب', 'Al-Ahzab', 'The Clans', 'Medinan'), "
    "(49, 49, 'الحجرات', 'Al-Hujuraat', 'The Rooms', 'Medinan')",
    # Global ayah ids are arbitrary here; the app resolves via surah + number_in_surah.
    "INSERT INTO ayahs (id, number, text, number_in_surah, page, surah_id, hizb_id, juz_id, sajda) VALUES "
    "(190, 190, 'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ', 183, 28, 2, 3, 2, 0), "
    "(4225, 4225, 'يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللَّهَ وَقُولُوا قَوْلًا سَدِيدًا', 70, 427, 33, 43, 22, 0), "
    "(4618, 4618, 'يَا أَيُّهَا الَّذِينَ آمَنُوا إِن جَاءَكُمْ فَاسِقٌ بِنَبَإٍ فَتَبَيَّنُوا', 6, 516, 49, 52, 26, 0)",
    "INSERT INTO editions (id, identifier, language, name, englishName, format, type) VALUES "
    "(78, 'en.sahih', 'en', 'Saheeh International', 'Saheeh International', 'text', 'translation')",
    "INSERT INTO ayah_edition (ayah_id, edition_id, data, is_audio) VALUES "
    "(190, 78, 'O you who have believed, decreed upon you is fasting', 0), "
    "(4225, 78, 'O you who have believed, fear Allah and speak words of appropriate justice.', 0), "
    "(4618, 78, 'O you who have believed, if there comes to you a disobedient one with information, investigate.', 0)",
]


@pytest.fixture(scope="session")
def django_db_setup(django_db_setup, django_db_blocker):
    with django_db_blocker.unblock():
        with connection.cursor() as cursor:
            for statement in SOURCE_SCHEMA + SOURCE_DATA:
                cursor.execute(statement)
