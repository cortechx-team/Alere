import re
from rapidfuzz import process, fuzz
from apps.alimentos.models import Alimento

class NotaFiscalOCRService:
    def __init__(self):
        self.alimentos_db = Alimento.objects.all()

    def extrair_quantidade_e_unidade(self, texto_bruto: str) -> tuple:
        # Tenta extrair quantidade e unidade usando regex. Se falhar, retorna (1.0, 'un') como fallback.
        texto = texto_bruto.upper()
        match = re.search(r'(\d+[\.,]?\d*)\s*(KG|G|UN|ML|L)', texto)
        if match:
            qtd_str = match.group(1).replace(',', '.')
            unidade = match.group(2).lower()
            try:
                return float(qtd_str), unidade
            except ValueError:
                pass
        return 1.0, "un"  #

    def processar_texto(self, texto_bruto: str) -> str:
        # Limpa o texto removendo quantidades, unidades, caracteres especiais e deixando só letras e espaços.
        texto = texto_bruto.upper()
        texto = re.sub(r'\b\d+[\s]*(KG|G|UN|ML|L)\b', '', texto, flags=re.IGNORECASE)
        texto = re.sub(r'\b\d+([.,]\d+)?\b', '', texto)
        texto = re.sub(r'[^A-ZÁÉÍÓÚÂÊÔÇÀÃÕ\s]', '', texto)
        return " ".join(texto.split())

    def sugerir_itens_para_revisao(self, resultado_ocr_bruto: list[str]) -> list[dict]:
        # Prepara uma lista de nomes de alimentos da TACO para comparação
        nomes_taco = [alimento.nome.upper() for alimento in self.alimentos_db]
        mapeamento_alimentos = {alimento.nome.upper(): alimento for alimento in self.alimentos_db}
        
        sugestoes = []

        for linha_bruta in resultado_ocr_bruto:
            qtd, unidade = self.extrair_quantidade_e_unidade(linha_bruta)
            termo_limpo = self.processar_texto(linha_bruta)
            
            if not termo_limpo.strip() or len(termo_limpo) < 3:
                continue

            # Usamos o RapidFuzz para encontrar a melhor correspondência entre o termo limpo e os nomes da TACO
            match = process.extractOne(termo_limpo, nomes_taco, scorer=fuzz.token_set_ratio)
        
            if match and match[1] >= 60:  # Score mínimo para considerar uma sugestão confiável
                nome_encontrado, score, _ = match
                alimento_db = mapeamento_alimentos[nome_encontrado]
                
                sugestoes.append({
                    "nome_original_nota": termo_limpo,
                    "quantidade": qtd,
                    "unidade": unidade,
                    "score": round(score, 2),
                    "alimento_sugerido": {
                        "id": alimento_db.id,  # UUID ou ID para o front enviar de volta depois
                        "nome": alimento_db.nome,
                    },
                    "match_confiavel": True
                })
            else:
                # Se o score for baixo, ignora a sugestão, e passa para a próxima linha. 
                continue 
                
        return sugestoes