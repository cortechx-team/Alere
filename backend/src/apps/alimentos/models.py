from django.db import models
import uuid
from .managers import AlimentoManager, CategoriaManager

class Categoria(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nome = models.CharField(max_length=255)
    dias_despensa = models.IntegerField(default=-1)
    dias_geladeira = models.IntegerField(default=-1)
    dias_congelador = models.IntegerField(default=-1)

    def __str__(self):
        return self.nome
    
    objects = CategoriaManager()
    

class Alimento(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    nome = models.CharField(max_length=255)
    descricao = models.TextField(blank=True)
    categoria = models.ForeignKey(Categoria, on_delete=models.PROTECT)

    def __str__(self):
        return self.nome
    
    objects = AlimentoManager()