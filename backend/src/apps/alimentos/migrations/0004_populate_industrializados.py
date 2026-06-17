import os
import csv
from django.db import migrations

# O mapa de inteligência fica centralizado aqui, dentro da migration
MAPEAMENTO_CATEGORIAS = {
    "Cereais": ["arroz", "aveia", "cereal", "massa", "pasta", "milho", "farinha", "fubá", "flocos", "flocão"],
    "Leguminosas": ["feijão", "lentilha", "grão de bico", "soja", "ervilha"],
    "Frutas e Verduras": ["fruta", "suco", "polpa", "tomate", "purê", "verdura", "legume"],
    "Nozes e Sementes": ["nozes", "castanha", "amendoim", "amêndoa", "chia", "linhaça", "gergelim"],
    "Óleos vegetais e Azeites": ["óleo", "azeite", "oil"],
    "Gorduras sólidas e animais": ["margarina", "manteiga", "banha", "gordura"],
    "Pescados": ["peixe", "atum", "sardinha", "salmão", "bacalhau", "frutos do mar"],
    "Carnes": ["carne", "frango", "bife", "pork", "presunto", "patinho", "salsicha", "linguiça", "hambúrguer", "mortadela"],
    "Laticínios": ["queijo", "iogurte", "leite", "requeijão", "creme de leite", "danone", "yakult", "coalhada"],
    "Ovos": ["ovo", "ovos"],
    "Pães": ["pão", "bisnaguinha", "tapioca", "rap10", "tortilha", "croissant", "torrada"],
    "Alimentos Açucarados": ["chocolate", "doce", "wafer", "bombom", "achocolatado", "nutella", "açúcar", "refrigerante", "coca", "fanta", "pepsi", "halls", "bala", "gelatina", "waffer", "waffles"],
}

def descobrir_categoria_inteligente(nome_produto):
    # A função de inteligência que analisa o nome do produto e tenta adaptar a categoria mais adequada
    nome_minulo = nome_produto.lower()
    
    for nome_nossa_categoria, palavras_chave in MAPEAMENTO_CATEGORIAS.items():
        for palavra in palavras_chave:
            if palavra in nome_minulo:
                return nome_nossa_categoria
                
    # Se o nome for muito vago ou não bater com nada, cai no fallback oficial
    return "Industrializados"


def popular_openfoodfacts(apps, schema_editor):
    Alimento = apps.get_model("alimentos", "Alimento")
    Categoria = apps.get_model("alimentos", "Categoria")

    # Localiza dinamicamente o CSV na pasta fixtures
    current_dir = os.path.dirname(os.path.abspath(__file__))
    csv_path = os.path.join(os.path.dirname(current_dir), "fixtures", "openfoodfacts_top1000.csv")

    # verifica se o arquivo existe antes de tentar ler, para evitar erros em ambientes onde ele possa não estar presente
    if not os.path.exists(csv_path):
        print(f"\nArquivo {csv_path} não encontrado. Pulando carga de dados.")
        return

    alimentos_para_salvar = []
    categorias_cache = {}

    # Lê o CSV e processa cada linha, aplicando a inteligência para descobrir a categoria
    with open(csv_path, encoding="utf-8", newline="") as f:
        reader = csv.reader(f, delimiter=";")
        next(reader)  # Pula o cabeçalho (id;nome)
        
        for row in reader:
            if not row or len(row) < 2:
                continue
            
            codigo_barras = row[0].strip()
            nome_produto = row[1].strip()

            # Aplica a função de inteligência para descobrir a categoria mais adequada  
            nome_categoria_alvo = descobrir_categoria_inteligente(nome_produto)

            # Busca no cache local ou cria no banco se for a primeira vez daquela categoria
            if nome_categoria_alvo not in categorias_cache:
                categoria_obj, _ = Categoria.objects.get_or_create(nome=nome_categoria_alvo)
                categorias_cache[nome_categoria_alvo] = categoria_obj
            else:
                categoria_obj = categorias_cache[nome_categoria_alvo]

            # Cria o objeto na memória
            novo_alimento = Alimento(
                nome=nome_produto[:255],
                categoria=categoria_obj
            )
            alimentos_para_salvar.append(novo_alimento)

    # Injeta os 1000 registros de uma vez só
    if alimentos_para_salvar:
        print(f"\nAnalisando nomes e injetando {len(alimentos_para_salvar)} produtos no banco...")
        Alimento.objects.bulk_create(alimentos_para_salvar, ignore_conflicts=True)


def remover_openfoodfacts(apps, schema_editor):
    """Remove os alimentos caso a migration precise ser revertida"""
    Alimento = apps.get_model("alimentos", "Alimento")
    Categoria = apps.get_model("alimentos", "Categoria")
    
    nomes_categorias = list(MAPEAMENTO_CATEGORIAS.keys()) + ["Industrializados"]
    categorias_db = Categoria.objects.filter(nome__in=nomes_categorias)
    Alimento.objects.filter(categoria__in=categorias_db).delete()


class Migration(migrations.Migration):

    dependencies = [
        ('alimentos', '0003_populate_alimentos'),  
    ]

    operations = [
        migrations.RunPython(popular_openfoodfacts, reverse_code=remover_openfoodfacts),
    ]