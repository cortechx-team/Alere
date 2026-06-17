import uuid
from django.test import TestCase
from apps.alimentos.models import Alimento, Categoria
from apps.armazenamentos.services.ocr import NotaFiscalOCRService


class NotaFiscalOCRServiceTestCase(TestCase):

    @classmethod
    def setUpTestData(cls):
        #categoria padrao para testes, para não precisar criar uma nova categoria a cada alimento
        cls.categoria_teste = Categoria.objects.create(
            id=uuid.uuid4(),
            nome="Alimentos Gerais"
        )

        cls.alimento_frango = Alimento.objects.create(
            id=uuid.uuid4(),
            nome="Frango peito",
            categoria=cls.categoria_teste
        )
        # Ajustado o nome da variável para refletir o corte de carne
        cls.alimento_patinho = Alimento.objects.create(
            id=uuid.uuid4(),
            nome="Patinho, cozido",
            categoria=cls.categoria_teste
        )
        cls.alimento_arroz = Alimento.objects.create(
            id=uuid.uuid4(),
            nome="Arroz integral",
            categoria=cls.categoria_teste
        )
        cls.alimento_queijo = Alimento.objects.create(
            id=uuid.uuid4(),
            nome="Queijo muçarela",
            categoria=cls.categoria_teste
        )

    def setUp(self):
        """Instancia o serviço antes de cada método de teste."""
        self.service = NotaFiscalOCRService()

    def test_extrair_quantidade_e_unidade_sucesso(self):
        """Valida se o regex consegue extrair floats e unidades em minúsculo."""
        casos = [
            ("1,328 KG DRUMET FGO", (1.328, "kg")),
            ("0,59KG PATINHO MOIDO KG", (0.59, "kg")),
            ("2 UN PIPOCA MICRO", (2.0, "un")),
            ("500G QUEIJO", (500.0, "g")),
        ]
        
        for texto_bruto, esperado in casos:
            with self.subTest(texto_bruto=texto_bruto):
                resultado = self.service.extrair_quantidade_e_unidade(texto_bruto)
                self.assertEqual(resultado, esperado)

    def test_extrair_quantidade_e_unidade_fallback(self):
        """Garante que linhas sem padrão retornam o valor padrão (1.0, 'un')."""
        texto = "IMPERIO DA SERRA COM DE FRUTAS"
        resultado = self.service.extrair_quantidade_e_unidade(texto)
        self.assertEqual(resultado, (1.0, "un"))

    def test_processar_texto_limpeza_ruidos(self):
        """Verifica se o texto limpo remove códigos, unidades e caracteres especiais."""
        casos = [
            ("1,328 KG DRUMET FGO CONG G.KG", "DRUMET FGO CONG GKG"),
            ("7891095006274 PIPOCA MICRO Y.T.C.100", "PIPOCA MICRO YTC"),
            ("0,59KG POKAN CMP KG", "POKAN CMP KG"),
        ]

        for texto_bruto, esperado in casos:
            with self.subTest(texto_bruto=texto_bruto):
                resultado = self.service.processar_texto(texto_bruto)
                self.assertEqual(resultado, esperado)

    def test_sugerir_itens_match_confiavel(self):
        """Garante que termos parecidos com a TACO retornem match_confiavel=True e o ID correto."""
        resultado_ocr = ["0,59KG PATINHO MOIDO KG"]
        
        sugestoes = self.service.sugerir_itens_para_revisao(resultado_ocr)
        
        self.assertEqual(len(sugestoes), 1)
        self.assertTrue(sugestoes[0]["match_confiavel"])
        self.assertEqual(sugestoes[0]["alimento_sugerido"]["id"], self.alimento_patinho.id)
        self.assertEqual(sugestoes[0]["alimento_sugerido"]["nome"], self.alimento_patinho.nome) 
        self.assertEqual(sugestoes[0]["quantidade"], 0.59)
        self.assertEqual(sugestoes[0]["unidade"], "kg")

    def test_sugerir_itens_match_nao_confiavel(self):
        """Garante que produtos com score baixo sejam completamente ignorados (removidos da lista)."""
        resultado_ocr = ["1 UN DETERGENTE LIMPEX 500ML"]
        
        sugestoes = self.service.sugerir_itens_para_revisao(resultado_ocr)
        
        self.assertEqual(len(sugestoes), 0)