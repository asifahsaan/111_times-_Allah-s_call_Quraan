from django.contrib.auth.models import User

from apps.direct_messages.models import DirectAddress, ReviewStatus, Topic
from apps.quran.models import Ayah

# Ayah ids created by conftest source fixtures.
AYAH_2_183 = 190
AYAH_33_70 = 4225
AYAH_49_6 = 4618


def make_direct_address(
    ayah_id=AYAH_33_70,
    status=ReviewStatus.APPROVED,
    display_order=1,
    category="ay_imaan_walo",
    topics=(),
    **overrides,
):
    fields = {
        "category": category,
        "display_order": display_order,
        "phrase_roman": "Ay imaan walo",
        "simple_explanation_roman_urdu": "Seedhi aur sachchi baat karna taqwa ka hissa hai.",
        "simple_explanation_english": "Upright, truthful speech is part of taqwa.",
        "command_summary": "Sachchi, seedhi baat karo.",
        "avoid_summary": "Jhoot aur careless speech.",
        "daily_action": "Aaj ek conversation mein clear sach bolen.",
        "reflection_question": "Kya meri zubaan amanat hai?",
        "status": status,
    }
    fields.update(overrides)
    da = DirectAddress.objects.create(ayah=Ayah.objects.get(id=ayah_id), **fields)
    for slug in topics:
        topic, _ = Topic.objects.get_or_create(slug=slug, defaults={"name": slug.title()})
        da.topics.add(topic)
    return da


def make_user(username="tester", password="pass12345!"):
    return User.objects.create_user(username=username, password=password)
