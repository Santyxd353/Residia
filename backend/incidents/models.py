from django.db import models
from residents.models import Resident

class Incident(models.Model):
    class Status(models.TextChoices):
        OPEN = 'OPEN', 'Abierta'
        IN_PROGRESS = 'IN_PROGRESS', 'En Proceso'
        CLOSED = 'CLOSED', 'Cerrada'

    resident = models.ForeignKey(Resident, on_delete=models.CASCADE, related_name='incidents')
    title = models.CharField(max_length=120)
    description = models.TextField()
    photo_url = models.URLField(blank=True)
    location = models.CharField(max_length=120, blank=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.OPEN)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self): return self.title
