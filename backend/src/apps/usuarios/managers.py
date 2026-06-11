from django.db import models
from django.contrib.auth.models import BaseUserManager

class CasaBaseQuerySet(models.QuerySet):
    def por_casa(self, casa_id):
        return self.filter(casa_id=casa_id) ## filtra os itens de acordo com a casa relacionada. 
      
class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('O e-mail é obrigatório.')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)
