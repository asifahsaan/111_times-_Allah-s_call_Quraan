from django.urls import path

from . import views

urlpatterns = [
    path("direct-addresses/", views.DirectAddressListView.as_view(), name="direct-address-list"),
    path("direct-addresses/<int:pk>/", views.DirectAddressDetailView.as_view(), name="direct-address-detail"),
    path("topics/", views.TopicListView.as_view(), name="topic-list"),
    path("daily-message/", views.daily_message, name="daily-message"),
    path("journey-stats/", views.journey_stats, name="journey-stats"),
    path("guided-help/query/", views.guided_help_query, name="guided-help-query"),
]
