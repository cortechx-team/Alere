from django.db import models
from django.utils import timezone
from apps.usuarios.managers import CasaBaseQuerySet


class ArmazenamentoQuerySet(CasaBaseQuerySet):
    # Ao herdar de CasaBaseQuerySet, o ArmazenamentoQuerySet já possui o método por_casa, que permite filtrar os itens de acordo com a casa relacionada.


    # Retorna os itens de um compartimento, filtranndo por nome.
    def por_compartimento(self, compartimento_nome):
        return self.filter(compartimento__iexact=compartimento_nome.strip())


    # Retorna os itens que estão vencendo em breve, considerando a data de validade. O limite de dias pode ser configurado, e por padrão é de 7 dias.
    def vencendo_em_breve(self, dias=7):
        hoje = timezone.now().date()
        data_limite = hoje + timezone.timedelta(days=dias)
        return self.filter(data_validade__gte=hoje, data_validade__lte=data_limite)
    

    # Retorna Itens já vencidos.
    def vencidos(self):
        hoje = timezone.now().date()
        return self.filter(data_validade__lt=hoje)
    

    # Retorna em ordem de validade, do mais próximo ao mais distante. 
    def ordenados_por_validade(self):
        return self.order_by('data_validade')
    

class HistoricoRemocaoQuerySet(CasaBaseQuerySet):\
    # Ao herdar de CasaBaseQuerySet, o HistoricoRemocaoQuerySet já possui o método por_casa, que permite filtrar os itens de acordo com a casa relacionada.
    
    def usados(self):
        return self.filter(tipo_remocao="usado")


    def descartados(self):
        return self.filter(tipo_remocao="descartado")


    # Retorna os registros de remoção dentro de um período específico, filtrando pela data de remoção.
    def no_periodo(self, data_inicio, data_fim):
        return self.filter(data_remocao__range=(data_inicio, data_fim))
    
# O metodo as_manager() é utilizado para associar o ArmazenamentoManager e HistoricoRemocaoManager às suas respectivas classes de modelo, permitindo que os métodos personalizados definidos nos QuerySets sejam acessíveis através do manager padrão do Django.
ArmazenamentoManager = ArmazenamentoQuerySet.as_manager() 
HistoricoRemocaoManager = HistoricoRemocaoQuerySet.as_manager()
