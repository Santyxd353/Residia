from django.db import models
from residents.models import Resident

class CommonArea(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)

    def __str__(self): return self.name

class Reservation(models.Model):
    area = models.ForeignKey(CommonArea, on_delete=models.CASCADE, related_name='reservations')
    resident = models.ForeignKey(Resident, on_delete=models.CASCADE, related_name='reservations')
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date','-start_time']
        unique_together = ('area','date','start_time','end_time')

    def __str__(self):
        return f'{self.area} {self.date} {self.start_time}-{self.end_time}'
