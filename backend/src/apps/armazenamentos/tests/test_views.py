from datetime import date, timedelta  # <-- CORRIGIDO: Importado timedelta
from django.contrib.auth import get_user_model
from django.utils import timezone  # <-- CORRIGIDO: Importado timezone
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.alimentos.models import Alimento, Categoria
from apps.armazenamentos.models import Armazenamento, HistoricoRemocao, TipoRemocao
from apps.armazenamentos.serializers import ArmazenamentoSerializer, HistoricoRemocaoSerializer
from apps.usuarios.models import Casa, User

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
            descricao='Arroz branco',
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