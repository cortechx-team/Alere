import uuid
from django.db import models

class Casa(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nome = models.CharField(max_length=255)

    #Logica de contagem de usuarios
    @property
    def total_usuarios(self):
        return self.usuarios.count()

    def __str__(self):
        return self.nome