import uuid
from django.contrib.auth.models import AbstractUser
from django.db import models

from .managers import UserManager


class Casa(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nome = models.CharField(max_length=255)

    @property
    def total_usuarios(self):
        return self.usuarios.count()

    def __str__(self):
        return self.nome


class User(AbstractUser):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    username = None
    nome_completo = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    casa = models.ForeignKey(
        Casa,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='usuarios',
    )
    is_admin = models.BooleanField(default=False)
    dia_compras = models.PositiveSmallIntegerField(
        null=True,
        blank=True,
        choices=[
            (0, 'Segunda-feira'),
            (1, 'Terça-feira'),
            (2, 'Quarta-feira'),
            (3, 'Quinta-feira'),
            (4, 'Sexta-feira'),
            (5, 'Sábado'),
            (6, 'Domingo'),
        ],
    )

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['nome_completo']

    objects = UserManager()

    class Meta:
        db_table = 'usuarios'

    def __str__(self):
        return self.nome_completo