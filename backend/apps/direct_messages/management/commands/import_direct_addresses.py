"""
Import curated direct addresses from a CSV file.

Usage:
    python manage.py import_direct_addresses seed/direct_addresses_seed_sample.csv

Each row is resolved against the source `ayahs` table by surah_number +
ayah_number_in_surah. Existing DirectAddress rows (same ayah) are updated,
so the command is idempotent.
"""
import csv
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils.text import slugify

from apps.direct_messages.models import DirectAddress, ReviewStatus, Topic
from apps.quran.models import Ayah, Surah

VALID_STATUSES = {choice[0] for choice in ReviewStatus.choices}

# Short descriptions for known topics, applied on create and backfilled when empty.
TOPIC_DESCRIPTIONS = {
    "taqwa": "God-consciousness — living with awareness of Allah in every choice.",
    "speech": "What we say and how we say it: truthfulness, kindness, and restraint of the tongue.",
    "justice": "Fairness in judgment, testimony, and dealings — even against your own interest.",
    "family": "Parents, spouses, children, and the rights of kinship.",
    "relationships": "How believers treat one another: trust, good assumptions, and repairing ties.",
    "worship": "Acts of devotion to Allah — prayer, remembrance, and sincere obedience.",
    "accountability": "Standing before Allah for our choices — living with the Hereafter in mind.",
    "community": "The shared duties and manners that keep a society healthy.",
    "business": "Honesty and ethics in trade, money, and work.",
    "ethics": "Personal integrity in daily conduct and decisions.",
    "tawbah": "Turning back to Allah — repentance, renewal, and hope in His mercy.",
    "character": "The traits the Qur'an builds: honesty, humility, patience, self-control.",
    "fasting": "Fasting as training in self-restraint and taqwa.",
    "discipline": "Controlling desires and habits for the sake of Allah.",
    "truth": "Truthfulness in word and testimony.",
    "news": "Handling information responsibly in the age of forwards and rumors.",
    "verification": "Checking before believing or sharing — the Qur'anic standard for information.",
    "respect": "Protecting the dignity of others in humor, names, and treatment.",
    "gheebat": "Backbiting and the harms of talking about people behind their backs.",
    "suspicion": "Avoiding baseless assumptions about people's intentions.",
    "equality": "No superiority by race, tribe, or nationality — honor is by taqwa.",
    "obedience": "Following Allah and His Messenger ﷺ as the final authority.",
    "leadership": "Authority and its limits in a believer's life.",
    "decision": "Making choices with Allah's guidance as the reference point.",
    "faith": "Iman — belief that shows up in action.",
    "purpose": "Why we exist and where every effort is ultimately heading.",
    "creator": "Recognizing the One who created and sustains us.",
    "humanity": "The shared origin and dignity of all people.",
    "akhirah": "The Hereafter — the meeting with Allah that gives life direction.",
    "work": "Turning daily work into something weighed on the scale of the Hereafter.",
    "gratitude": "Recognizing Allah's generosity and responding with thanks.",
    "heart": "The inner state — sincerity, softness, and what corrupts or purifies it.",
}

# Roman Urdu name for each topic slug (English topic names are the slug title-cased).
TOPIC_NAMES_ROMAN_URDU = {
    "taqwa": "Taqwa",
    "speech": "Zubaan",
    "justice": "Insaf",
    "family": "Khandaan",
    "relationships": "Rishtay",
    "worship": "Ibadat",
    "accountability": "Jawabdahi",
    "community": "Muashira",
    "business": "Karobar",
    "ethics": "Akhlaqiyat",
    "tawbah": "Tawbah",
    "character": "Kirdar",
    "fasting": "Roza",
    "discipline": "Nazm-o-Zabt",
    "truth": "Sachai",
    "news": "Khabar",
    "verification": "Tasdeeq",
    "respect": "Ehtaram",
    "gheebat": "Gheebat",
    "suspicion": "Bad-gumani",
    "equality": "Musawaat",
    "obedience": "Itaat",
    "leadership": "Qiyadat",
    "decision": "Faisla",
    "faith": "Iman",
    "purpose": "Maqsad",
    "creator": "Khaliq",
    "humanity": "Insaniyat",
    "akhirah": "Akhirah",
    "work": "Kaam",
    "gratitude": "Shukar",
    "heart": "Dil",
}

# Roman Urdu descriptions, matching TOPIC_DESCRIPTIONS above.
TOPIC_DESCRIPTIONS_ROMAN_URDU = {
    "taqwa": "Allah ka khof aur ehsaas — har faisle mein Allah ko yaad rakhna.",
    "speech": "Hum kya bolte hain aur kaise bolte hain: sachai, narmi, aur zubaan par control.",
    "justice": "Faisle, gawahi aur maamlaat mein insaf — chahe apne khilaf hi kyun na ho.",
    "family": "Walidain, shareek-e-hayat, bachay, aur rishtedaron ke huqooq.",
    "relationships": "Momino ka ek dusre se sulook: aitmaad, husn-e-zan, aur rishtay sudharna.",
    "worship": "Allah ki ibadat — namaz, zikr, aur khaalis itaat.",
    "accountability": "Allah ke samne apne amaal ka hisaab — Akhirat ko zehan mein rakh kar jeena.",
    "community": "Woh mushtaraka zimmedariyan aur adaab jo samaj ko sehatmand rakhte hain.",
    "business": "Tijarat, paisay, aur kaam mein diyanatdari aur akhlaqiyat.",
    "ethics": "Roz marra ke amaal aur faislon mein zaati diyanat.",
    "tawbah": "Allah ki taraf lautna — tawbah, tajdeed, aur Us ki rehmat se umeed.",
    "character": "Wo sifaat jo Qur'an banata hai: sachai, inkisari, sabr, khud par control.",
    "fasting": "Roza — self-control aur taqwa ki training.",
    "discipline": "Allah ke liye khwahishaat aur aadaton par control.",
    "truth": "Baat aur gawahi mein sachai.",
    "news": "Forward messages aur afwahon ke daur mein maloomat ko zimmedari se handle karna.",
    "verification": "Yaqeen karne ya share karne se pehle tasdeeq karna — Qur'an ka usool.",
    "respect": "Mazaq, naam, aur sulook mein doosron ki izzat ka khayal.",
    "gheebat": "Gheebat aur logon ke peeth peeche baat karne ke nuqsanaat.",
    "suspicion": "Logon ki niyyat ke baare mein bila wajah gumaan se bachna.",
    "equality": "Rang, qabeela, ya qaumiyat ki bunyad par koi bartari nahi — izzat taqwa se hai.",
    "obedience": "Allah aur Us ke Rasool ﷺ ki itaat ko final authority maana.",
    "leadership": "Ikhtiyar aur momin ki zindagi mein uski hadain.",
    "decision": "Faislay Allah ki hidayat ko reference point bana kar karna.",
    "faith": "Iman — aqeeda jo amal mein zahir ho.",
    "purpose": "Hum kyun hain aur har koshish aakhirkar kis taraf ja rahi hai.",
    "creator": "Us zaat ko pehchanna jisne humein paida kiya aur sambhalta hai.",
    "humanity": "Sab insano ka mushtarka asal aur waqar.",
    "akhirah": "Akhirat — Allah se mulaqat jo zindagi ko sahi simat deti hai.",
    "work": "Roz marra ke kaam ko Akhirat ke mizan par tolna.",
    "gratitude": "Allah ki generosity ko pehchan kar shukar ada karna.",
    "heart": "Dil ki halat — ikhlas, narmi, aur woh cheezein jo dil ko bigaarti ya paak karti hain.",
}


class Command(BaseCommand):
    help = "Import direct addresses from a CSV file (see seed/direct_addresses_seed_sample.csv)."

    def add_arguments(self, parser):
        parser.add_argument("csv_path", help="Path to the CSV file")

    @transaction.atomic
    def handle(self, *args, **options):
        csv_path = Path(options["csv_path"])
        if not csv_path.is_absolute():
            # Resolve relative to the repository root (parent of backend/).
            repo_root = Path(__file__).resolve().parents[5]
            candidate = repo_root / csv_path
            csv_path = candidate if candidate.exists() else Path.cwd() / options["csv_path"]
        if not csv_path.exists():
            raise CommandError(f"CSV file not found: {csv_path}")

        created, updated, errors = 0, 0, []
        with open(csv_path, encoding="utf-8-sig", newline="") as fh:
            reader = csv.DictReader(fh)
            for line_no, row in enumerate(reader, start=2):
                try:
                    result = self.import_row(row)
                    if result == "created":
                        created += 1
                    else:
                        updated += 1
                except Exception as exc:
                    errors.append(f"line {line_no}: {exc}")

        for error in errors:
            self.stderr.write(self.style.ERROR(error))
        self.stdout.write(
            self.style.SUCCESS(f"Import finished: {created} created, {updated} updated, {len(errors)} errors.")
        )
        if errors:
            raise CommandError("Import completed with errors (see above); transaction rolled back.")

    def import_row(self, row) -> str:
        surah_number = int(row["surah_number"])
        ayah_number = int(row["ayah_number_in_surah"])

        surah = Surah.objects.filter(number=surah_number).first()
        if surah is None:
            raise ValueError(f"Surah {surah_number} not found in source data")
        ayah = Ayah.objects.filter(surah_id=surah.id, number_in_surah=ayah_number).first()
        if ayah is None:
            raise ValueError(f"Ayah {surah_number}:{ayah_number} not found in source data")

        status = (row.get("status") or "draft").strip()
        if status not in VALID_STATUSES:
            raise ValueError(f"Invalid status '{status}'")

        defaults = {
            "category": row["category"].strip(),
            "display_order": int(row["display_order"]),
            "phrase_roman": (row.get("phrase_roman") or "").strip(),
            "simple_explanation_roman_urdu": (row.get("simple_explanation_roman_urdu") or "").strip(),
            "simple_explanation_english": (row.get("simple_explanation_english") or "").strip(),
            "command_summary": (row.get("command_summary") or "").strip(),
            "command_summary_roman_urdu": (row.get("command_summary_roman_urdu") or "").strip(),
            "avoid_summary": (row.get("avoid_summary") or "").strip(),
            "avoid_summary_roman_urdu": (row.get("avoid_summary_roman_urdu") or "").strip(),
            "daily_action": (row.get("daily_action") or "").strip(),
            "daily_action_roman_urdu": (row.get("daily_action_roman_urdu") or "").strip(),
            "reflection_question": (row.get("reflection_question") or "").strip(),
            "reflection_question_roman_urdu": (row.get("reflection_question_roman_urdu") or "").strip(),
            "status": status,
        }
        obj, was_created = DirectAddress.objects.update_or_create(ayah_id=ayah.id, defaults=defaults)

        topic_slugs = [t.strip() for t in (row.get("topics") or "").split("|") if t.strip()]
        topics = []
        for raw in topic_slugs:
            slug = slugify(raw)
            topic, _ = Topic.objects.get_or_create(
                slug=slug,
                defaults={
                    "name": raw.replace("-", " ").title(),
                    "name_roman_urdu": TOPIC_NAMES_ROMAN_URDU.get(slug, ""),
                    "description": TOPIC_DESCRIPTIONS.get(slug, ""),
                    "description_roman_urdu": TOPIC_DESCRIPTIONS_ROMAN_URDU.get(slug, ""),
                },
            )
            update_fields = []
            if not topic.description and slug in TOPIC_DESCRIPTIONS:
                topic.description = TOPIC_DESCRIPTIONS[slug]
                update_fields.append("description")
            if not topic.name_roman_urdu and slug in TOPIC_NAMES_ROMAN_URDU:
                topic.name_roman_urdu = TOPIC_NAMES_ROMAN_URDU[slug]
                update_fields.append("name_roman_urdu")
            if not topic.description_roman_urdu and slug in TOPIC_DESCRIPTIONS_ROMAN_URDU:
                topic.description_roman_urdu = TOPIC_DESCRIPTIONS_ROMAN_URDU[slug]
                update_fields.append("description_roman_urdu")
            if update_fields:
                topic.save(update_fields=update_fields)
            topics.append(topic)
        obj.topics.set(topics)

        return "created" if was_created else "updated"
