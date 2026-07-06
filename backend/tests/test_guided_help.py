import pytest
from rest_framework.test import APIClient

from apps.direct_messages.models import ReviewStatus

from .factories import AYAH_2_183, AYAH_33_70, make_direct_address

pytestmark = pytest.mark.django_db


@pytest.fixture
def client():
    return APIClient()


def test_query_matches_topic(client):
    make_direct_address(topics=["speech"])
    response = client.post("/api/guided-help/query/", {"query": "mujhe speech control chahiye"}, format="json")
    assert response.status_code == 200
    body = response.json()
    assert body["answer_type"] == "retrieval"
    assert len(body["results"]) == 1
    assert body["results"][0]["reference"] == "Al-Ahzab 33:70"
    assert body["safety_note"]


def test_no_match_fallback(client):
    make_direct_address(topics=["speech"])
    body = client.post("/api/guided-help/query/", {"query": "cryptocurrency staking"}, format="json").json()
    assert body["results"] == []
    assert "Topics" in body["message"]


def test_draft_content_never_returned(client):
    make_direct_address(
        ayah_id=AYAH_2_183, display_order=5, status=ReviewStatus.DRAFT, topics=["fasting"]
    )
    body = client.post("/api/guided-help/query/", {"query": "fasting"}, format="json").json()
    assert body["results"] == []


def test_empty_query(client):
    body = client.post("/api/guided-help/query/", {"query": ""}, format="json").json()
    assert body["results"] == []
