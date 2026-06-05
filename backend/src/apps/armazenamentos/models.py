from django.db import models
import uuid
from enum import Enum
from apps.armazenamentos.managers import ArmazenamentoManager, HistoricoRemocaoManager

class Armazenamento(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    alimento = models.ForeignKey('alimentos.Alimento', on_delete=models.PROTECT) # registrar qual alimento está sendo armazenado
    quantidade_inicial = models.DecimalField(max_digits=8, decimal_places=2)
    quantidade_restante = models.DecimalField(max_digits=8, decimal_places=2)
    unidade = models.CharField(max_length=20) # ex: kg, litros, unidades
    data_validade = models.DateField()
    data_cadastro = models.DateField(auto_now_add=True)
    compartimento = models.CharField(choices=[('geladeira', 'Geladeira'), ('freezer', 'Freezer'), ('despensa', 'Despensa')], max_length=20)
    casa = models.ForeignKey('usuarios.Casa', on_delete=models.CASCADE) # registrar a qual casa o armazenamento pertence

    def __str__(self):
        return f"{self.alimento.nome} - {self.quantidade_restante} {self.unidade} restante(s) em {self.compartimento}"
    
    objects = ArmazenamentoManager


class TipoRemocao(str, Enum):
    USADO = "usado"
    DESCARTADO = "descartado"


class HistoricoRemocao(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    casa = models.ForeignKey('usuarios.Casa', on_delete=models.CASCADE) # registrar a qual casa o histórico de remoção pertence
    alimento = models.ForeignKey('alimentos.Alimento', on_delete=models.SET_NULL, null=True) # registrar qual alimento foi removido
    usuario = models.ForeignKey('usuarios.User', on_delete=models.SET_NULL, null=True) # registrar qual usuário fez a remoção
    quantidade_removida = models.DecimalField(max_digits=8, decimal_places=2)
    tipo_remocao = models.CharField(choices=[(TipoRemocao.USADO.value, 'Usado'), (TipoRemocao.DESCARTADO.value, 'Descartado')], max_length=20)
    data_remocao = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"{self.usuario.nome_completo} - {self.quantidade_removida} ({self.tipo_remocao})"
    
    objects = HistoricoRemocaoManager
    


