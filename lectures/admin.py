from django.contrib import admin
from django.db import models
from django.db.models import Max
from martor.widgets import AdminMartorWidget

from .models import Course, Lecture


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "order")
    list_editable = ("order",)
    prepopulated_fields = {"slug": ("title",)}


@admin.register(Lecture)
class LectureAdmin(admin.ModelAdmin):
    list_display = ("title", "course", "number", "is_published", "updated_at")
    list_display_links = ("title",)
    list_editable = ("is_published",)
    list_filter = ("course", "is_published")
    search_fields = ("title", "description", "content")
    ordering = ("course", "number")
    save_on_top = True
    fieldsets = (
        (None, {"fields": (("course", "number", "is_published"), "title", "description")}),
        ("Content", {"fields": ("content",)}),
    )
    formfield_overrides = {models.TextField: {"widget": AdminMartorWidget}}

    class Media:
        css = {"all": ("lectures/admin-preview.css",)}
        js = ("lectures/admin-math.js",)

    def get_changeform_initial_data(self, request):
        """/admin/lectures/lecture/add/?course=<id> pre-fills the next session number."""
        initial = super().get_changeform_initial_data(request)
        course_id = request.GET.get("course")
        if course_id and course_id.isdigit():
            last = Lecture.objects.filter(course_id=course_id).aggregate(m=Max("number"))["m"] or 0
            initial.update(course=course_id, number=last + 1)
        return initial
