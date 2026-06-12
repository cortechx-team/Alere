from django.core.exceptions import ValidationError
from django.test import TestCase

from apps.alimentos.validators import CategoriaValidator, AlimentoValidator
from apps.alimentos.models import Categoria, Alimento


class CategoriaValidatorExistenciaTests(TestCase):
    def setUp(self):
        self.categoria = Categoria.objects.create(
            nome="Frutas",
            dias_geladeira=7,
            dias_congelador=-1,
            dias_despensa=30,
        )

    def test_validar_existencia_com_sucesso(self):
        try:
            CategoriaValidator.validar_existencia(self.categoria.id)
        except ValidationError:
            self.fail("validar_existencia() lançou ValidationError inesperadamente para categoria existente.")

    def test_validar_existencia_categoria_inexistente(self):
        with self.assertRaises(ValidationError) as ctx:
            CategoriaValidator.validar_existencia("00000000-0000-0000-0000-000000000000")
        self.assertIn("Categoria não encontrada.", ctx.exception.messages)


class CategoriaValidatorCompartimentoTests(TestCase):
    def setUp(self):
        self.categoria = Categoria.objects.create(
            nome="Frutas",
            dias_geladeira=7,
            dias_congelador=-1,   # -1 = não recomendado
            dias_despensa=30,
        )

    def test_validar_compartimento_sucesso(self):
        # geladeira está recomendado para essa categoria, então não deve lançar erro
        try:
            CategoriaValidator.validar_compartimento(self.categoria, "geladeira")
        except ValidationError:
            self.fail("validar_compartimento() lançou ValidationError inesperadamente para compartimento recomendado.")

    def test_validar_compartimento_nao_recomendado_por_minus_one(self):
        # congelador está marcado como -1, então deve ser considerado não recomendado
        with self.assertRaises(ValidationError) as ctx:
            CategoriaValidator.validar_compartimento(self.categoria, "freezer")
        self.assertIn("Compartimento não recomendado para essa categoria.", ctx.exception.messages)

    def test_validar_compartimento_nao_recomendado_por_none(self):
        # quando dias for None também deve ser considerado não recomendado
        self.categoria.dias_despensa = None
        with self.assertRaises(ValidationError) as ctx:
            CategoriaValidator.validar_compartimento(self.categoria, "despensa")
        self.assertIn("Compartimento não recomendado para essa categoria.", ctx.exception.messages)


class AlimentoValidatorTests(TestCase):
    def setUp(self):
        self.categoria = Categoria.objects.create(
            nome="Frutas",
            dias_geladeira=7,
            dias_congelador=-1,
            dias_despensa=30,
        )
        self.alimento = Alimento.objects.create(
            nome="Banana",
            categoria=self.categoria,
        )

    def test_validar_nome_com_sucesso(self):
        try:
            AlimentoValidator.validar_nome("Banana")
        except ValidationError:
            self.fail("validar_nome() lançou ValidationError inesperadamente para nome válido.")

    def test_validar_nome_vazio(self):
        with self.assertRaises(ValidationError) as ctx:
            AlimentoValidator.validar_nome("")
        self.assertIn("Nome do alimento não pode ser vazio.", ctx.exception.messages)

        with self.assertRaises(ValidationError) as ctx:
            AlimentoValidator.validar_nome("   ")
        self.assertIn("Nome do alimento não pode ser vazio.", ctx.exception.messages)

    def test_validar_existencia_com_sucesso(self):
        validator = AlimentoValidator()
        try:
            validator.validar_existencia(self.alimento.id)
        except ValidationError:
            self.fail("validar_existencia() lançou ValidationError inesperadamente para alimento existente.")

    def test_validar_existencia_inexistente(self):
        validator = AlimentoValidator()
        with self.assertRaises(ValidationError) as ctx:
            validator.validar_existencia("00000000-0000-0000-0000-000000000000")
        self.assertIn("Alimento não encontrado.", ctx.exception.messages)

    def test_validar_categoria_com_sucesso(self):
        try:
            AlimentoValidator.validar_categoria(self.categoria.id)
        except ValidationError:
            self.fail("validar_categoria() lançou ValidationError inesperadamente para categoria existente.")

    def test_validar_categoria_inexistente(self):
        with self.assertRaises(ValidationError) as ctx:
            AlimentoValidator.validar_categoria("00000000-0000-0000-0000-000000000000")
        self.assertIn("Categoria não encontrada.", ctx.exception.messages)