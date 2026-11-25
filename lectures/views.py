import uuid
from pathlib import Path

from django.contrib.admin.views.decorators import staff_member_required
from django.core.files.storage import default_storage
from django.db.models import Count, Q
from django.http import Http404, HttpResponse, JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from .models import Course, Lecture

ALLOWED_IMAGE_EXT = {".png", ".jpg", ".jpeg", ".gif", ".webp"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024


def _visible(request, qs):
    return qs if request.user.is_staff else qs.filter(is_published=True)


def home(request):
    courses = Course.objects.annotate(count=Count("lectures", filter=Q(lectures__is_published=True)))
    return render(request, "lectures/home.html", {"courses": courses})


def course_index(request, course):
    course = get_object_or_404(Course, slug=course)
    lectures = _visible(request, course.lectures.all())
    return render(request, "lectures/course.html", {"course": course, "lectures": lectures})


def lecture_redirect(request, course, n):
    return redirect("session", course=course, n=n, permanent=True)

def session_markdown(request, course, n):
    """Raw markdown of a lecture: /<course>/<n>.md  (add ?download for a file download)."""
    course = get_object_or_404(Course, slug=course)
    lecture = get_object_or_404(_visible(request, course.lectures.all()), number=n)
    text = f"# {lecture.title}\n\n{lecture.content.strip()}\n"
    if "download" in request.GET:
        resp = HttpResponse(text, content_type="text/markdown; charset=utf-8")
        resp["Content-Disposition"] = f'attachment; filename="{course.slug}-{lecture.number}.md"'
    else:
        # text/plain so browsers display it instead of downloading it
        resp = HttpResponse(text, content_type="text/plain; charset=utf-8")
    return resp

def session(request, course, n):
    course = get_object_or_404(Course, slug=course)
    lectures = list(_visible(request, course.lectures.all()))
    lecture = next((l for l in lectures if l.number == n), None)
    if lecture is None:
        raise Http404("Session not found")
    i = lectures.index(lecture)
    return render(request, "lectures/session.html", {
        "course": course,
        "lecture": lecture,
        "lectures": lectures,
        "prev_n": lectures[i - 1].number if i > 0 else None,
        "next_n": lectures[i + 1].number if i < len(lectures) - 1 else None,
    })


@staff_member_required
@require_POST
def martor_upload(request):
    """Local image upload for the Martor editor (replaces the default imgur uploader)."""
    f = request.FILES.get("markdown-image-upload")
    if not f:
        return JsonResponse({"status": 400, "error": "No file"})
    ext = Path(f.name).suffix.lower()
    if ext not in ALLOWED_IMAGE_EXT:
        return JsonResponse({"status": 415, "error": "Only png, jpg, gif, webp are allowed"})
    if f.size > MAX_IMAGE_BYTES:
        return JsonResponse({"status": 413, "error": "Max 5 MB"})
    name = default_storage.save(f"uploads/{uuid.uuid4().hex}{ext}", f)
    return JsonResponse({"status": 200, "link": request.build_absolute_uri(default_storage.url(name)), "name": f.name})
