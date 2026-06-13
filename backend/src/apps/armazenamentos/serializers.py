from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from django.utils import timezone

from apps.alimentos.models import Alimento
from apps.usuarios.models import Casa, User

from .models import Armazenamento, HistoricoRemocao
from .validators import ArmazenamentoValidator


class ArmazenamentoSerializer(serializers.ModelSerializer):
    alimento = serializers.PrimaryKeyRelatedField(queryset=Alimento.objects.all())
    casa = serializers.PrimaryKeyRelatedField(queryset=Casa.objects.all())
    
    # Retorna nome do alimento e categoria junto na resposta (Apenas leitura)
    alimento_nome = serializers.CharField(source='alimento.nome', read_only=True)
    categoria_nome = serializers.CharField(source='alimento.categoria.nome', read_only=True)

    class Meta:
        model = Armazenamento
        fields = [
            'id',
            'alimento',
            'alimento_nome',
            'categoria_nome',
            'casa',
            'quantidade_inicial',   # Incluído na resposta
            'quantidade_restante',  # Incluído na resposta
            'unidade',
            'data_validade',
            'data_cadastro',
            'compartimento',
        ]
        read_only_fields = ['id', 'quantidade_restante', 'data_cadastro']

    def validate(self, attrs):
        instance = self.instance
        
        quantidade_inicial = attrs.get('quantidade_inicial', getattr(instance, 'quantidade_inicial', None))
        data_validade = attrs.get('data_validade', getattr(instance, 'data_validade', None))
        compartimento = attrs.get('compartimento', getattr(instance, 'compartimento', None))

        from datetime import date
        if data_validade:
            # Permite validar string ISO diretamente, mas converte para date para garantir a validação de passado
            if isinstance(data_validade, str):
                data_validade = date.fromisoformat(data_validade)
            
            if data_validade < date.today():
                raise serializers.ValidationError({'data_validade': 'Data de validade não pode ser no passado.'})
        if quantidade_inicial is not None and compartimento is not None:
            try:
                # Convertemos para float caso venha como string do payload
                ArmazenamentoValidator.validar_criacao(
                    quantidade_inicial=float(quantidade_inicial),
                    data_validade=data_validade,
                    compartimento=compartimento,
                )
            except DjangoValidationError as exc:
                errors = {}
                for msg in exc.messages:
                    msg_lower = msg.lower()
                    if "quantidade" in msg_lower:
                        errors['quantidade_inicial'] = msg
                    elif "validade" in msg_lower or "passado" in msg_lower:
                        errors['data_validade'] = msg
                    else:
                        errors['non_field_errors'] = msg
                
                raise serializers.ValidationError(errors if errors else exc.messages)

        return attrs

    def create(self, validated_data):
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
    # Serializa usando os novos nomes exigidos pela API externa
    quantidade = serializers.DecimalField(source='quantidade_removida', max_digits=10, decimal_places=2)
    removido_quando = serializers.DateTimeField(source='data_remocao', read_only=True)
    
    # Mantidos internamente para o método create encontrar o contexto, se enviado
    alimento = serializers.PrimaryKeyRelatedField(queryset=Alimento.objects.all(), write_only=True, required=False)
    casa = serializers.PrimaryKeyRelatedField(queryset=Casa.objects.all(), write_only=True, required=False)
    usuario = serializers.PrimaryKeyRelatedField(queryset=User.objects.all(), write_only=True, required=False, allow_null=True)

    class Meta:
        model = HistoricoRemocao
        fields = [
            'id',
            'tipo_remocao',
            'quantidade',
            'removido_quando',
            'alimento',  
            'casa',
            'usuario',
        ]

    def validate_quantidade(self, value):
        if value <= 0:
            raise serializers.ValidationError('Quantidade removida deve ser maior que zero.')
        return value

    def create(self, validated_data):
        if validated_data.get('usuario') is None:
            request = self.context.get('request')
            user = getattr(request, 'user', None) if request is not None else None
            if user is not None and user.is_authenticated:
                validated_data['usuario'] = user

        return super().create(validated_data)