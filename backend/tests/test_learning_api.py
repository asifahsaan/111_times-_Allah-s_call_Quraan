import pytest
from rest_framework.test import APIClient

from apps.learning.models import Bookmark

from .factories import AYAH_2_183, make_direct_address, make_user

pytestmark = pytest.mark.django_db


@pytest.fixture
def client():
    return APIClient()


@pytest.fixture
def user():
    return make_user()


@pytest.fixture
def auth_client(user):
    client = APIClient()
    client.force_authenticate(user=user)
    return client


def test_bookmark_requires_auth(client):
    da = make_direct_address()
    assert client.post("/api/bookmarks/", {"direct_address_id": da.id}).status_code == 401


def test_bookmark_create_and_delete(auth_client, user):
    da = make_direct_address()
    response = auth_client.post("/api/bookmarks/", {"direct_address_id": da.id})
    assert response.status_code == 201
    # Duplicate does not error or duplicate.
    auth_client.post("/api/bookmarks/", {"direct_address_id": da.id})
    assert Bookmark.objects.filter(user=user, direct_address=da).count() == 1

    response = auth_client.delete(f"/api/bookmarks/{da.id}/")
    assert response.status_code == 200
    assert Bookmark.objects.count() == 0


def test_action_progress_done(auth_client):
    da = make_direct_address()
    response = auth_client.post("/api/action-progress/", {"direct_address_id": da.id, "status": "done"})
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "done"
    assert body["completed_at"] is not None

    data = auth_client.get("/api/direct-addresses/?completed=true").json()
    assert data["count"] == 1


def test_journal_requires_auth(client):
    da = make_direct_address()
    assert client.post("/api/journal/", {"direct_address_id": da.id, "body": "x"}).status_code == 401
    assert client.get("/api/journal/").status_code == 401


def test_journal_crud_and_ownership(auth_client):
    da = make_direct_address()
    response = auth_client.post(
        "/api/journal/",
        {"direct_address_id": da.id, "prompt": "Kya meri zubaan amanat hai?", "body": "Aaj main sach bolunga."},
    )
    assert response.status_code == 201
    entry_id = response.json()["id"]

    response = auth_client.put(
        f"/api/journal/{entry_id}/", {"direct_address_id": da.id, "body": "Updated reflection."}
    )
    assert response.status_code == 200
    assert response.json()["body"] == "Updated reflection."

    # Another user cannot see or edit this entry.
    other = APIClient()
    other.force_authenticate(user=make_user("other"))
    assert other.get("/api/journal/").json() == []
    assert other.get(f"/api/journal/{entry_id}/").status_code == 404
    assert other.delete(f"/api/journal/{entry_id}/").status_code == 404

    assert auth_client.delete(f"/api/journal/{entry_id}/").status_code == 204


def test_progress_summary(auth_client):
    da = make_direct_address()
    auth_client.post("/api/bookmarks/", {"direct_address_id": da.id})
    auth_client.post("/api/action-progress/", {"direct_address_id": da.id, "status": "done"})
    data = auth_client.get("/api/progress-summary/").json()
    assert data == {"journey_total": 1, "actions_done": 1, "bookmarks": 1, "journal_entries": 0}


def test_bookmarked_filter_in_list(auth_client):
    da1 = make_direct_address(display_order=1)
    make_direct_address(ayah_id=AYAH_2_183, display_order=2)
    auth_client.post("/api/bookmarks/", {"direct_address_id": da1.id})
    data = auth_client.get("/api/direct-addresses/?bookmarked=true").json()
    assert data["count"] == 1
    assert data["results"][0]["is_bookmarked"] is True
