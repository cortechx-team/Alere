from rest_framework.exceptions import AuthenticationFailed
from django.contrib.auth import authenticate

from .models import User


def validar_email_unico(email):
    if User.objects.filter(email=email).exists():
        return False
    return True


def validar_credenciais(email, senha):
    user = authenticate(email=email, password=senha)
    if user is None:
        raise AuthenticationFailed('E-mail ou senha inválidos.')
    return user