from rest_framework.exceptions import AuthenticationFailed, ValidationError, PermissionDenied
from django.contrib.auth import authenticate

from .models import User


def validar_credenciais(email, senha):
    user = authenticate(email=email, password=senha)
    if user is None:
        raise AuthenticationFailed('E-mail ou senha inválidos.')
    return user


def validar_limite_casa(casa):
    LIMITE_USUARIOS = 7

    if casa.usuarios.count() >= LIMITE_USUARIOS:
        raise ValidationError(
            f'A casa "{casa.nome}" já atingiu o limite de {LIMITE_USUARIOS} usuários.'
        )


def validar_permissao_admin(user, casa):
    if user.casa != casa or not user.is_admin:
        raise PermissionDenied('Apenas administradores da casa podem realizar esta ação.')


def validar_usuario_pertence_casa(user, casa):
    if user.casa != casa:
        raise ValidationError('O usuário não pertence a esta casa.')


def validar_usuario_sem_casa(user):
    if user.casa is not None:
        raise ValidationError('Você já pertence a uma casa.')
    
def validar_usuario_existe_por_email(email):
    try:
        return User.objects.get(email=email)
    except User.DoesNotExist:
        raise ValidationError('Nenhum usuário encontrado com este e-mail.')


def validar_usuario_com_casa(user):
    if user.casa is None:
        raise ValidationError('Você não pertence a nenhuma casa.')  