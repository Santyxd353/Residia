from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/', include('users.urls')),
    path('api/', include('units.urls')),
    path('api/', include('residents.urls')),
    path('api/', include('announcements.urls')),
    path('api/', include('finance.urls')),     # si existen
    path('api/', include('bookings.urls')),    # si existen
    path('api/', include('incidents.urls')),   # si existen
]
