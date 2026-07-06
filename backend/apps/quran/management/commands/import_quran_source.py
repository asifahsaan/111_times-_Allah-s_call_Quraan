"""
Verify (and optionally import) the Quran source tables.

The source data ships as a MySQL dump (data/quran.sql) which is normally
imported directly with the mysql client (see README). This command verifies
the expected tables and row counts are present, and prints clear guidance
if they are missing.
"""
from django.core.management.base import BaseCommand
from django.db import connection

EXPECTED = {
    "surahs": 114,
    "ayahs": 6236,
    "editions": 1,          # at least
    "ayah_edition": 1,      # at least
}


class Command(BaseCommand):
    help = "Verify the Quran source tables (surahs, ayahs, editions, ayah_edition) are imported."

    def handle(self, *args, **options):
        with connection.cursor() as cursor:
            cursor.execute("SHOW TABLES")
            tables = {row[0] for row in cursor.fetchall()}

            missing = [t for t in EXPECTED if t not in tables]
            if missing:
                self.stderr.write(self.style.ERROR(f"Missing source tables: {', '.join(missing)}"))
                self.stderr.write(
                    "Import the dump first, e.g.:\n"
                    "  docker exec -i quraan111_mysql mysql -uroot -p<password> quran < data/quran.sql"
                )
                raise SystemExit(1)

            ok = True
            for table, minimum in EXPECTED.items():
                cursor.execute(f"SELECT COUNT(*) FROM `{table}`")
                count = cursor.fetchone()[0]
                exact = table in ("surahs", "ayahs")
                good = count == minimum if exact else count >= minimum
                style = self.style.SUCCESS if good else self.style.ERROR
                self.stdout.write(style(f"{table}: {count} rows"))
                ok = ok and good

        if not ok:
            raise SystemExit(1)
        self.stdout.write(self.style.SUCCESS("Quran source data looks good."))
