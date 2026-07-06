import pytest
from django.core.exceptions import ValidationError

from apps.direct_messages.models import ReviewStatus, validate_status_transition

from .factories import make_direct_address

pytestmark = pytest.mark.django_db


def test_valid_transitions():
    validate_status_transition(ReviewStatus.DRAFT, ReviewStatus.PENDING_REVIEW)
    validate_status_transition(ReviewStatus.PENDING_REVIEW, ReviewStatus.APPROVED)
    validate_status_transition(ReviewStatus.APPROVED, ReviewStatus.PUBLISHED)
    validate_status_transition(ReviewStatus.REJECTED, ReviewStatus.DRAFT)


def test_invalid_transitions():
    with pytest.raises(ValidationError):
        validate_status_transition(ReviewStatus.DRAFT, ReviewStatus.PUBLISHED)
    with pytest.raises(ValidationError):
        validate_status_transition(ReviewStatus.DRAFT, ReviewStatus.APPROVED)
    with pytest.raises(ValidationError):
        validate_status_transition(ReviewStatus.REJECTED, ReviewStatus.PUBLISHED)


def test_approval_requires_editorial_fields():
    da = make_direct_address(status=ReviewStatus.DRAFT, command_summary="")
    da.status = ReviewStatus.APPROVED
    with pytest.raises(ValidationError):
        da.full_clean(exclude=["ayah"])
