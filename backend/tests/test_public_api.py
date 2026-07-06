import pytest
from rest_framework.test import APIClient

from apps.direct_messages.models import ReviewStatus

from .factories import AYAH_2_183, AYAH_33_70, AYAH_49_6, make_direct_address

pytestmark = pytest.mark.django_db


@pytest.fixture
def client():
    return APIClient()


def test_health(client):
    response = client.get("/api/health/")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_surahs(client):
    response = client.get("/api/surahs/")
    assert response.status_code == 200
    numbers = [s["number"] for s in response.json()]
    assert 33 in numbers


def test_editions_filter(client):
    response = client.get("/api/editions/?language=en&type=translation")
    assert response.status_code == 200
    assert any(e["identifier"] == "en.sahih" for e in response.json())


def test_public_list_hides_draft(client):
    make_direct_address(ayah_id=AYAH_33_70, display_order=1, status=ReviewStatus.APPROVED)
    make_direct_address(ayah_id=AYAH_2_183, display_order=2, status=ReviewStatus.DRAFT)
    data = client.get("/api/direct-addresses/").json()
    assert data["count"] == 1
    assert data["results"][0]["reference"] == "Al-Ahzab 33:70"


def test_detail_returns_arabic_and_translation(client):
    da = make_direct_address(topics=["speech"])
    data = client.get(f"/api/direct-addresses/{da.id}/").json()
    assert "آمَنُوا" in data["arabic"]
    assert data["translation"]["edition_identifier"] == "en.sahih"
    assert "speak words" in data["translation"]["text"]
    assert data["command_summary"]
    assert data["topics"][0]["slug"] == "speech"


def test_detail_404_for_draft(client):
    da = make_direct_address(status=ReviewStatus.DRAFT)
    assert client.get(f"/api/direct-addresses/{da.id}/").status_code == 404


def test_filter_by_category(client):
    make_direct_address(ayah_id=AYAH_33_70, display_order=1, category="ay_imaan_walo")
    make_direct_address(ayah_id=AYAH_2_183, display_order=2, category="ay_logo")
    data = client.get("/api/direct-addresses/?category=ay_logo").json()
    assert data["count"] == 1
    assert data["results"][0]["category"] == "ay_logo"


def test_filter_by_topic(client):
    make_direct_address(ayah_id=AYAH_33_70, display_order=1, topics=["speech"])
    make_direct_address(ayah_id=AYAH_2_183, display_order=2, topics=["fasting"])
    data = client.get("/api/direct-addresses/?topic=speech").json()
    assert data["count"] == 1


def test_search_by_reference(client):
    make_direct_address(ayah_id=AYAH_33_70, display_order=1)
    make_direct_address(ayah_id=AYAH_2_183, display_order=2)
    data = client.get("/api/direct-addresses/?q=33:70").json()
    assert data["count"] == 1
    assert data["results"][0]["reference"] == "Al-Ahzab 33:70"


def test_search_by_text(client):
    make_direct_address(ayah_id=AYAH_33_70, display_order=1)
    make_direct_address(
        ayah_id=AYAH_2_183,
        display_order=2,
        simple_explanation_roman_urdu="Roza taqwa ki training hai.",
        command_summary="Roza rakho.",
    )
    data = client.get("/api/direct-addresses/?q=roza").json()
    assert data["count"] == 1


def test_daily_message_guest(client):
    make_direct_address()
    data = client.get("/api/daily-message/").json()
    assert data["reference"] == "Al-Ahzab 33:70"
    assert data["journey_total"] == 1


def test_daily_message_empty(client):
    assert client.get("/api/daily-message/").status_code == 404


def test_topics_endpoint_counts_public_only(client):
    make_direct_address(ayah_id=AYAH_33_70, display_order=1, topics=["speech"])
    make_direct_address(
        ayah_id=AYAH_49_6, display_order=2, status=ReviewStatus.DRAFT, topics=["speech"]
    )
    data = client.get("/api/topics/").json()
    speech = next(t for t in data if t["slug"] == "speech")
    assert speech["message_count"] == 1
