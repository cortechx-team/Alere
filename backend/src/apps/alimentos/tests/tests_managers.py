from django.test import TestCase
from apps.alimentos.models import Alimento, Categoria


class AlimentoManagerTests(TestCase):
    def setUp(self):
        self.categoria1 = Categoria.objects.create(nome="Frutas e Verduras")
        self.categoria2 = Categoria.objects.create(nome="Leguminosas")

        self.alimento1 = Alimento.objects.create(
            nome="Banana",
            categoria=self.categoria1,
        )
        self.alimento2 = Alimento.objects.create(
            nome="Alface",
            categoria=self.categoria1,
        )
        self.alimento3 = Alimento.objects.create(
            nome="Feijão",
            categoria=self.categoria2,
        )

    def test_por_categoria(self):
        queryset = Alimento.objects.por_categoria(self.categoria1)
        self.assertEqual(queryset.count(), 2)
        self.assertIn(self.alimento1, queryset)
        self.assertIn(self.alimento2, queryset)
        self.assertNotIn(self.alimento3, queryset)

    def test_buscar_por_nome(self):
        queryset = Alimento.objects.buscar_por_nome("an")
        self.assertIn(self.alimento1, queryset)  # Banana
        self.assertNotIn(self.alimento2, queryset)
        self.assertNotIn(self.alimento3, queryset)

    def test_todos_os_nomes(self):
        nomes = list(Alimento.objects.todos_os_nomes())
        self.assertCountEqual(nomes, ["Banana", "Alface", "Feijão"])

    def test_categoria_do_alimento_existente(self):
        categoria = Alimento.objects.categoria_do_alimento("Banana")
        self.assertEqual(categoria, self.categoria1)

    def test_categoria_do_alimento_inexistente(self):
        categoria = Alimento.objects.categoria_do_alimento("Inexistente")
        self.assertIsNone(categoria)


class CategoriaManagerTests(TestCase):
    def setUp(self):
        self.categoria1 = Categoria.objects.create(nome="Frutas e Verduras")
        self.categoria2 = Categoria.objects.create(nome="Leguminosas")
        self.categoria3 = Categoria.objects.create(nome="Bebidas")

    def test_por_nome(self):
        queryset = Categoria.objects.por_nome("be")
        self.assertNotIn(self.categoria1, queryset)  # Frutas não entra
        self.assertNotIn(self.categoria2, queryset)  # Legumes não entra
        self.assertIn(self.categoria3, queryset)

    def test_todos_os_nomes(self):
        nomes = list(Categoria.objects.todos_os_nomes())
        self.assertCountEqual(nomes, ["Frutas e Verduras", "Leguminosas", "Bebidas"])