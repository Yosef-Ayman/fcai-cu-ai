from django.core.exceptions import ValidationError
from django.db import models
from django.urls import reverse

from .rendering import render_with_toc

RESERVED_SLUGS = {"admin", "martor", "martor-upload", "media", "static"}


def validate_course_slug(value):
    if value.lower() in RESERVED_SLUGS:
        raise ValidationError(f'"{value}" is reserved. Pick another slug.')


class Course(models.Model):
    slug = models.SlugField(unique=True, validators=[validate_course_slug],
                            help_text="Used in the URL, e.g. tfml -> /tfml/1")
    title = models.CharField(max_length=200)
    description = models.CharField(max_length=300, blank=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "title"]

    def __str__(self):
        return self.title

    def get_absolute_url(self):
        return reverse("course", args=[self.slug])


class Lecture(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="lectures")
    number = models.PositiveIntegerField(help_text="Session number, e.g. 1 -> /tfml/1")
    title = models.CharField(max_length=200)
    description = models.CharField(max_length=300, blank=True)
    content = models.TextField(blank=True, help_text="Markdown + LaTeX ($x$, $$x$$, align...)")
    content_html = models.TextField(blank=True, editable=False)
    toc = models.JSONField(default=list, editable=False)
    is_published = models.BooleanField(default=False, help_text="Drafts are visible to staff only")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["course", "number"]
        constraints = [models.UniqueConstraint(fields=["course", "number"], name="unique_session_per_course")]

    def __str__(self):
        return f"{self.course.slug} / {self.number} - {self.title}"

    def get_absolute_url(self):
        return reverse("session", args=[self.course.slug, self.number])

    def save(self, *args, **kwargs):
        self.content_html, self.toc = render_with_toc(self.content)  # render once on save
        super().save(*args, **kwargs)
