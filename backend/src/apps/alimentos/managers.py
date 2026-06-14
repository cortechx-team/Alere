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
    
    