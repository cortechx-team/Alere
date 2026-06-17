from unittest.mock import patch
from datetime import date
from urllib.parse import urlparse, parse_qs

from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from apps.usuarios.models import User


class RegistroTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = '/auth/registro/'

    def test_registro_com_sucesso(self):
        response = self.client.post(self.url, {
            'nome_completo': 'Filipe Queiroga',
            'email': 'filipe@teste.com',
            'senha': 'minhasenha123',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['nome_completo'], 'Filipe Queiroga')
        self.assertEqual(response.data['email'], 'filipe@teste.com')
        self.assertNotIn('senha', response.data)

    def test_registro_email_duplicado(self):
        self.client.post(self.url, {
            'nome_completo': 'Filipe Queiroga',
            'email': 'filipe@teste.com',
            'senha': 'minhasenha123',
        }, format='json')

        response = self.client.post(self.url, {
            'nome_completo': 'Outro Usuário',
            'email': 'filipe@teste.com',
            'senha': 'outrasenha123',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)


class LoginTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        User.objects.create_user(
            email='filipe@teste.com',
            password='minhasenha123',
            nome_completo='Filipe Queiroga',
        )

    def test_login_com_sucesso(self):
        response = self.client.post('/auth/login/', {
            'email': 'filipe@teste.com',
            'senha': 'minhasenha123',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_senha_invalida(self):
        response = self.client.post('/auth/login/', {
            'email': 'filipe@teste.com',
            'senha': 'senhaerrada',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_email_inexistente(self):
        response = self.client.post('/auth/login/', {
            'email': 'naoexiste@teste.com',
            'senha': 'minhasenha123',
        }, format='json')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class JWTProtecaoTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        User.objects.create_user(
            email='filipe@teste.com',
            password='minhasenha123',
            nome_completo='Filipe Queiroga',
        )

    def test_endpoint_protegido_sem_token(self):
        response = self.client.get('/auth/me/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_endpoint_protegido_com_token(self):
        login = self.client.post('/auth/login/', {
            'email': 'filipe@teste.com',
            'senha': 'minhasenha123',
        }, format='json')

        token = login.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        response = self.client.get('/auth/me/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'filipe@teste.com')


class CalendarioTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.url = '/auth/calendario/'
        self.user = User.objects.create_user(
            email='filipe@teste.com',
            password='minhasenha123',
            nome_completo='Filipe Queiroga',
        )

    def _autenticar(self):
        self.client.force_authenticate(user=self.user)

    # ---- Autenticação ----

    def test_requer_autenticacao(self):
        response = self.client.post(self.url, {'dia_compras': 4}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    # ---- Validação de entrada ----

    def test_dia_compras_ausente_retorna_400(self):
        self._autenticar()
        response = self.client.post(self.url, {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_dia_compras_negativo_retorna_400(self):
        self._autenticar()
        response = self.client.post(self.url, {'dia_compras': -1}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_dia_compras_maior_que_6_retorna_400(self):
        self._autenticar()
        response = self.client.post(self.url, {'dia_compras': 7}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    # ---- Geração de links ----

    def test_retorna_dois_links(self):
        self._autenticar()
        response = self.client.post(self.url, {'dia_compras': 4}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('atualizar_alere', response.data)
        self.assertIn('cadastrar_compras', response.data)

    def test_links_sao_urls_google_calendar(self):
        self._autenticar()
        response = self.client.post(self.url, {'dia_compras': 4}, format='json')
        for link in response.data.values():
            self.assertTrue(link.startswith('https://calendar.google.com/calendar/render'))

    @patch('apps.usuarios.services.timezone')
    def test_sexta_gera_rrule_correta(self, mock_timezone):
        """Dia de compras = sexta (4) → cadastrar BYDAY=FR, atualizar BYDAY=TH."""
        mock_timezone.now.return_value.date.return_value = date(2026, 6, 15)  # segunda
        self._autenticar()
        response = self.client.post(self.url, {'dia_compras': 4}, format='json')

        atualizar_params = parse_qs(urlparse(response.data['atualizar_alere']).query)
        cadastrar_params = parse_qs(urlparse(response.data['cadastrar_compras']).query)

        self.assertIn('BYDAY=TH', atualizar_params['recur'][0])
        self.assertIn('BYDAY=FR', cadastrar_params['recur'][0])

    @patch('apps.usuarios.services.timezone')
    def test_wrap_segunda_para_domingo(self, mock_timezone):
        """Dia de compras = segunda (0) → dia anterior = domingo (6), BYDAY=SU."""
        mock_timezone.now.return_value.date.return_value = date(2026, 6, 15)  # segunda
        self._autenticar()
        response = self.client.post(self.url, {'dia_compras': 0}, format='json')

        atualizar_params = parse_qs(urlparse(response.data['atualizar_alere']).query)
        self.assertIn('BYDAY=SU', atualizar_params['recur'][0])

    @patch('apps.usuarios.services.timezone')
    def test_datas_concretas_no_link(self, mock_timezone):
        """Verifica que o campo dates contém a próxima ocorrência real do dia."""
        mock_timezone.now.return_value.date.return_value = date(2026, 6, 15)  # segunda
        self._autenticar()
        response = self.client.post(self.url, {'dia_compras': 4}, format='json')  # sexta

        cadastrar_params = parse_qs(urlparse(response.data['cadastrar_compras']).query)
        dates = cadastrar_params['dates'][0]
        # Próxima sexta a partir de 15/06/2026 (segunda) = 19/06/2026
        self.assertTrue(dates.startswith('20260619T'))

    @patch('apps.usuarios.services.timezone')
    def test_horarios_corretos(self, mock_timezone):
        """Atualizar às 19:00-19:30, Cadastrar às 11:00-11:30."""
        mock_timezone.now.return_value.date.return_value = date(2026, 6, 15)
        self._autenticar()
        response = self.client.post(self.url, {'dia_compras': 4}, format='json')

        atualizar_dates = parse_qs(urlparse(response.data['atualizar_alere']).query)['dates'][0]
        cadastrar_dates = parse_qs(urlparse(response.data['cadastrar_compras']).query)['dates'][0]

        self.assertIn('T190000/', atualizar_dates)
        self.assertIn('T193000', atualizar_dates)
        self.assertIn('T110000/', cadastrar_dates)
        self.assertIn('T113000', cadastrar_dates)

    # ---- Persistência ----

    def test_salva_dia_compras_no_usuario(self):
        self._autenticar()
        self.client.post(self.url, {'dia_compras': 5}, format='json')
        self.user.refresh_from_db()
        self.assertEqual(self.user.dia_compras, 5)