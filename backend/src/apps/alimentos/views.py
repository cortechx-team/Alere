from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated
from .models import Alimento, Categoria
from .serializers import AlimentoSerializer, CategoriaSerializer

# como a maioria dos campos de Alimento e Categoria são apenas leitura, podemos usar ReadOnlyModelViewSet para simplificar o código

class CategoriaViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = CategoriaSerializer
    queryset = Categoria.objects.all()

class AlimentoViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = AlimentoSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["nome"]

    def get_queryset(self):
        queryset = Alimento.objects.all()
        categoria = self.request.query_params.get("categoria")
        if categoria:
            queryset = queryset.filter(categoria=categoria)

        # Permite filtrar por nome usando busca parcial (case-insensitive)
        nome = self.request.query_params.get("nome")
        if nome:
            queryset = queryset.filter(nome__icontains=nome)

        return queryset