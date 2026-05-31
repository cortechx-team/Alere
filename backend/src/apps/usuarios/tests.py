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