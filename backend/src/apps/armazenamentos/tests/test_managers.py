from datetime import timedelta
from django.test import TestCase
from django.utils import timezone
from django.db import connection
import uuid

from apps.armazenamentos.models import Armazenamento, HistoricoRemocao, TipoRemocao
from apps.usuarios.models import Casa, User


class ArmazenamentoManagerTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        # UUIDs para Categoria e Alimento para garantir que os testes sejam independentes de dados pré-existentes
        cls.categoria_uuid = str(uuid.uuid4())
        cls.alimento_uuid = str(uuid.uuid4())

        with connection.cursor() as cursor:
            # Injeta a Categoria Fictícia exigida pelo Armazenamento
            cursor.execute(
                "INSERT INTO alimentos_categoria (id, nome, dias_despensa, dias_geladeira, dias_congelador) "
                "VALUES (%s, %s, %s, %s, %s)",
                [cls.categoria_uuid, "Categoria Teste", -1, -1, -1]
            )
            # Injeta o Alimento Fictício exigido pelo Armazenamento
            cursor.execute(
                "INSERT INTO alimentos_alimento (id, nome, descricao, categoria_id) "
                "VALUES (%s, %s, %s, %s)",
                [cls.alimento_uuid, "Alimento Fictício", "", cls.categoria_uuid]
            )

    def setUp(self):
        # Criamos duas casas para testar o filtro por casa
        self.casa1 = Casa.objects.create(nome="Casa 1")
        self.casa2 = Casa.objects.create(nome="Casa 2")
        hoje = timezone.now().date()

        # inserindo alimentos com diferentes status de validade, compartimentos, casas e quantidades para testar os filtros e ordenações
        self.armazenamento_despensa = Armazenamento.objects.create(
            casa=self.casa1,
            alimento_id=self.alimento_uuid, 
            quantidade_inicial=10,
            quantidade_restante=8,
            unidade="kg",
            data_validade=hoje + timedelta(days=3),
            compartimento="despensa",
        )

        self.armazenamento_geladeira = Armazenamento.objects.create(
            casa=self.casa1,
            alimento_id=self.alimento_uuid,
            quantidade_inicial=5,
            quantidade_restante=2,
            unidade="un",
            data_validade=hoje + timedelta(days=10),
            compartimento="geladeira",
        )

        self.armazenamento_vencido = Armazenamento.objects.create(
            casa=self.casa1,
            alimento_id=self.alimento_uuid,
            quantidade_inicial=4,
            quantidade_restante=1,
            unidade="un",
            data_validade=hoje - timedelta(days=1),
            compartimento="freezer",
        )

        self.armazenamento_outra_casa = Armazenamento.objects.create(
            casa=self.casa2,
            alimento_id=self.alimento_uuid,
            quantidade_inicial=6,
            quantidade_restante=6,
            unidade="kg",
            data_validade=hoje + timedelta(days=2),
            compartimento="despensa",
        )

    def test_por_casa_filtra_corretamente(self):
        qs = Armazenamento.objects.por_casa(self.casa1.id)
        self.assertIn(self.armazenamento_despensa, qs)
        self.assertIn(self.armazenamento_geladeira, qs)
        self.assertIn(self.armazenamento_vencido, qs)
        self.assertNotIn(self.armazenamento_outra_casa, qs)

    def test_por_compartimento_filtra_ignorando_maiusculas_e_espacos(self):
        qs = Armazenamento.objects.por_casa(self.casa1.id).por_compartimento("   DESPENSA   ")
        self.assertIn(self.armazenamento_despensa, qs)
        self.assertNotIn(self.armazenamento_geladeira, qs)

    def test_vencendo_em_breve_padrao_7_dias(self):
        qs = Armazenamento.objects.por_casa(self.casa1.id).vencendo_em_breve()
        self.assertIn(self.armazenamento_despensa, qs)

    def test_vencendo_em_breve_com_limite_customizado(self):
        qs = Armazenamento.objects.por_casa(self.casa1.id).vencendo_em_breve(dias=2)
        self.assertNotIn(self.armazenamento_despensa, qs)

    def test_vencidos_retorna_apenas_itens_vencidos(self):
        qs = Armazenamento.objects.por_casa(self.casa1.id).vencidos()
        self.assertIn(self.armazenamento_vencido, qs)

    def test_ordenados_por_validade_ordena_do_menor_para_o_maior(self):
        qs = Armazenamento.objects.por_casa(self.casa1.id).ordenados_por_validade()
        datas = list(qs.values_list("data_validade", flat=True))
        self.assertEqual(datas, sorted(datas))

#testes de historico de remocao, garantindo que os filtros por tipo de remocao e periodo funcionem corretamente
class HistoricoRemocaoManagerTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.categoria_uuid = str(uuid.uuid4())
        cls.alimento_uuid = str(uuid.uuid4())

        with connection.cursor() as cursor:
            cursor.execute(
                "INSERT INTO alimentos_categoria (id, nome, dias_despensa, dias_geladeira, dias_congelador) "
                "VALUES (%s, %s, %s, %s, %s)",
                [cls.categoria_uuid, "Categoria Teste", -1, -1, -1]
            )
            cursor.execute(
                "INSERT INTO alimentos_alimento (id, nome, descricao, categoria_id) "
                "VALUES (%s, %s, %s, %s)",
                [cls.alimento_uuid, "Alimento Fictício", "", cls.categoria_uuid]
            )

    def setUp(self):
        self.casa1 = Casa.objects.create(nome="Casa 1")
        self.casa2 = Casa.objects.create(nome="Casa 2")

        self.usuario = User.objects.create_user(
            email="teste@teste.com",
            password="123456",
        )

        hoje = timezone.now().date()

        self.registro_usado = HistoricoRemocao.objects.create(
            casa=self.casa1,
            alimento_id=self.alimento_uuid,
            usuario=self.usuario,
            quantidade_removida=2,
            tipo_remocao=TipoRemocao.USADO.value,
            data_remocao=hoje,
        )

        self.registro_descartado = HistoricoRemocao.objects.create(
            casa=self.casa1,
            alimento_id=self.alimento_uuid,
            usuario=self.usuario,
            quantidade_removida=1,
            tipo_remocao=TipoRemocao.DESCARTADO.value,
            data_remocao=hoje,
        )

        self.registro_outra_casa = HistoricoRemocao.objects.create(
            casa=self.casa2,
            alimento_id=self.alimento_uuid,
            usuario=self.usuario,
            quantidade_removida=3,
            tipo_remocao=TipoRemocao.USADO.value,
            data_remocao=hoje,
        )

    def test_por_casa_filtra_corretamente(self):
        qs = HistoricoRemocao.objects.por_casa(self.casa1.id)
        self.assertIn(self.registro_usado, qs)
        self.assertIn(self.registro_descartado, qs)

    def test_usados_retorna_apenas_itens_usados(self):
        qs = HistoricoRemocao.objects.por_casa(self.casa1.id).usados()
        self.assertIn(self.registro_usado, qs)
        self.assertNotIn(self.registro_descartado, qs)

    def test_descartados_retorna_apenas_itens_descartados(self):
        qs = HistoricoRemocao.objects.por_casa(self.casa1.id).descartados()
        self.assertIn(self.registro_descartado, qs)
        self.assertNotIn(self.registro_usado, qs)

    def test_no_periodo_filtra_pela_data_de_remocao(self):
        hoje = timezone.now().date()
        data_inicio = hoje - timedelta(days=1)
        data_fim = hoje + timedelta(days=1)

        qs = HistoricoRemocao.objects.por_casa(self.casa1.id).no_periodo(data_inicio, data_fim)
        self.assertIn(self.registro_usado, qs)
        self.assertIn(self.registro_descartado, qs)