from django.db import migrations


CATEGORIAS = [
    # (nome, dias_despensa, dias_geladeira, dias_congelador)
    ("Cereais",                    365, 180, 365),
    ("Leguminosas",                365, 180, 365),
    ("Frutas e Verduras",           10,  14, 240),
    ("Nozes e Sementes",           180, 365, 720),
    ("Óleos vegetais e Azeites",   180, 180, 180),
    ("Gorduras sólidas e animais",   2,  60, 270),
    ("Pescados",                    -1,   2,  90),
    ("Carnes",                      -1,   4, 120),
    ("Laticínios",                  -1,   7,  60),
    ("Ovos",                        10,  14,  -1),
    ("Pães",                         5,  10,  90),
    ("Industrializados",           180, 180, 240),
    ("Alimentos Açucarados",       365, 365, 540),
    ("Outros",                       7,  15,  90),
]


def populate_categorias(apps, schema_editor):
    Categoria = apps.get_model("alimentos", "Categoria")

    for nome, dias_desp, dias_gel, dias_cong in CATEGORIAS:
        Categoria.objects.create(
            nome=nome,
            dias_despensa=dias_desp,
            dias_geladeira=dias_gel,
            dias_congelador=dias_cong,
        )


def reverse_populate(apps, schema_editor):
    Categoria = apps.get_model("alimentos", "Categoria")
    nomes = [nome for nome, *_ in CATEGORIAS]
    Categoria.objects.filter(nome__in=nomes).delete()


class Migration(migrations.Migration):

    dependencies = [
        ("alimentos", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(populate_categorias, reverse_populate),
    ]