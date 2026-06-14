from django.apps import apps
from django.db import models


class AlimentoManager(models.Manager):

    def por_categoria(self, categoria):
        return self.filter(categoria=categoria)

    def buscar_por_nome(self, nome):
        return self.filter(nome__icontains=nome)

    def todos_os_nomes(self):
        return self.values_list("nome", flat=True)

    def categoria_do_alimento(self, nome):
        try:
            alimento = self.get(nome=nome)
            return alimento.categoria
        except self.model.DoesNotExist:
            return None


class CategoriaManager(models.Manager):
    def por_nome(self, nome):
        return self.filter(nome__icontains=nome)

    def todos_os_nomes(self):
        return self.values_list("nome", flat=True)

    def buscar_categoria(self, nome_alimento):
        alimento_model = apps.get_model("alimentos", "Alimento")
        alimento = alimento_model.objects.filter(nome__icontains=nome_alimento).first()
        if alimento:
            return alimento.categoria
        return None

    def validade_por_compartimento(self, categoria_id, compartimento):
        campos_validos = ["geladeira", "congelador", "despensa"]
        if compartimento not in campos_validos:
            raise ValueError(f"Compartimento inválido: {compartimento}")

        categoria = self.get(id=categoria_id)
        return getattr(categoria, f"dias_{compartimento}")
