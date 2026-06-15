import csv
import os

from django.db import migrations


MAPEAMENTO = {
    "Cereais e derivados":                   "Cereais",
    "Leguminosas e derivados":               "Leguminosas",
    "Frutas e derivados":                    "Frutas e Verduras",
    "Verduras, hortaliças e derivados":      "Frutas e Verduras",
    "Pescados e frutos do mar":              "Pescados",
    "Carnes e derivados":                    "Carnes",
    "Leite e derivados":                     "Laticínios",
    "Ovos e derivados":                      "Ovos",
    "Nozes e sementes":                      "Nozes e Sementes",
    "Gorduras e óleos":                      "Óleos vegetais e Azeites",
    "Produtos açucarados":                   "Alimentos Açucarados",
    "Outros alimentos industrializados":     "Industrializados",
    "Bebidas (alcoólicas e não alcoólicas)": "Industrializados",
    "Alimentos preparados":                  "Outros",
    "Miscelâneas":                           "Outros",
}


def populate_alimentos(apps, schema_editor):
    Categoria = apps.get_model("alimentos", "Categoria")
    Alimento = apps.get_model("alimentos", "Alimento")

    # Carrega as categorias em memória pra evitar N queries
    categorias = {}
    for nome_alere in set(MAPEAMENTO.values()):
        categorias[nome_alere] = Categoria.objects.get(nome=nome_alere)

    csv_path = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "fixtures",
        "taco.csv",
    )

    with open(csv_path, encoding="utf-8") as f:
        reader = csv.reader(f, delimiter=";")
        for row in reader:
            grupo_taco = row[0].strip()
            nome_alimento = row[2].strip()

            nome_categoria = MAPEAMENTO.get(grupo_taco)
            if nome_categoria is None:
                continue

            Alimento.objects.create(
                nome=nome_alimento,
                categoria=categorias[nome_categoria],
            )


def reverse_populate(apps, schema_editor):
    Alimento = apps.get_model("alimentos", "Alimento")
    Alimento.objects.all().delete()


class Migration(migrations.Migration):

    dependencies = [
        ("alimentos", "0002_populate_categorias"),
    ]

    operations = [
        migrations.RunPython(populate_alimentos, reverse_populate),
    ]