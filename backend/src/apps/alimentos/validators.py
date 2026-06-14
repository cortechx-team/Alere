from django.core.exceptions import ValidationError
from apps.alimentos.models import Alimento, Categoria

class CategoriaValidator:

    #garantir que a categoria exista antes de criar ou atualizar um alimento
    @staticmethod
    def validar_existencia(categoria_id):
        from apps.alimentos.models import Categoria
        if not Categoria.objects.filter(id=categoria_id).exists():
            raise ValidationError("Categoria não encontrada.")


    #garantir que alimentos de uma categoria sejam armazenados apenas nos compartimentos recomendados
    @staticmethod
    def validar_compartimento(categoria, compartimento):
        mapa = {
            "geladeira": categoria.dias_geladeira,
            "freezer": categoria.dias_congelador,
            "despensa": categoria.dias_despensa,
        }

        dias = mapa.get(compartimento)

        if dias is None or dias == -1:
            raise ValidationError("Compartimento não recomendado para essa categoria.")


class AlimentoValidator:

    #garantir que o nome do alimento seja válido (não vazio)
    @staticmethod
    def validar_nome(nome):
        if not nome or len(nome.strip()) == 0:
            raise ValidationError("Nome do alimento não pode ser vazio.")
    
    @staticmethod
    def validar_existencia(alimento_id):
        if not Alimento.objects.filter(id=alimento_id).exists():
            raise ValidationError("Alimento não encontrado.")

    @staticmethod
    def validar_categoria(categoria_id):
        CategoriaValidator.validar_existencia(categoria_id)

    # definir valitor baseado em score do OCR para o processo de leitura de nota fiscal. 