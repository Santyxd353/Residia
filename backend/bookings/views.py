from rest_framework import generics, permissions, status
from rest_framework.response import Response
from django.db.models import Q
from .models import CommonArea, Reservation
from .serializers import CommonAreaSerializer, ReservationSerializer

class CommonAreaListCreate(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    queryset = CommonArea.objects.all().order_by('name')
    serializer_class = CommonAreaSerializer

class ReservationListCreate(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ReservationSerializer

    def get_queryset(self):
        # Admin ve todo; residente ve solo las suyas
        u = self.request.user
        qs = Reservation.objects.all().order_by('-date','-start_time')
        if not (u.is_superuser or getattr(u,'role','')=='ADMIN'):
            qs = qs.filter(resident__user=u)
        # filtros opcionales ?area= & ?date=
        area = self.request.query_params.get('area')
        date = self.request.query_params.get('date')
        if area: qs = qs.filter(area_id=area)
        if date: qs = qs.filter(date=date)
        return qs

    def perform_create(self, serializer):
        # validación simple de choque horario
        area = serializer.validated_data['area']
        date = serializer.validated_data['date']
        start = serializer.validated_data['start_time']
        end = serializer.validated_data['end_time']
        clashes = Reservation.objects.filter(
            area=area, date=date
        ).filter(
            Q(start_time__lt=end) & Q(end_time__gt=start)
        )
        if clashes.exists():
            from rest_framework.exceptions import ValidationError
            raise ValidationError('El área ya está reservada en ese horario.')
        serializer.save()
