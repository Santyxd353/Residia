from django.urls import path
from .views import IncidentListCreate

urlpatterns = [
    path('incidents', IncidentListCreate.as_view()),
]
