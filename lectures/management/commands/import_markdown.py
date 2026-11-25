import json
import re
from pathlib import Path

from django.core.management.base import BaseCommand

from lectures.models import Course, Lecture


class Command(BaseCommand):
    help = "Import <dir>/<course>/<n>.md (+ optional course.json) into the database"

    def add_arguments(self, parser):
        parser.add_argument("directory")
        parser.add_argument("--publish", action="store_true", help="mark imported lectures as published")

    def handle(self, *args, **opts):
        root = Path(opts["directory"])
        for cdir in sorted(p for p in root.iterdir() if p.is_dir()):
            meta = {}
            if (cdir / "course.json").exists():
                meta = json.loads((cdir / "course.json").read_text("utf-8"))
            course, _ = Course.objects.update_or_create(
                slug=cdir.name,
                defaults={"title": meta.get("title", cdir.name.upper()), "description": meta.get("description", "")},
            )
            for f in sorted(cdir.glob("*.md"), key=lambda p: int(p.stem) if p.stem.isdigit() else 0):
                if not f.stem.isdigit():
                    continue
                text = f.read_text("utf-8")
                m = re.match(r"title:\s*(.+)\n\s*\n", text)  # optional "title: ..." header
                title, body = (m.group(1).strip(), text[m.end():]) if m else (f"Lecture {f.stem}", text)
                Lecture.objects.update_or_create(
                    course=course, number=int(f.stem),
                    defaults={"title": title, "content": body, "is_published": opts["publish"]},
                )
                self.stdout.write(f"  {course.slug}/{f.stem}  {title}")
        self.stdout.write(self.style.SUCCESS("Done"))
