from rest_framework import serializers
from django.db import transaction

from users.models import User
from residents.models import Resident
from units.models import Unit
from vehicles.models import Vehicle

# Si ya tienes estos serializers en sus apps, usamos esos:
# - UserLiteSerializer (ya existía en tu proyecto)
# - UnitRefSerializer (lo añadimos antes con fields: id, house_number)
from users.serializers import UserLiteSerializer  # <-- EXISTE en tu proyecto
from units.serializers import UnitRefSerializer   # <-- Creamos antes (id, house_number)


# ========== SERIALIZER PARA LISTAR/VER RESIDENTES ==========
class ResidentSerializer(serializers.ModelSerializer):
    user_detail = UserLiteSerializer(source='user', read_only=True)
    unit_detail = UnitRefSerializer(source='unit', read_only=True)

    class Meta:
        model = Resident
        fields = (
            'id', 'resident_type', 'start_date', 'end_date',
            'user', 'unit',
            'user_detail', 'unit_detail',
        )
        read_only_fields = ('id', 'user_detail', 'unit_detail')


# ========== SUB-SERIALIZER PARA CREAR USUARIO AL REGISTRAR RESIDENTE ==========
class UserInlineWriteSerializer(serializers.ModelSerializer):
    # password opcional; si no llega, usamos national_id o un fallback
    password = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = (
            'email', 'first_name', 'last_name',
            'national_id', 'phone', 'photo_url', 'password'
        )


# ========== REGISTRO COMPLETO DE RESIDENTE ==========
class ResidentRegisterSerializer(serializers.Serializer):
    resident_type = serializers.ChoiceField(choices=[('OWNER', 'OWNER'), ('TENANT', 'TENANT')])
    house_number = serializers.CharField()  # simplificado: solo número de casa
    user = UserInlineWriteSerializer()
    vehicles = serializers.ListField(child=serializers.DictField(), required=False)

    def to_representation(self, instance):
        # Respuesta mínima útil al registrar
        return {
            'id': instance.id,
            'resident_type': instance.resident_type,
            'unit': instance.unit.house_number,
            'user': {
                'id': instance.user.id,
                'email': instance.user.email,
                'first_name': instance.user.first_name,
                'last_name': instance.user.last_name,
                'national_id': instance.user.national_id,
                'phone': instance.user.phone,
                'photo_url': instance.user.photo_url,
                'role': instance.user.role,
                'is_active': instance.user.is_active,
            }
        }

    @transaction.atomic
    def create(self, validated_data):
        user_data = validated_data.pop('user')
        vehicles_data = validated_data.pop('vehicles', [])
        house_number = validated_data.pop('house_number')

        # 1) Unidad (nro de casa)
        unit, _ = Unit.objects.get_or_create(house_number=house_number)

        # 2) Usuario
        email = user_data['email'].strip().lower()
        defaults = {
            'first_name':  user_data.get('first_name', ''),
            'last_name':   user_data.get('last_name', ''),
            'national_id': user_data.get('national_id', ''),
            'phone':       user_data.get('phone', ''),
            'photo_url':   user_data.get('photo_url', ''),
            'role':        'RESIDENT',
            'is_active':   True,
        }
        user, created = User.objects.get_or_create(email=email, defaults=defaults)
        if not created:
            # actualiza datos básicos
            for k, v in defaults.items():
                setattr(user, k, v)

        # 3) Contraseña: prioridad -> user.password -> national_id -> fallback
        raw_password = user_data.get('password') or user_data.get('national_id') or 'Residia2025!'
        user.set_password(raw_password)
        user.save()

        # 4) Residente
        resident = Resident.objects.create(user=user, unit=unit, **validated_data)

        # 5) Vehículos (opcionales)
        for v in vehicles_data:
            plate = (v.get('plate') or '').upper()
            if not plate:
                continue
            Vehicle.objects.get_or_create(
                unit=unit,
                plate=plate,
                defaults={
                    'make': v.get('make', ''),
                    'model': v.get('model', ''),
                    'color': v.get('color', ''),
                }
            )

        return resident
