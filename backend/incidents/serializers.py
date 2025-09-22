from rest_framework import serializers
from .models import Incident

class IncidentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Incident
        fields = ('id','resident','title','description','photo_url','location','status','created_at')
        read_only_fields = ('id','created_at')
