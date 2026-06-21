import cv2
import numpy as np

class ImageProcessingService:
    # Etapas: 
    # 1) Alinhamento e rotação
    # 2) Remoção de sombras e uniformização
    # 3) Aplicação de CLAHE para melhorar contraste
    # 4) Retorno da imagem processada em bytes para OCR

    # Converte bytes de imagem para formato OpenCV, e vice-versa
    @staticmethod
    def bytes_to_cv2(imagem_bytes: bytes):
        nparr = np.frombuffer(imagem_bytes, np.uint8)
        return cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    @staticmethod
    def cv2_to_bytes(imagem_cv2) -> bytes:
        _, buffer = cv2.imencode('.jpg', imagem_cv2)
        return buffer.tobytes()

    # funcão para alinhar e rotacionar a imagem usando detecção de bordas e cálculo do ângulo de rotação
    def alinhar_e_rotacionar(self, imagem):
        # Convertendo para escala de cinza e invertendo para destacar as bordas
        cinza = cv2.cvtColor(imagem, cv2.COLOR_BGR2GRAY)
        cinza = cv2.bitwise_not(cinza)

        # Resize para acelerar o processamento de detecção de bordas, mantendo a proporção
        escala = 0.25
        pequena = cv2.resize(cinza, None, fx=escala, fy=escala, interpolation=cv2.INTER_AREA)

        # Encontrando as coordenadas dos pixels não pretos para calcular o ângulo de rotação
        coordenadas = np.column_stack(np.where(pequena > 0))

        # Se a imagem reduzida não tiver nenhum pixel claro, não há o que alinhar —
        # evita que minAreaRect quebre com um array vazio
        if len(coordenadas) == 0:
            return imagem

        # Calculando o ângulo de rotação usando a caixa delimitadora mínima
        angulo = cv2.minAreaRect(coordenadas)[-1]

        # O OpenCV retorna o ângulo em um intervalo que pode ser confuso, então ajustamos para obter o ângulo real de rotação
        if angulo < -45:
            angulo = -(90 + angulo)
        else:
            angulo = -angulo

        # Se o ângulo for muito pequeno, consideramos que a imagem já está alinhada e não aplicamos rotação
        if abs(angulo) < 0.5:
            return imagem

        # Rotacionando a imagem original (não a reduzida) para corrigir a inclinação,
        # usando o centro da imagem como ponto de rotação
        (h, w) = imagem.shape[:2]
        centro = (w // 2, h // 2)
        matriz_rotacao = cv2.getRotationMatrix2D(centro, angulo, 1.0)

        # Aplicando a rotação com interpolação bicúbica para preservar a qualidade da imagem, e usando bordas replicadas para evitar artefatos
        imagem_rotacionada = cv2.warpAffine(
            imagem, matriz_rotacao, (w, h),
            flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE
        )
        return imagem_rotacionada

    def remover_sombras_e_uniformizar(self, imagem_cinza):
        h, w = imagem_cinza.shape
        tamanho_kernel = max(15, (min(h, w) // 20) | 1)  # Nucleo proporcional ao tamanho da imagem, garantindo que seja ímpar para o medianBlur

        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (tamanho_kernel, tamanho_kernel))
        fundo = cv2.morphologyEx(imagem_cinza, cv2.MORPH_DILATE, kernel)
        fundo = cv2.medianBlur(fundo, tamanho_kernel if tamanho_kernel % 2 == 1 else tamanho_kernel + 1)

        imagem_sem_sombra = cv2.divide(imagem_cinza, fundo, scale=255)
        return imagem_sem_sombra

    def aplicar_clahe(self, imagem_cinza):
        # clahe = cv2.createCLAHE(clipLimit=1.5, tileGridSize=(4, 4))
        # img_clahe = clahe.apply(imagem_cinza)
        # return img_clahe
        return imagem_cinza  # --- CLAHE DESATIVADO

    # função principal que executa todo o pipeline de processamento de imagem, desde a conversão dos bytes até o retorno dos bytes processados
    def pipeline_processamento_imagens(self, imagem_bytes: bytes) -> bytes:

        img = self.bytes_to_cv2(imagem_bytes)
        
        img_alinhada = self.alinhar_e_rotacionar(img)
        
        img_cinza = cv2.cvtColor(img_alinhada, cv2.COLOR_BGR2GRAY)
        
        img_sem_sombras = self.remover_sombras_e_uniformizar(img_cinza)
        
        img_final = self.aplicar_clahe(img_sem_sombras)
        
        return self.cv2_to_bytes(img_final)