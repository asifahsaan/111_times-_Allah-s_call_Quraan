from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def api_root(request):
    return JsonResponse(
        {
            "app": "111 Qur'an — Allah ki Pukaar (backend API)",
            "frontend": "http://localhost:5173",
            "admin": "/admin/",
            "health": "/api/health/",
            "endpoints": [
                "/api/direct-addresses/",
                "/api/daily-message/",
                "/api/topics/",
                "/api/guided-help/query/",
            ],
        }
    )


urlpatterns = [
    path("", api_root, name="api-root"),
    path("admin/", admin.site.urls),
    path("api/", include("apps.quran.urls")),
    path("api/", include("apps.direct_messages.urls")),
    path("api/", include("apps.learning.urls")),
    path("api/", include("apps.accounts.urls")),
]
