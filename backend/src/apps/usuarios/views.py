from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import IntegrityError

from .models import Casa
from .serializers import (
    RegistroSerializer, LoginSerializer, CasaSerializer,
    CalendarioSerializer, PerfilSerializer, AdicionarUsuarioSerializer,
    EntrarCasaSerializer,
)
from .validators import (
    validar_credenciais, validar_usuario_sem_casa, validar_usuario_com_casa,
    validar_usuario_existe_por_email, validar_permissao_admin, validar_limite_casa,
)
from .services import gerar_links_google_calendar


@api_view(['POST'])
@permission_classes([AllowAny])
def registro(request):
    serializer = RegistroSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    try:
        user = serializer.save()
    except IntegrityError:
        return Response(
            {'erro': 'Este e-mail já está cadastrado.'},
            status=status.HTTP_409_CONFLICT
        )

    return Response(
        RegistroSerializer(user).data,
        status=status.HTTP_201_CREATED
    )


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    user = validar_credenciais(
        email=serializer.validated_data['email'],
        senha=serializer.validated_data['senha'],
    )

    tokens = RefreshToken.for_user(user)

    return Response({
        'access': str(tokens.access_token),
        'refresh': str(tokens),
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    serializer = PerfilSerializer(request.user)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def criar_casa(request):
    validar_usuario_sem_casa(request.user)

    serializer = CasaSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    casa = serializer.save()

    request.user.casa = casa
    request.user.is_admin = True
    request.user.save()

    return Response(CasaSerializer(casa).data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def calendario(request):
    serializer = CalendarioSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    dia_compras = serializer.validated_data['dia_compras']

    request.user.dia_compras = dia_compras
    request.user.save(update_fields=['dia_compras'])

    links = gerar_links_google_calendar(dia_compras)

    return Response(links, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def adicionar_usuario(request):
    serializer = AdicionarUsuarioSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    validar_usuario_com_casa(request.user)
    validar_permissao_admin(request.user, request.user.casa)

    usuario_alvo = validar_usuario_existe_por_email(
        serializer.validated_data['email']
    )
    validar_usuario_sem_casa(usuario_alvo)
    validar_limite_casa(request.user.casa)

    usuario_alvo.casa = request.user.casa
    usuario_alvo.save(update_fields=['casa'])

    return Response(
        CasaSerializer(request.user.casa).data,
        status=status.HTTP_200_OK,
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def entrar_casa(request):
    serializer = EntrarCasaSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    validar_usuario_sem_casa(request.user)

    try:
        casa = Casa.objects.get(id=serializer.validated_data['casa_id'])
    except Casa.DoesNotExist:
        return Response(
            {'detail': 'Casa não encontrada.'},
            status=status.HTTP_404_NOT_FOUND,
        )

    validar_limite_casa(casa)

    request.user.casa = casa
    request.user.save(update_fields=['casa'])

    return Response(CasaSerializer(casa).data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def sair_casa(request):
    validar_usuario_com_casa(request.user)

    casa = request.user.casa
    era_admin = request.user.is_admin

    request.user.casa = None
    request.user.is_admin = False
    request.user.save(update_fields=['casa', 'is_admin'])

    restantes = casa.usuarios.all()

    if not restantes.exists():
        casa.delete()
    elif era_admin:
        novo_admin = restantes.order_by('date_joined').first()
        novo_admin.is_admin = True
        novo_admin.save(update_fields=['is_admin'])

    return Response(status=status.HTTP_204_NO_CONTENT)