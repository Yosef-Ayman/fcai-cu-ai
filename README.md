# Lecture CMS: Django + Martor + MathJax + Tailwind + Font Awesome

    pip install -r requirements.txt
    python manage.py migrate
    python manage.py createsuperuser
    python manage.py import_markdown sample_content --publish   # optional demo data
    python manage.py runserver

- Write/manage:  http://127.0.0.1:8000/admin/   (Lectures -> Add)
- Read:          /<course>/<n>      e.g. /tfml/1      (/<course>/lecture/<n> redirects here)

## Writing
- Editor = Martor. Live preview updates ~0.4s after you stop typing (click the expand icon in the toolbar for editor | preview side by side).
- Math: $inline$, $$display$$, \(..\), \[..\], \begin{align}..\end{align}
- `##` and `###` headings feed the "On this page" sidebar.
- Lectures are drafts until "Is published" is ticked. Staff still see drafts on the site.
- Quick add with the next number: /admin/lectures/lecture/add/?course=<course id>  (also the "New lecture" button on a course page).

## Commands
    python manage.py import_markdown <dir> [--publish]   # <dir>/<course>/<n>.md, first line optional "title: ..."
    python manage.py rerender                            # after editing lectures/rendering.py

## Production notes
- Set SECRET_KEY, DEBUG=0, ALLOWED_HOSTS, CSRF_TRUSTED_ORIGINS, DATABASE_URL (Postgres).
- Run `python manage.py collectstatic` (WhiteNoise serves static files).
- Uploaded images go to MEDIA_ROOT. On serverless hosts (e.g. Vercel) the disk is not persistent: use S3/Cloudinary (django-storages) and a hosted Postgres; SQLite will not persist there either.
- Lecture HTML is not sanitized (only staff can write it). Don't give lecture-edit permission to untrusted users.
