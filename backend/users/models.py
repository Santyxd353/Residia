from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'Admin'
        SECURITY = 'SECURITY', 'Security'
        MAINTENANCE = 'MAINTENANCE', 'Maintenance'
        RESIDENT = 'RESIDENT', 'Resident'

    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        INACTIVE = 'INACTIVE', 'Inactive'
        SUSPENDED = 'SUSPENDED', 'Suspended'

    # --- login por email ---
    email = models.EmailField(unique=True)

    # Campos adicionales
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.RESIDENT)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE)

    national_id = models.CharField(max_length=20, unique=True, null=True, blank=True)  # CI
    phone = models.CharField(max_length=32, null=True, blank=True)
    photo_url = models.TextField(null=True, blank=True)

    # Usamos email para autenticación
    USERNAME_FIELD = 'email'
    # No forzamos pedir username; lo auto-generamos al crear/guardar si falta
    REQUIRED_FIELDS = []  # <- importante

    def save(self, *args, **kwargs):
        # Asegura que 'username' nunca quede vacío (AbstractUser lo tiene único)
        if not self.username:
            base = (self.email or '').split('@')[0] or 'user'
            candidate = base
            i = 1
            from django.contrib.auth import get_user_model
            UserModel = get_user_model()
            # evita colisiones con el unique de username
            while UserModel.objects.filter(username=candidate).exclude(pk=self.pk).exists():
                i += 1
                candidate = f"{base}{i}"
            self.username = candidate
        super().save(*args, **kwargs)
