from django.urls import path
from .views import CommonAreaListCreate, ReservationListCreate

urlpatterns = [
    path('bookings/areas', CommonAreaListCreate.as_view()),
    path('bookings/reservations', ReservationListCreate.as_view()),
]
