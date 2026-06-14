import os
import cv2
from django.test import TestCase
from apps.armazenamentos.services.image_processing import ImageProcessingService

class TestNotaFiscalProcessorVisual(TestCase):
    def test_visual_passo_a_passo(self):
        diretorio_atual = os.path.dirname(os.path.abspath(__file__))
        
        imagem_entrada = os.path.join(diretorio_atual, "fixtures", "test_image2.jpg")
        pasta_resultados = os.path.join(diretorio_atual, "fixtures", "results")

        if not os.path.exists(imagem_entrada):
            self.fail(f"Imagem de teste não encontrada em: {imagem_entrada}")

        os.makedirs(pasta_resultados, exist_ok=True)
        
        print("\nCarregando imagem...")
        processor = ImageProcessingService()
        
        with open(imagem_entrada, "rb") as f:
            img_bytes = f.read()
        img_original = processor.bytes_to_cv2(img_bytes)
        
        print("[Passo 1/4] Alinhando e rotacionando...")
        img_alinhada = processor.alinhar_e_rotacionar(img_original)
        cv2.imwrite(os.path.join(pasta_resultados, "01_img_alinhada.jpg"), img_alinhada)
        
        print("[Passo 2/4] Convertendo para escala de cinza...")
        img_cinza = cv2.cvtColor(img_alinhada, cv2.COLOR_BGR2GRAY)
        cv2.imwrite(os.path.join(pasta_resultados, "02_img_cinza.jpg"), img_cinza)
        
        print("[Passo 3/4] Removendo sombras...")
        img_sem_sombras = processor.remover_sombras_e_uniformizar(img_cinza)
        cv2.imwrite(os.path.join(pasta_resultados, "03_img_sem_sombras.jpg"), img_sem_sombras)
        
        print("[Passo 4/4] Aplicando CLAHE...")
        img_final = processor.aplicar_clahe(img_sem_sombras)
        cv2.imwrite(os.path.join(pasta_resultados, "04_resultado_final_clahe.jpg"), img_final)

        print(f"\nImagens salvas com sucesso em: {pasta_resultados}")