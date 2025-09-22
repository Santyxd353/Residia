from rest_framework import serializers
from .models import CommonArea, Reservation

class CommonAreaSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommonArea
        fields = ('id','name','description')

class ReservationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reservation
        fields = ('id','area','resident','date','start_time','end_time','notes','created_at')
