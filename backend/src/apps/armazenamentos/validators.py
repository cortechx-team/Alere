# apps/armazenamentos/validators.py
from datetime import date, timedelta
from django.core.exceptions import ValidationError

class ArmazenamentoValidator:

    @staticmethod
    def validar_criacao(quantidade_inicial, data_validade, compartimento):
        if float(quantidade_inicial) <= 0:
            raise ValidationError("Quantidade inicial deve ser maior que zero.")
            
        if data_validade:
            if isinstance(data_validade, str):
                data_validade = date.fromisoformat(data_validade)
                
            if data_validade < date.today():
                raise ValidationError("Data de validade não pode ser no passado.")

    @staticmethod
    def validar_movimentacao(armazenamento, novo_compartimento):
        if armazenamento.compartimento == novo_compartimento:
            raise ValidationError("Item já está nesse compartimento.")

    @staticmethod
    def validar_remocao(armazenamento, quantidade):
        if quantidade <= 0:
            raise ValidationError("Quantidade deve ser maior que zero.")
        if quantidade > armazenamento.quantidade_restante:
            raise ValidationError("Quantidade maior que o disponível.")

    @staticmethod
    def calcular_validade(categoria, compartimento, data_referencia=None):
        data = data_referencia or date.today()

        mapa = {
            'geladeira':  categoria.dias_geladeira,
            'congelador': categoria.dias_congelador,
            'despensa':   categoria.dias_despensa,
        }

        dias = mapa.get(compartimento)

        if dias is None or dias == -1:
            raise ValidationError("Compartimento não recomendado para essa categoria.")

        return data + timedelta(days=dias)