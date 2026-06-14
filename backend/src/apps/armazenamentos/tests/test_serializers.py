from datetime import timedelta
from decimal import Decimal

from django.test import TestCase
from django.utils import timezone

from apps.alimentos.models import Alimento, Categoria
from apps.armazenamentos.models import Armazenamento, HistoricoRemocao, TipoRemocao
from apps.armazenamentos.serializers import ArmazenamentoSerializer, HistoricoRemocaoSerializer
from apps.usuarios.models import Casa, User
from django.utils import timezone
from datetime import timedelta


class ArmazenamentoSerializerTests(TestCase):
    def setUp(self):
        self.casa = Casa.objects.create(nome='Casa Teste')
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
        self.data_validade = (timezone.now().date() + timedelta(days=7)).isoformat()

    def test_criacao_valida_define_quantidade_restante_e_retorna_nomes(self):
        serializer = ArmazenamentoSerializer(data={
            'alimento': str(self.alimento.id),
            'casa': str(self.casa.id),
            'quantidade_inicial': '10.00',
            'unidade': 'kg',
            'data_validade': self.data_validade,
            'compartimento': 'despensa',
        })

        self.assertTrue(serializer.is_valid(), serializer.errors)
        instance = serializer.save()

        # Validações de integridade no banco de dados
        self.assertEqual(instance.quantidade_inicial, Decimal('10.00'))
        self.assertEqual(instance.quantidade_restante, Decimal('10.00'))
        self.assertEqual(instance.casa, self.casa)
        self.assertEqual(instance.alimento, self.alimento)

        # Validações dos novos campos incluídos na resposta (Dicionário .data)
        self.assertEqual(serializer.data['alimento_nome'], 'Arroz')
        self.assertEqual(serializer.data['categoria_nome'], 'Categoria Teste')

    def test_quantidade_inicial_zero_e_rejeitada(self):
        serializer = ArmazenamentoSerializer(data={
            'alimento': str(self.alimento.id),
            'casa': str(self.casa.id),
            'quantidade_inicial': '0',
            'unidade': 'kg',
            'data_validade': self.data_validade,
            'compartimento': 'despensa',
        })

        self.assertFalse(serializer.is_valid())
        self.assertIn('quantidade_inicial', serializer.errors)

    def test_data_validade_no_passado_e_rejeitada(self):

        data_passado = (timezone.localdate() - timedelta(days=2)).isoformat()

        serializer = ArmazenamentoSerializer(data={
            'alimento': str(self.alimento.id),
            'casa': str(self.casa.id),
            'quantidade_inicial': '2.00',
            'unidade': 'kg',
            'data_validade': data_passado,
            'compartimento': 'despensa',
        })

        self.assertFalse(serializer.is_valid())
        # Agora o serializer mapeia corretamente para a chave do campo
        self.assertIn('data_validade', serializer.errors)


class HistoricoRemocaoSerializerTests(TestCase):
    def setUp(self):
        self.casa = Casa.objects.create(nome='Casa Teste')
        self.categoria = Categoria.objects.create(
            nome='Categoria Teste',
            dias_despensa=5,
            dias_geladeira=3,
            dias_congelador=10,
        )
        self.alimento = Alimento.objects.create(
            nome='Feijao',
            descricao='Feijao carioca',
            categoria=self.categoria,
        )
        self.usuario_contexto = User.objects.create_user(
            email='contexto@teste.com',
            password='senha12345',
            nome_completo='Usuario Contexto',
        )
        self.usuario_explicitado = User.objects.create_user(
            email='explicito@teste.com',
            password='senha12345',
            nome_completo='Usuario Explicito',
        )

    def test_criacao_valida_usando_usuario_do_contexto(self):
        serializer = HistoricoRemocaoSerializer(
            data={
                'casa': str(self.casa.id),
                'alimento': str(self.alimento.id),
                'quantidade': '1.50', 
                'tipo_remocao': TipoRemocao.USADO.value,
            },
            context={'request': type('Request', (), {'user': self.usuario_contexto})()},
        )

        self.assertTrue(serializer.is_valid(), serializer.errors)
        instance = serializer.save()

        self.assertEqual(instance.usuario, self.usuario_contexto)
        self.assertEqual(instance.quantidade_removida, Decimal('1.50'))
        self.assertEqual(instance.tipo_remocao, TipoRemocao.USADO.value)

    def test_criacao_valida_preserva_usuario_explicitado(self):
        serializer = HistoricoRemocaoSerializer(
            data={
                'casa': str(self.casa.id),
                'alimento': str(self.alimento.id),
                'usuario': str(self.usuario_explicitado.id),
                'quantidade': '2.00',  
                'tipo_remocao': TipoRemocao.DESCARTADO.value,
            },
            context={'request': type('Request', (), {'user': self.usuario_contexto})()},
        )

        self.assertTrue(serializer.is_valid(), serializer.errors)
        instance = serializer.save()

        self.assertEqual(instance.usuario, self.usuario_explicitado)
        self.assertEqual(instance.tipo_remocao, TipoRemocao.DESCARTADO.value)

    def test_quantidade_removida_zero_e_rejeitada(self):
        serializer = HistoricoRemocaoSerializer(data={
            'casa': str(self.casa.id),
            'alimento': str(self.alimento.id),
            'quantidade': '0',  
            'tipo_remocao': TipoRemocao.USADO.value,
        })

        self.assertFalse(serializer.is_valid())
        self.assertIn('quantidade', serializer.errors)