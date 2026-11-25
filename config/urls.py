from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from lectures.views import martor_upload

urlpatterns = [
    path("admin/", admin.site.urls),
    path("martor-upload/", martor_upload, name="martor_upload"),
    path("martor/", include("martor.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT) + [
    path("", include("lectures.urls")),
]
