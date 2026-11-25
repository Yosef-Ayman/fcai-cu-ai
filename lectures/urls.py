from django.urls import path
from . import views

urlpatterns = [
    path("", views.home, name="home"),

    # /tfml/lecture/1  ->  301  ->  /tfml/1
    path("<slug:course>/lecture/<int:n>", views.lecture_redirect, name="lecture_redirect"),
    path("<slug:course>/lecture/<int:n>/", views.lecture_redirect),

    path("<slug:course>/<int:n>.md", views.session_markdown, name="session_markdown"),

    path("<slug:course>/<int:n>", views.session, name="session"),
    path("<slug:course>/<int:n>/", views.session),

    path("<slug:course>", views.course_index, name="course"),
    path("<slug:course>/", views.course_index),
]
