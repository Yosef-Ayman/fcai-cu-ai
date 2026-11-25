from django.core.management.base import BaseCommand

from lectures.models import Lecture


class Command(BaseCommand):
    help = "Re-render every lecture (run after changing markdown extensions in lectures/rendering.py)"

    def handle(self, *args, **opts):
        n = 0
        for lec in Lecture.objects.all():
            lec.save()
            n += 1
        self.stdout.write(self.style.SUCCESS(f"Re-rendered {n} lectures"))
