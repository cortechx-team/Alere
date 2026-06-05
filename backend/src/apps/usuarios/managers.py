from django.db import models

class CasaBaseQuerySet(models.QuerySet):
    def por_casa(self, casa_id):
        return self.filter(casa_id=casa_id) ## filtra os itens de acordo com a casa relacionada. 