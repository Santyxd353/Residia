from django.contrib import admin
from .models import CommonArea, Reservation

admin.site.register(CommonArea)
@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = ('id','area','resident','date','start_time','end_time')
    list_filter = ('area','date')
