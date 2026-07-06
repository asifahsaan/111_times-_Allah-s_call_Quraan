from django.db import connection
from rest_framework import generics
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import Ayah, Edition, Surah
from .serializers import AyahSerializer, EditionSerializer, SurahSerializer


@api_view(["GET"])
@permission_classes([AllowAny])
def health(request):
    db_ok = True
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except Exception:
        db_ok = False
    return Response({"status": "ok" if db_ok else "degraded", "database": db_ok})


class SurahListView(generics.ListAPIView):
    queryset = Surah.objects.all()
    serializer_class = SurahSerializer
    pagination_class = None


class AyahListView(generics.ListAPIView):
    serializer_class = AyahSerializer

    def get_queryset(self):
        qs = Ayah.objects.select_related("surah").order_by("id")
        surah_id = self.request.query_params.get("surah_id")
        if surah_id:
            qs = qs.filter(surah_id=surah_id)
        q = self.request.query_params.get("q")
        if q:
            qs = qs.filter(text__icontains=q)
        return qs


class EditionListView(generics.ListAPIView):
    serializer_class = EditionSerializer
    pagination_class = None

    def get_queryset(self):
        qs = Edition.objects.all()
        language = self.request.query_params.get("language")
        if language:
            qs = qs.filter(language=language)
        type_ = self.request.query_params.get("type")
        if type_:
            qs = qs.filter(type=type_)
        return qs
