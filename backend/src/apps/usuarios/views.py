from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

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