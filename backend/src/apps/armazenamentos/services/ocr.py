import re
import cv2
from rapidfuzz import process, fuzz
from apps.alimentos.models import Alimento
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework.exceptions import ValidationError as DRFValidationError, ParseError
from apps.armazenamentos.validators import ImagemNotaValidator
from apps.armazenamentos.services.image_processing import ImageProcessingService

class NotaFiscalOCRService:
    def __init__(self):
        self.alimentos_db = Alimento.objects.all() 

    def executar_pipeline_completo(self, arquivo_imagem) -> list[dict]:
        # Orquestrador do processo completo: validação, processamento de imagem, OCR e sugestão de itens

        try:
            # 1. Executa a validação nativa do Django (Tamanho e Tipo de arquivo)
            ImagemNotaValidator.validar_imagem_ocr(arquivo_imagem)

            # 2. Leitura dos bytes do arquivo carregado
            imagem_bytes = arquivo_imagem.read()

            # 3. Executa o pipeline de visão computacional (OpenCV)
            img_service = ImageProcessingService()
            imagem_tratada_bytes = img_service.pipeline_processamento_imagens(imagem_bytes)

            # 4. Executa a extração de texto (EasyOCR)
            resultado_ocr_bruto = self.extrair_linhas_com_easyocr(imagem_tratada_bytes)

            # 5. Processa os textos e faz a busca aproximada (RapidFuzz)
            return self.sugerir_itens_para_revisao(resultado_ocr_bruto)

        except DjangoValidationError as e:
            # Se o validador do Django estourar erro, capturamos aqui e traduzimos para o DRF (HTTP 400)
            mensagem = e.message_dict if hasattr(e, 'message_dict') else {'file': str(e)}
            raise DRFValidationError(mensagem)
            
        except (cv2.error, ValueError, TypeError) as e:
            raise ParseError(f"Falha no processamento ou conversão matemática da imagem: {str(e)}")
            
        except RuntimeError as e:
            raise ParseError(f"Falha na execução do motor de OCR (EasyOCR): {str(e)}")


    def extrair_linhas_com_easyocr(self, imagem_tratada_bytes: bytes) -> list[str]:
        # Importação local do EasyOCR para evitar dependências pesadas em outros módulos
        import easyocr
        # Instancia o reader para português (carrega os pesos do modelo na memória)
        reader = easyocr.Reader(['pt'], gpu=False) # Mude para gpu=True se tiver CUDA disponível
        
        # O EasyOCR lê diretamente os bytes da imagem tratados pelo OpenCV
        resultado = reader.readtext(imagem_tratada_bytes, detail=0) 
        
        # Retorna a lista de strings (ex: ["ARROZ INTEGRAL 5KG", "FEIJAO PRETO 1KG"])
        return resultado
    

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
                })
            else:
                # Se o score for baixo, ignora a sugestão, e passa para a próxima linha. 
                continue 
                
        return sugestoes
