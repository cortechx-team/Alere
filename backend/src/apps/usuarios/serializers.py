from rest_framework import serializers
from .models import User
from .models import Casa

class RegistroSerializer(serializers.ModelSerializer):
    senha = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['id', 'nome_completo', 'email', 'senha']
        read_only_fields = ['id']

    def create(self, validated_data):
        senha = validated_data.pop('senha')
        user = User(**validated_data)
        user.set_password(senha)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    senha = serializers.CharField()

class CasaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Casa
        fields = ['id', 'nome']
        read_only_fields = ['id']

class CalendarioSerializer(serializers.Serializer):
    dia_compras = serializers.IntegerField(min_value=0, max_value=6)

class AdicionarUsuarioSerializer(serializers.Serializer):
    email = serializers.EmailField()

class EntrarCasaSerializer(serializers.Serializer):
    casa_id = serializers.UUIDField()


class PerfilSerializer(serializers.ModelSerializer):
    casa = CasaSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'nome_completo', 'email', 'casa', 'is_admin', 'dia_compras']
        read_only_fields = fields