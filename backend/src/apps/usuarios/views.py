from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.db import IntegrityError

from .serializers import RegistroSerializer, LoginSerializer, CasaSerializer, CalendarioSerializer
from .validators import validar_credenciais, validar_usuario_sem_casa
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
    return Response({
        'id': str(request.user.id),
        'nome_completo': request.user.nome_completo,
        'email': request.user.email,
    }, status=status.HTTP_200_OK)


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