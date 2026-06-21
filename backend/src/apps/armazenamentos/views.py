import cv2

from django.shortcuts import get_object_or_404

from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Armazenamento, HistoricoRemocao
from .serializers import ArmazenamentoSerializer, HistoricoRemocaoSerializer
from .validators import ArmazenamentoValidator, ImagemNotaValidator
from .services.image_processing import ImageProcessingService 
from .services.ocr import NotaFiscalOCRService 


class CasaAutenticadaMixin:
    permission_classes = [IsAuthenticated]

    def get_casa(self, request):
        casa = getattr(request.user, 'casa', None)
        if casa is None:
            raise ValidationError({'casa': 'Usuário autenticado não possui casa vinculada.'})
        return casa

    def get_armazenamento(self, request, pk):
        casa = self.get_casa(request)
        return get_object_or_404(Armazenamento.objects.por_casa(casa.id), pk=pk)

#  rotas get/post para listar e criar itens no armazenamento de uma casa.
class ArmazenamentoListCreateView(CasaAutenticadaMixin, APIView):
    def get(self, request):
        casa = self.get_casa(request)
        queryset = Armazenamento.objects.por_casa(casa.id).ordenados_por_validade() 

        compartimento = request.query_params.get('compartimento')
        if compartimento:
            queryset = queryset.por_compartimento(compartimento)

        serializer = ArmazenamentoSerializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        casa = self.get_casa(request)
        payload = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        payload['casa'] = str(casa.id)

        serializer = ArmazenamentoSerializer(data=payload, context={'request': request})
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()

        return Response(ArmazenamentoSerializer(instance).data, status=status.HTTP_201_CREATED)

# rotas patch/delete para atualizar ou remover um item específico do armazenamento de uma casa.
class ArmazenamentoDetailView(CasaAutenticadaMixin, APIView):
    def patch(self, request, pk):
        armazenamento = self.get_armazenamento(request, pk)
        serializer = ArmazenamentoSerializer(
            armazenamento,
            data=request.data,
            partial=True,
            context={'request': request},
        )
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()

        return Response(ArmazenamentoSerializer(instance).data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        armazenamento = self.get_armazenamento(request, pk)
        armazenamento.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# rota post para mover um item para outro compartimento e para remover uma quantidade de um item, registrando a remoção no histórico.
class ArmazenamentoMoverView(CasaAutenticadaMixin, APIView):
    def post(self, request, pk):
        armazenamento = self.get_armazenamento(request, pk)
        novo_compartimento = request.data.get('compartimento')
        nova_data_validade = request.data.get('data_validade')  # 1. Captura a data enviada

        if not novo_compartimento:
            raise ValidationError({'compartimento': 'Este campo é obrigatório.'})

        novo_compartimento = str(novo_compartimento).strip().lower()
        ArmazenamentoValidator.validar_movimentacao(armazenamento, novo_compartimento)

        armazenamento.compartimento = novo_compartimento
        
        # Se a data de validade for enviada, valida e usa ela; caso contrário, recalcula com base no novo compartimento
        if nova_data_validade:
            armazenamento.data_validade = nova_data_validade
        else:
            armazenamento.data_validade = ArmazenamentoValidator.calcular_validade(
                categoria=armazenamento.alimento.categoria,
                compartimento=novo_compartimento,
            )
            
        armazenamento.save(update_fields=['compartimento', 'data_validade'])

        return Response(ArmazenamentoSerializer(armazenamento).data, status=status.HTTP_200_OK)


# rota post para remover uma quantidade de um item, registrando a remoção no histórico.
class ArmazenamentoRemoverView(CasaAutenticadaMixin, APIView):
    def post(self, request, pk):
        armazenamento = self.get_armazenamento(request, pk)
        payload = request.data.copy() if hasattr(request.data, 'copy') else dict(request.data)
        payload['casa'] = str(armazenamento.casa_id)
        payload['alimento'] = str(armazenamento.alimento_id)

        serializer = HistoricoRemocaoSerializer(data=payload, context={'request': request})
        serializer.is_valid(raise_exception=True)

        quantidade_removida = serializer.validated_data['quantidade_removida']
        ArmazenamentoValidator.validar_remocao(armazenamento, quantidade_removida)

        historico = serializer.save(casa=armazenamento.casa, alimento=armazenamento.alimento)

        nova_quantidade = armazenamento.quantidade_restante - quantidade_removida
        if nova_quantidade <= 0:
            armazenamento.delete()
        else:
            armazenamento.quantidade_restante = nova_quantidade
            armazenamento.save(update_fields=['quantidade_restante'])

        return Response(HistoricoRemocaoSerializer(historico).data, status=status.HTTP_201_CREATED)
    
# remover item COMPLETAMENTE do Armazenamento, seja por consumo ou descarte, registrando o tipo de remoção no histórico.
class ArmazenamentoRemoverCompletoView(CasaAutenticadaMixin, APIView):
    """Remove um item do armazenamento por completo, registrando no histórico."""
    
    def post(self, request, pk):
        armazenamento = self.get_armazenamento(request, pk)
        quantidade_total = armazenamento.quantidade_restante
        
        tipo_remocao = request.data.get('tipo_remocao')
        if not tipo_remocao:
            return Response(
                {'erro': 'Campo tipo_remocao é obrigatório. Use "usado" ou "descartado"'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        payload = {
            'casa': armazenamento.casa_id,
            'alimento': armazenamento.alimento_id,
            'quantidade': quantidade_total,
            'tipo_remocao': tipo_remocao
        }
        
        serializer = HistoricoRemocaoSerializer(data=payload, context={'request': request})
        serializer.is_valid(raise_exception=True)
        
        ArmazenamentoValidator.validar_remocao(armazenamento, quantidade_total)
        
        historico = serializer.save(
            casa=armazenamento.casa, 
            alimento=armazenamento.alimento,
            usuario=request.user
        )
        
        armazenamento.delete()
        
        return Response(
            HistoricoRemocaoSerializer(historico).data,
            status=status.HTTP_201_CREATED
        )
    
# rota get para listar o histórico de remoção de itens do armazenamento de uma casa.
class HistoricoRemocaoListView(CasaAutenticadaMixin, APIView):
    def get(self, request):
        casa = self.get_casa(request)
        queryset = HistoricoRemocao.objects.por_casa(casa.id).order_by('-data_remocao', '-id')
        serializer = HistoricoRemocaoSerializer(queryset, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
# rota post para processar uma imagem de nota fiscal, extrair os dados usando OCR e sugerir correspondências com itens do armazenamento.
class ArmazenamentoProcessarOCRView(CasaAutenticadaMixin, APIView):
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        self.get_casa(request)
        arquivo_imagem = request.data.get('file')
        
        ocr_service = NotaFiscalOCRService()
        sugestoes = ocr_service.executar_pipeline_completo(arquivo_imagem)

        return Response({
            "success": True,
            "matches": sugestoes
        }, status=status.HTTP_200_OK)