import datetime
import re

from django.db.models import Count, Q
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.learning.models import ActionProgress, Bookmark

from .models import DirectAddress, DirectAddressCategory, Topic
from .serializers import (
    DirectAddressDetailSerializer,
    DirectAddressListSerializer,
    TopicSerializer,
)
from .synonyms import expand_terms
from .translations import get_translations_for_ayahs

REFERENCE_RE = re.compile(r"^(\d{1,3}):(\d{1,3})$")


def public_queryset():
    return (
        DirectAddress.public.select_related("ayah", "ayah__surah")
        .prefetch_related("topics")
        .order_by("display_order")
    )


def user_learning_context(request, direct_address_ids):
    """Bookmark/done id sets for the current user (empty for guests)."""
    if not request.user.is_authenticated:
        return {"bookmarked_ids": set(), "done_ids": set()}
    bookmarked = set(
        Bookmark.objects.filter(user=request.user, direct_address_id__in=direct_address_ids).values_list(
            "direct_address_id", flat=True
        )
    )
    done = set(
        ActionProgress.objects.filter(
            user=request.user, direct_address_id__in=direct_address_ids, status=ActionProgress.Status.DONE
        ).values_list("direct_address_id", flat=True)
    )
    return {"bookmarked_ids": bookmarked, "done_ids": done}


def apply_search(qs, q: str):
    q = q.strip()
    if not q:
        return qs
    ref = REFERENCE_RE.match(q)
    if ref:
        return qs.filter(ayah__surah__number=int(ref.group(1)), ayah__number_in_surah=int(ref.group(2)))
    category_matches = [
        value for value, label in DirectAddressCategory.choices if q.lower() in label.lower()
    ]
    filters = (
        Q(ayah__surah__name_en__icontains=q)
        | Q(display_title__icontains=q)
        | Q(phrase_roman__icontains=q)
        | Q(simple_explanation_roman_urdu__icontains=q)
        | Q(simple_explanation_english__icontains=q)
        | Q(command_summary__icontains=q)
        | Q(daily_action__icontains=q)
        | Q(topics__slug__icontains=q)
        | Q(topics__name__icontains=q)
        | Q(category__in=category_matches)
    )
    # Synonym expansion: "namaz" should reach content tagged `worship`.
    for term in expand_terms([w for w in re.findall(r"\w+", q.lower())]):
        if term != q.lower():
            filters |= Q(topics__slug__icontains=term) | Q(topics__name__icontains=term)
    return qs.filter(filters).distinct()


class DirectAddressListView(generics.ListAPIView):
    serializer_class = DirectAddressListSerializer

    def get_queryset(self):
        qs = public_queryset()
        params = self.request.query_params
        category = params.get("category")
        if category:
            qs = qs.filter(category=category)
        topic = params.get("topic")
        if topic:
            qs = qs.filter(topics__slug=topic)
        q = params.get("q")
        if q:
            qs = apply_search(qs, q)
        if self.request.user.is_authenticated:
            if params.get("bookmarked") in ("true", "1"):
                qs = qs.filter(learning_bookmarks__user=self.request.user)
            if params.get("completed") in ("true", "1"):
                qs = qs.filter(
                    action_progress__user=self.request.user,
                    action_progress__status=ActionProgress.Status.DONE,
                )
        return qs.distinct()

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        items = page if page is not None else list(queryset)
        context = {
            "request": request,
            "translations": get_translations_for_ayahs([da.ayah_id for da in items]),
            **user_learning_context(request, [da.id for da in items]),
        }
        serializer = self.get_serializer(items, many=True, context=context)
        if page is not None:
            return self.get_paginated_response(serializer.data)
        return Response(serializer.data)


class DirectAddressDetailView(generics.RetrieveAPIView):
    serializer_class = DirectAddressDetailSerializer

    def get_queryset(self):
        return public_queryset().prefetch_related(
            "word_notes",
            "tafsir_notes",
            "related_links__to_direct_address__ayah__surah",
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        context = {
            "request": request,
            "translations": get_translations_for_ayahs([instance.ayah_id]),
            **user_learning_context(request, [instance.id]),
        }
        return Response(DirectAddressDetailSerializer(instance, context=context).data)


class TopicListView(generics.ListAPIView):
    serializer_class = TopicSerializer
    pagination_class = None

    def get_queryset(self):
        return Topic.objects.annotate(
            message_count=Count(
                "direct_addresses",
                filter=Q(direct_addresses__status__in=("approved", "published")),
            )
        ).order_by("display_order", "slug")


@api_view(["GET"])
@permission_classes([AllowAny])
def journey_stats(request):
    """Public journey statistics for the dashboard."""
    qs = DirectAddress.public.all()
    by_category = {row["category"]: row["n"] for row in qs.values("category").annotate(n=Count("id"))}
    done_ids: set[int] = set()
    if request.user.is_authenticated:
        done_ids = set(
            ActionProgress.objects.filter(
                user=request.user, status=ActionProgress.Status.DONE
            ).values_list("direct_address_id", flat=True)
        )
    done_by_category = {}
    if done_ids:
        done_by_category = {
            row["category"]: row["n"]
            for row in qs.filter(id__in=done_ids).values("category").annotate(n=Count("id"))
        }
    categories = [
        {
            "key": value,
            "label": label,
            "total": by_category.get(value, 0),
            "done": done_by_category.get(value, 0),
        }
        for value, label in DirectAddressCategory.choices
        if by_category.get(value, 0)
    ]
    return Response(
        {
            "journey_total": qs.count(),
            "planned_total": 111,
            "done": len(done_ids),
            "categories": categories,
            "topics_count": Topic.objects.filter(
                direct_addresses__status__in=("approved", "published")
            ).distinct().count(),
        }
    )


@api_view(["GET"])
@permission_classes([AllowAny])
def daily_message(request):
    """One direct message for today.

    Authenticated: next incomplete message by display order.
    Guest: deterministic daily pick.
    Optional ?next=<display_order> lets the UI page forward for testing.
    """
    qs = public_queryset()
    total = qs.count()
    if total == 0:
        return Response(
            {"detail": "No approved direct messages available yet."}, status=status.HTTP_404_NOT_FOUND
        )

    instance = None
    after = request.query_params.get("after")
    if after and after.isdigit():
        instance = qs.filter(display_order__gt=int(after)).first() or qs.first()
    elif request.user.is_authenticated:
        done_ids = ActionProgress.objects.filter(
            user=request.user, status=ActionProgress.Status.DONE
        ).values_list("direct_address_id", flat=True)
        instance = qs.exclude(id__in=list(done_ids)).first() or qs.first()
    else:
        index = datetime.date.today().toordinal() % total
        instance = qs[index]

    context = {
        "request": request,
        "translations": get_translations_for_ayahs([instance.ayah_id]),
        **user_learning_context(request, [instance.id]),
    }
    data = DirectAddressDetailSerializer(instance, context=context).data
    data["journey_total"] = total
    return Response(data)


@api_view(["POST"])
@permission_classes([AllowAny])
def guided_help_query(request):
    """Retrieval-only guided help: matches approved content, never generates."""
    query = (request.data.get("query") or "").strip()
    lang = request.data.get("lang") if request.data.get("lang") in ("english", "roman_urdu") else "english"
    safety_note = (
        "For complex religious rulings, it is best to ask a qualified scholar."
    )
    if not query:
        return Response(
            {
                "answer_type": "retrieval",
                "message": "Type a question or topic, e.g. 'speech' or 'parents'.",
                "results": [],
                "safety_note": safety_note,
            }
        )

    stopwords = {
        "mujhe", "chahiye", "ke", "bare", "mein", "hai", "hain", "kya", "ki", "ka",
        "se", "aur", "the", "a", "an", "of", "for", "about", "i", "want", "need",
        "how", "to", "help", "please", "karna", "karni", "karne",
    }
    words = [w for w in re.findall(r"\w+", query.lower()) if w not in stopwords and len(w) > 2]
    words = expand_terms(words)

    qs = public_queryset()
    filters = Q()
    for word in words or [query.lower()]:
        filters |= (
            Q(topics__slug__icontains=word)
            | Q(topics__name__icontains=word)
            | Q(display_title__icontains=word)
            | Q(simple_explanation_roman_urdu__icontains=word)
            | Q(simple_explanation_english__icontains=word)
            | Q(command_summary__icontains=word)
            | Q(avoid_summary__icontains=word)
            | Q(daily_action__icontains=word)
        )
    matches = list(qs.filter(filters).distinct()[:5])

    if not matches:
        available_topics = list(
            Topic.objects.filter(direct_addresses__status__in=("approved", "published"))
            .distinct()
            .order_by("display_order", "slug")
            .values("slug", "name", "name_roman_urdu")[:12]
        )
        return Response(
            {
                "answer_type": "retrieval",
                "message": "No match found in the approved content yet. You can explore the Topics page instead — or try one of the suggested topics below.",
                "results": [],
                "suggested_topics": available_topics,
                "safety_note": safety_note,
            }
        )

    translations = get_translations_for_ayahs([m.ayah_id for m in matches])

    def pick(english_value, roman_urdu_value):
        return (roman_urdu_value or english_value) if lang == "roman_urdu" else (english_value or roman_urdu_value)

    results = [
        {
            "direct_address_id": m.id,
            "reference": m.reference,
            "category": m.category,
            "arabic": m.ayah.text,
            "translation": translations.get(m.ayah_id, ""),
            "simple_explanation": pick(m.simple_explanation_english, m.simple_explanation_roman_urdu),
            "daily_action": pick(m.daily_action, m.daily_action_roman_urdu),
            "topics": [t.slug for t in m.topics.all()],
        }
        for m in matches
    ]
    return Response(
        {
            "answer_type": "retrieval",
            "message": "These approved direct messages look relevant to your question.",
            "results": results,
            "safety_note": safety_note,
        }
    )
