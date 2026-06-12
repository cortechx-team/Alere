from django.db import models


class AlimentoManager(models.Manager):

    def por_categoria(self, categoria):
        return self.filter(categoria=categoria)

    def buscar_por_nome(self, nome):
        return self.filter(nome__icontains=nome)


class CategoriaManager(models.Manager):

    def buscar_categoria(self, nome_alimento):
        from apps.alimentos.models import Alimento

        alimento = Alimento.objects.filter(nome__icontains=nome_alimento).first()
        if alimento:
            return alimento.categoria
        return None

    def validade_por_compartimento(self, categoria_id, compartimento):
        campos_validos = ['geladeira', 'congelador', 'despensa']
        if compartimento not in campos_validos:
            raise ValueError(f'Compartimento inválido: {compartimento}')

        categoria = self.get(id=categoria_id)
        return getattr(categoria, f'dias_{compartimento}')