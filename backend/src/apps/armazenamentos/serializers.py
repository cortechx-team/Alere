from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.alimentos.models import Alimento
from apps.usuarios.models import Casa, User

from .models import Armazenamento, HistoricoRemocao
from .validators import ArmazenamentoValidator


class ArmazenamentoSerializer(serializers.ModelSerializer):
    alimento = serializers.PrimaryKeyRelatedField(queryset=Alimento.objects.all())
    casa = serializers.PrimaryKeyRelatedField(queryset=Casa.objects.all())

    class Meta:
        # formato do JSON de entrada/saída para os endpoints relacionados a Armazenamento
        model = Armazenamento
        fields = [
            'id',
            'alimento',
            'casa',
            'quantidade_inicial',
            'quantidade_restante',
            'unidade',
            'data_validade',
            'data_cadastro',
            'compartimento',
        ]

        # quantidade_restante e data_cadastro são gerados automaticamente, não devem ser enviados pelo cliente.
        read_only_fields = ['id', 'quantidade_restante', 'data_cadastro']

    def validate_quantidade_inicial(self, value):
        try:
            if value <= 0:
                raise serializers.ValidationError('Quantidade inicial deve ser maior que zero.')
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages)
        return value

    def validate(self, attrs):
        instance = self.instance
        
        quantidade_inicial = attrs.get('quantidade_inicial', getattr(instance, 'quantidade_inicial', None))
        data_validade = attrs.get('data_validade', getattr(instance, 'data_validade', None))
        compartimento = attrs.get('compartimento', getattr(instance, 'compartimento', None))

        if quantidade_inicial is not None and compartimento is not None:
            try:
                ArmazenamentoValidator.validar_criacao(
                    quantidade_inicial=quantidade_inicial,
                    data_validade=data_validade,
                    compartimento=compartimento,
                )
            except DjangoValidationError as exc:
                errors = {}
                for msg in exc.messages:
                    # Converte para minúsculo para comparar com segurança
                    msg_lower = msg.lower()
                    
                    if "quantidade inicial" in msg_lower:
                        errors['quantidade_inicial'] = msg
                    elif "data de validade" in msg_lower: 
                        errors['data_validade'] = msg
                    else:
                        errors['non_field_errors'] = msg
                
                raise serializers.ValidationError(errors if errors else exc.messages)

        return attrs

    def create(self, validated_data):

        # calcula validade automaticamente se não for fornecida, usando o validador ArmazenamentoValidator.calcular_validade para a categoria do alimento e compartimento
        if not validated_data.get('data_validade'):
            alimento = validated_data.get('alimento')
            compartimento = validated_data.get('compartimento')
            
            if alimento and alimento.categoria and compartimento:
                try:
                    calculada = ArmazenamentoValidator.calcular_validade(
                        categoria=alimento.categoria,
                        compartimento=compartimento
                    )
                    validated_data['data_validade'] = calculada
                except DjangoValidationError as exc:
                    raise serializers.ValidationError({'compartimento': exc.messages})

        validated_data['quantidade_restante'] = validated_data['quantidade_inicial']
        return super().create(validated_data)


class HistoricoRemocaoSerializer(serializers.ModelSerializer):
    alimento = serializers.PrimaryKeyRelatedField(queryset=Alimento.objects.all())
    casa = serializers.PrimaryKeyRelatedField(queryset=Casa.objects.all())
    usuario = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), required=False, allow_null=True)
    
    class Meta:
        model = HistoricoRemocao
        fields = [
            'id',
            'casa',
            'alimento',
            'usuario',
            'quantidade_removida',
            'tipo_remocao',
            'data_remocao',
        ]
        # data_remocao é gerada automaticamente, não deve ser enviada pelo cliente.
        read_only_fields = ['id', 'data_remocao']

    def validate_quantidade_removida(self, value):
        if value <= 0:
            raise serializers.ValidationError('Quantidade removida deve ser maior que zero.')
        return value

    def validate(self, attrs):
        request = self.context.get('request')
        return attrs

    def create(self, validated_data):
        if validated_data.get('usuario') is None:
            request = self.context.get('request')
            user = getattr(request, 'user', None) if request is not None else None
            if user is not None and user.is_authenticated:
                validated_data['usuario'] = user

        return super().create(validated_data)