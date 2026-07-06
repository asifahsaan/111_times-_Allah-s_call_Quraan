from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health, name="health"),
    path("surahs/", views.SurahListView.as_view(), name="surah-list"),
    path("ayahs/", views.AyahListView.as_view(), name="ayah-list"),
    path("editions/", views.EditionListView.as_view(), name="edition-list"),
]
