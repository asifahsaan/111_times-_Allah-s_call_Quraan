import pytest
from django.core.management import CommandError, call_command

from apps.direct_messages.models import DirectAddress, Topic

pytestmark = pytest.mark.django_db

CSV_HEADER = (
    "surah_number,ayah_number_in_surah,category,display_order,phrase_roman,"
    "simple_explanation_roman_urdu,simple_explanation_english,command_summary,"
    "avoid_summary,daily_action,reflection_question,topics,status\n"
)

ROW = (
    '33,70,ay_imaan_walo,1,Ay imaan walo,"Sachchi baat karo.","Speak truth.",'
    '"Seedhi baat karo.","Jhoot se bacho.","Aaj sach bolen.","Kya meri zubaan amanat hai?",'
    "speech|truth,approved\n"
)


def write_csv(tmp_path, content):
    path = tmp_path / "seed.csv"
    path.write_text(CSV_HEADER + content, encoding="utf-8")
    return str(path)


def test_import_creates_direct_address_and_topics(tmp_path):
    call_command("import_direct_addresses", write_csv(tmp_path, ROW))
    da = DirectAddress.objects.get()
    assert da.reference == "Al-Ahzab 33:70"
    assert da.status == "approved"
    assert {t.slug for t in da.topics.all()} == {"speech", "truth"}


def test_import_is_idempotent(tmp_path):
    path = write_csv(tmp_path, ROW)
    call_command("import_direct_addresses", path)
    call_command("import_direct_addresses", path)
    assert DirectAddress.objects.count() == 1
    assert Topic.objects.filter(slug="speech").count() == 1


def test_import_reports_missing_ayah(tmp_path, capsys):
    bad_row = ROW.replace("33,70", "33,999")
    path = write_csv(tmp_path, bad_row)
    with pytest.raises(CommandError):
        call_command("import_direct_addresses", path)
    assert DirectAddress.objects.count() == 0


def test_import_rejects_invalid_status(tmp_path):
    bad_row = ROW.replace(",approved", ",made_up_status")
    path = write_csv(tmp_path, bad_row)
    with pytest.raises(CommandError):
        call_command("import_direct_addresses", path)
