from datetime import date, timedelta  
from django.contrib.auth import get_user_model
from django.utils import timezone  
from django.urls import reverse
from rest_framework import status
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.test import APITestCase
from django.core.files.uploadedfile import SimpleUploadedFile
from apps.alimentos.models import Alimento, Categoria
from apps.armazenamentos.models import Armazenamento, HistoricoRemocao, TipoRemocao
from apps.armazenamentos.serializers import ArmazenamentoSerializer, HistoricoRemocaoSerializer
from apps.usuarios.models import Casa, User
from unittest.mock import patch

User = get_user_model()

class ArmazenamentoValidadeAPITestCase(APITestCase):

    def setUp(self):
        self.casa = Casa.objects.create(nome='Casa Teste')
        
        self.user = User.objects.create_user(password="password123", email="teste@gmail.com")
        self.user.casa = self.casa
        self.user.save()
        self.client.force_authenticate(user=self.user)

        self.categoria = Categoria.objects.create(
            nome='Categoria Teste',
            dias_despensa=5,
            dias_geladeira=3,
            dias_congelador=10,
        )
        
        self.alimento = Alimento.objects.create(
            nome='Arroz',
            categoria=self.categoria,
        )
        
        self.armazenamento = Armazenamento.objects.create(
            casa=self.casa,
            alimento=self.alimento,
            compartimento="despensa",
            quantidade_inicial=10,
            quantidade_restante=5,
            data_validade=date(2026, 6, 20) 
        )

        self.detail_url = reverse('armazenamento-detail', kwargs={'pk': self.armazenamento.pk})
        self.mover_url = reverse('armazenamento-mover', kwargs={'pk': self.armazenamento.pk})

    def test_atualizar_data_validade_diretamente_sucesso(self):
        # Testa que é possível atualizar a data de validade diretamente via PATCH, e que a nova data é salva corretamente
        nova_data = "2026-12-31"
        payload = {"data_validade": nova_data}

        response = self.client.patch(self.detail_url, data=payload)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.armazenamento.refresh_from_db()
        self.assertEqual(self.armazenamento.data_validade.strftime('%Y-%m-%d'), nova_data)

    def test_atualizar_data_validade_formato_invalido(self):
        # Testa que, ao tentar atualizar a validade com um formato de data inválido, o sistema retorna erro de validação
        payload = {"data_validade": "31/12/2026"}

        response = self.client.patch(self.detail_url, data=payload)
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('data_validade', response.data)


    def test_mover_definindo_data_validade_manual(self):
        # garante que, ao mover e passar uma data de validade, o sistema aceita e usa essa data em vez de recalcular
        nova_data_manual = "2026-07-15"
        payload = {
            "compartimento": "congelador",
            "data_validade": nova_data_manual
        }

        response = self.client.post(self.mover_url, data=payload)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.armazenamento.refresh_from_db()
        
        self.assertEqual(self.armazenamento.compartimento, "congelador")
        self.assertEqual(self.armazenamento.data_validade.strftime('%Y-%m-%d'), nova_data_manual)

    def test_mover_sem_definir_data_validade_manual(self):
        # garante que, ao mover sem passar data, o sistema recalcula a validade com base no compartimento e categoria
        payload = {
            "compartimento": "congelador"
        }

        response = self.client.post(self.mover_url, data=payload)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.armazenamento.refresh_from_db()
        
        self.assertEqual(self.armazenamento.compartimento, "congelador")
        self.assertNotEqual(self.armazenamento.data_validade, date(2026, 6, 20))

# testes para a rota de processamento de OCR, garantindo que o upload de imagem e a extração de dados funcionem corretamente, incluindo validação de tamanho e tipo de arquivo.
class ArmazenamentoOCROnlyAPITestCase(APITestCase):

    def setUp(self):
        self.casa = Casa.objects.create(nome='Casa Teste')
        self.user = User.objects.create_user(password="password123", email="ocr_teste@gmail.com")
        self.user.casa = self.casa
        self.user.save()
        self.client.force_authenticate(user=self.user)

        self.categoria = Categoria.objects.create(nome='Categoria Teste')
        self.alimento = Alimento.objects.create(nome='Arroz', categoria=self.categoria)
    
        self.ocr_url = reverse('armazenamento-processar-ocr')

    @patch('apps.armazenamentos.views.NotaFiscalOCRService.sugerir_itens_para_revisao')
    @patch('apps.armazenamentos.views.ImageProcessingService.pipeline_processamento_imagens')
    @patch('apps.armazenamentos.views.NotaFiscalOCRService.extrair_linhas_com_easyocr')
    def test_processar_nota_ocr_sucesso(self, mock_easyocr, mock_opencv, mock_rapidfuzz):
        """Simula o upload de imagem mockando o OpenCV e o EasyOCR."""
        mock_opencv.return_value = b"bytes_processados"
        mock_easyocr.return_value = ["ARLOZ DE TESTE 5KG"]
        mock_rapidfuzz.return_value = [{
            "nome_original_nota": "ARLOZ DE TESTE 5KG",
            "quantidade": 5.0,
            "unidade": "un",
            "score": 85.0,
            "alimento_sugerido": {
                "id": self.alimento.id, 
                "nome": self.alimento.nome
            }
        }]

        imagem_fake = SimpleUploadedFile(
            name='cupom.jpg',
            content=b'fake_binary_data',
            content_type='image/jpeg'
        )

        response = self.client.post(self.ocr_url, data={'file': imagem_fake}, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['matches'][0]['alimento_sugerido']['nome'], 'Arroz')

    def test_processar_nota_ocr_tamanho_excedido(self):
        """Garante que o ImagemNotaValidator barra arquivos maiores que 10MB."""
        imagem_gigante = SimpleUploadedFile(
            name='foto_enorme.png',
            content=b'0' * (11 * 1024 * 1024),
            content_type='image/png'
        )

        # Agora a View responde um HTTP 400 em vez de estourar a exceção na execução do teste
        response = self.client.post(self.ocr_url, data={'file': imagem_gigante}, format='multipart')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('file', response.data)