from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import RegistroSerializer, LoginSerializer
from .validators import validar_email_unico, validar_credenciais
from .models import Casa
from .serializers import RegistroSerializer, LoginSerializer
from .validators import validar_email_unico, validar_credenciais



@api_view(['POST'])
@permission_classes([AllowAny])
def registro(request):
    serializer = RegistroSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    if not validar_email_unico(serializer.validated_data['email']):
        return Response(
            {'erro': 'Este e-mail já está cadastrado.'},
            status=status.HTTP_409_CONFLICT
        )

    user = serializer.save()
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
    nome = request.data.get('nome')
    if not nome:
        return Response({'erro': 'Nome da casa é obrigatório.'}, status=status.HTTP_400_BAD_REQUEST)
    
    casa = Casa.objects.create(nome=nome)
    request.user.casa = casa
    request.user.save(update_fields=['casa'])
    
    return Response({'id': str(casa.id), 'nome': casa.nome}, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def entrar_casa(request):
    casa_id = request.data.get('casa_id')
    if not casa_id:
        return Response({'erro': 'casa_id é obrigatório.'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        casa = Casa.objects.get(id=casa_id)
    except Casa.DoesNotExist:
        return Response({'erro': 'Casa não encontrada.'}, status=status.HTTP_404_NOT_FOUND)
    
    request.user.casa = casa
    request.user.save(update_fields=['casa'])
    
    return Response({'id': str(casa.id), 'nome': casa.nome}, status=status.HTTP_200_OK)