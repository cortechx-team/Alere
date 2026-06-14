from rest_framework import serializers

from .models import Categoria, Alimento


class CategoriaSerializer(serializers.ModelSerializer):

    class Meta:
        model = Categoria
        fields = ['id', 'nome', 'dias_geladeira', 'dias_congelador', 'dias_despensa']


class AlimentoSerializer(serializers.ModelSerializer):
    categoria = CategoriaSerializer(read_only=True)

    class Meta:
        model = Alimento
        fields = ['id', 'nome', 'categoria']