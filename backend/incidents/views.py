from rest_framework import generics, permissions
from .models import Incident
from .serializers import IncidentSerializer

class IncidentListCreate(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = IncidentSerializer

    def get_queryset(self):
        u = self.request.user
        qs = Incident.objects.all().order_by('-created_at')
        if not (u.is_superuser or getattr(u,'role','')=='ADMIN'):
            qs = qs.filter(resident__user=u)
        return qs
