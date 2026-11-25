import environ
import os
from pathlib import Path

import dj_database_url

env = environ.Env()

BASE_DIR = Path(__file__).resolve().parent.parent

# Take environment variables from .env file
environ.Env.read_env(os.path.join(BASE_DIR, '.env'))

SECRET_KEY = env("APP_KEY", str)

DEBUG = env("APP_DEBUG", bool, False) == True

ALLOWED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', '.vercel.app']

CSRF_TRUSTED_ORIGINS = [
    'https://*.vercel.app',
]

APP_ENV = env("APP_ENV", str, "local")

SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "martor",
    "lectures",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
APPEND_SLASH = False  # /tfml/1 and /tfml/1/ are both routed explicitly

TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [BASE_DIR / "templates"],
    "APP_DIRS": True,
    "OPTIONS": {"context_processors": [
        "django.template.context_processors.request",
        "django.contrib.auth.context_processors.auth",
        "django.contrib.messages.context_processors.messages",
    ]},
}]

# SQLite locally; set DATABASE_URL=postgres://... in production
if APP_ENV == "production":
    DATABASES = {
        "default": dj_database_url.config(
            default=os.environ.get("DATABASE_URL"),
            conn_max_age=0,
            conn_health_checks=True,
            ssl_require=not DEBUG,
        )
    }
else:
    DATABASES = {"default": dj_database_url.config(default=f"sqlite:///{BASE_DIR / 'db.sqlite3'}", conn_max_age=600)}

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
]
LANGUAGE_CODE = "en-us"
TIME_ZONE = "Africa/Cairo"
USE_TZ = True
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

STATIC_URL = "/static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedStaticFilesStorage"},
}
MEDIA_URL = "/media/"
MEDIA_ROOT = BASE_DIR / "media"

# ---------------------------------------------------------------- Martor
MARTOR_THEME = "bootstrap"
# One rendering pipeline for BOTH the editor preview and the public pages:
MARTOR_MARKDOWNIFY_FUNCTION = "lectures.rendering.render_markdown"
MARTOR_MARKDOWNIFY_LOGIN_REQUIRED = True     # preview endpoint only for logged-in staff
MARTOR_MARKDOWNIFY_TIMEOUT = 400             # ms after you stop typing
MARTOR_UPLOAD_URL = "/martor-upload/"        # local image upload (see lectures/views.py)
MARTOR_ENABLE_CONFIGS = {
    "emoji": "false",
    "imgur": "true",       # keeps the image-upload button (we point it at our own endpoint)
    "mention": "false",
    "jquery": "true",
    "living": "true",      # live preview next to the editor while typing
    "spellcheck": "false",
    "hljs": "true",
}
MARTOR_TOOLBAR_BUTTONS = [
    "bold", "italic", "horizontal", "heading", "pre-code", "blockquote",
    "unordered-list", "ordered-list", "link", "image-link", "image-upload",
    "toggle-maximize", "help",
]
