import re
import logging
import cv2 
import easyocr
from apps.alimentos.models import Alimento
from .image_processing import ImageProcessingService
from apps.armazenamentos.validators import ImagemNotaValidator
from .expandir_abreviacoes import expandir_abreviacoes
from dotenv import load_dotenv
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from rapidfuzz import process, fuzz
from rest_framework.exceptions import ParseError, ValidationError as DRFValidationError
from django.core.exceptions import ValidationError as DjangoValidationError

# carrega as variáveis de ambiente do arquivo .env, incluindo a chave GEMINI_API_KEY necessária para autenticação com a API do Gemini
load_dotenv()

# Configura o logger para registrar erros e informações importantes durante o processamento da nota fiscal, especialmente para capturar falhas inesperadas de forma detalhada
logger = logging.getLogger(__name__)

# Esquema de dados para garantir que o gemini retorne uma estrutura consistente
class ItemNotaSchema(BaseModel):
    nome_original_nota: str = Field(description="Nome do produto exatamente como aparece ou deduzido da nota, limpo de códigos estranhos")
    quantidade: float = Field(description="Quantidade do item. Se não encontrar, use 1.0")
    unidade: str = Field(description="Unidade de medida padronizada em minúsculas: kg, g, un, ml, l. Se não encontrar, use 'un'")

class ListaItensNotaSchema(BaseModel):
    itens: list[ItemNotaSchema]


class NotaFiscalOCRService:
    def __init__(self):
        # Cache dos alimentos do banco para o RapidFuzz
        self.alimentos_db = Alimento.objects.all() 
        self.mapeamento_alimentos = {alimento.nome.upper(): alimento for alimento in self.alimentos_db}
        self.nomes_taco = list(self.mapeamento_alimentos.keys())
        
        # Inicializa o EasyOCR uma única vez na memória
        self.reader = easyocr.Reader(['pt'], gpu=False)
        
        # Inicializa o cliente Gemini para chamadas subsequentes à API, garantindo que a autenticação seja feita apenas uma vez
        self.gemini_client = genai.Client()

    def executar_pipeline_completo(self, arquivo_imagem) -> list[dict]:
        try:
            # 1. Validação nativa do Django
            ImagemNotaValidator.validar_imagem_ocr(arquivo_imagem)
            imagem_bytes = arquivo_imagem.read()

            # 2. Processamento de imagem
            img_service = ImageProcessingService()
            imagem_tratada_bytes = img_service.pipeline_processamento_imagens(imagem_bytes)

            # 3. OCR extraindo texto bruto
            resultado_ocr_bruto = self.reader.readtext(imagem_tratada_bytes, detail=0)
            texto_completo_nota = "\n".join(resultado_ocr_bruto)

            if not texto_completo_nota.strip():
                raise ParseError("Nenhum texto pôde ser extraído da imagem da nota.")

            texto_normalizado = self._normalizar_e_filtrar_texto(texto_completo_nota)

            # 4. Estruturação inteligente com Gemini
            itens_estruturados = self.estruturar_texto_com_gemini(texto_normalizado)

            # 5. Fuzzy matching com o banco TACO
            return self.sugerir_itens_para_revisao(itens_estruturados)

        except DjangoValidationError as e:
            # Captura erros de validação de arquivo e traduz para o DRF (HTTP 400)
            mensagem = e.message_dict if hasattr(e, 'message_dict') else {'file': str(e)}
            raise DRFValidationError(mensagem)
        except (cv2.error, ValueError, TypeError) as e:
            raise ParseError(f"Falha no processamento da imagem: {str(e)}")
        except RuntimeError as e:
            raise ParseError(f"Falha no motor de OCR: {str(e)}")
        except Exception as e:
            # Erros de API (ex: Gemini sem saldo ou fora do ar) são logados de forma limpa
            logger.exception("Erro inesperado no pipeline de OCR")
            raise ParseError("Erro ao processar a nota fiscal. Tente novamente.")

    def estruturar_texto_com_gemini(self, texto_nota: str) -> ListaItensNotaSchema:
        prompt = (
                "Você é um assistente especialista em compras e notas fiscais brasileiras. "
                "Analise o texto bruto extraído via OCR e identifique APENAS os alimentos e produtos comprados.\n\n"
                "Exemplos de como interpretar abreviações comuns:\n"
                "- 'IOG NAT DANONE 170G' → nome: 'Iogurte Natural Danone', quantidade: 170, unidade: 'g'\n"
                "- 'ARROZ TIO JOAO 5KG' → nome: 'Arroz Tio João', quantidade: 5, unidade: 'kg'\n"
                "- 'REFRIG COCA 2L' → nome: 'Refrigerante Coca-Cola', quantidade: 2, unidade: 'l'\n\n"
                "Ignore dados como CNPJ, valores monetários, datas e cabeçalhos."
        )

        resposta = self.gemini_client.models.generate_content(
            model='gemini-2.5-flash',
            contents=f"{prompt}\n\nTexto da nota:\n{texto_nota}",
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=ListaItensNotaSchema,
                temperature=0.1 
            ),
        )
        return resposta.parsed

    def sugerir_itens_para_revisao(self, dados_gemini: ListaItensNotaSchema) -> list[dict]:
        sugestoes = []

        for item in dados_gemini.itens:
            termo_limpo = item.nome_original_nota.upper()
            
            if not termo_limpo.strip() or len(termo_limpo) < 3:
                continue

            match = process.extractOne(termo_limpo, self.nomes_taco, scorer=fuzz.token_set_ratio)
                
            if match and match[1] >= 60: 
                nome_encontrado, score, _ = match
                alimento_db = self.mapeamento_alimentos[nome_encontrado]
                
                sugestoes.append({
                    "nome_original_nota": item.nome_original_nota,
                    "quantidade": item.quantidade,
                    "unidade": item.unidade,
                    "score": round(score, 2),
                    "alimento_sugerido": {
                        "id": alimento_db.id,
                        "nome": alimento_db.nome,
                    },
                })
                
        return sugestoes
    

    def _normalizar_e_filtrar_texto(self, texto_bruto: str) -> str:
        # Expande abreviacoes comuns para melhorar a correspondência, e filtra linhas irrelevantes
        linhas_tratadas = []
        
        for linha in texto_bruto.split("\n"):
            linha_limpa = linha.strip()
            
            # Ignora linhas vazias ou que começam com números/caracteres especiais (código de barras, etc)
            if not linha_limpa or re.match(r'^[\d\W_]', linha_limpa):
                continue
                
            linhas_tratadas.append(expandir_abreviacoes(linha_limpa))
        
        texto_normalizado = "\n".join(linhas_tratadas)
        
        if not texto_normalizado.strip():
            raise ParseError("Após a filtragem, nenhuma linha de produto válida restou.")
            
        return texto_normalizado