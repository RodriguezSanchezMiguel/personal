import cv2 as capturar
import mediapipe as mp
import os
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

class captura:
    def ccd(self):
        # Detectar dinámicamente la ubicación del archivo .task
        ruta_actual = os.path.dirname(os.path.abspath(__file__))
        ruta_modelo = os.path.join(ruta_actual, 'hand_landmarker.task')
        
        # Cargar tus 21 imágenes reales con extensión .jpg
        imagenes_gestos = []

        for i in range(21):
            ruta_img = os.path.join(ruta_actual, 'imagenes', f'{i}.jpg')
            img_cargada = capturar.imread(ruta_img)
            imagenes_gestos.append(img_cargada)


        # Configuración moderna de MediaPipe para Python 3.13
        base_options = python.BaseOptions(model_asset_path=ruta_modelo)
        options = vision.HandLandmarkerOptions(
            base_options=base_options,
            num_hands=2,
            min_hand_detection_confidence=0.7,
            min_hand_presence_confidence=0.7
        )
        detector = vision.HandLandmarker.create_from_options(options)

        cap = capturar.VideoCapture(0)
        
        ret, frame1 = cap.read()
        ret, frame2 = cap.read()

        while cap.isOpened():

            # Detectar las manos con la API moderna
            rgb = capturar.cvtColor(frame1, capturar.COLOR_BGR2RGB)
            mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
            resultado = detector.detect(mp_image)

            # Variables de control para el cuadro actual
            mano_detectada = False
            indice_imagen = 20  # Cambiado por defecto a la última imagen para que sirva de base
            
            # Contar cuántas manos hay en la pantalla
            numero_de_manos = 0
            if resultado.hand_landmarks:
                numero_de_manos = len(resultado.hand_landmarks)

            # Dibujar los puntos si encuentra manos
            if resultado.hand_landmarks:
                mano_detectada = True
                
                for mano_objeto in resultado.hand_landmarks:
                    pts = mano_objeto

                    for punto in pts:
                        # Convertir coordenadas normalizadas a píxeles
                        h, w, _ = frame1.shape
                        cx, cy = int(punto.x * w), int(punto.y * h)
                        capturar.circle(frame1, (cx, cy), 5, (255, 0, 0), -1)
                        
                    # LÓGICA DE DETECCIÓN DE DEDOS DIRECTA (Sin variables vacías)
                    indice_arriba = pts[8].y < pts[6].y
                    medio_arriba = pts[12].y < pts[10].y
                    anular_arriba = pts[16].y < pts[14].y
                    menique_arriba = pts[20].y < pts[18].y
                    pulgar_arriba = pts[4].y < pts[5].y
                    indice_acostado = pts[8].y > pts[6].y

                    # EVALUACIÓN DE LOS GESTOS EXACTOS DE TUS MEMES:

                    # 1. IMAGEN 2: Manos juntas (El usuario debe meter las DOS manos a la pantalla)
                    if numero_de_manos == 2:
                        indice_imagen = 2

                    # 2. EVALUACIÓN CUANDO LOS DEDOS LARGOS ESTÁN ABIERTOS
                    elif indice_arriba or medio_arriba or anular_arriba or menique_arriba:
                        
                        # Obtener las coordenadas del centro de la mano usando el nudillo medio (punto 9)
                        posicion_x = pts[9].x
                        posicion_y = pts[9].y

                        distancia_x_apuntar = abs(pts[8].x - pts[5].x)
                        distancia_y_apuntar = abs(pts[8].y - pts[5].y)
                        
                        if distancia_x_apuntar < 0.05 and distancia_y_apuntar < 0.06 and not medio_arriba and not anular_arriba and not menique_arriba:
                            indice_imagen = 4

                        # IMAGEN 1: Mano abierta en la cara/boca (5 dedos arriba y ubicada en el centro del rostro)
                        elif pulgar_arriba and indice_arriba and medio_arriba and anular_arriba and menique_arriba and (0.32 < posicion_x < 0.68) and (0.42 < posicion_y < 0.72):
                            indice_imagen = 1

                        # IMAGEN 7: Signo de Amor y Paz (Solo Índice y Medio arriba)
                        elif indice_arriba and medio_arriba and not anular_arriba and not menique_arriba:
                            indice_imagen = 7

                        # IMAGEN 8: Shaka / Rock (Pulgar/Índice y Meñique abiertos, los del centro abajo)
                        elif menique_arriba and not medio_arriba and not anular_arriba:
                            if indice_arriba or pulgar_arriba:
                                indice_imagen = 8

                        # IMAGEN 6: Solo el dedo Medio arriba
                        elif medio_arriba and not indice_arriba and not anular_arriba and not menique_arriba:
                            indice_imagen = 6
                            
                        # IMAGEN 9: Pulgar arriba e índice acostado
                        elif pulgar_arriba and indice_acostado:
                            indice_imagen = 9
                            
                        # IMAGEN 10: Solo el Pulgar extendido pero dedos largos abajo
                        elif pulgar_arriba and not indice_arriba and not medio_arriba and not anular_arriba and not menique_arriba:
                            indice_imagen = 10
                        
                        # IMAGEN 11: Solo índice arriba y mano pegada al borde superior
                        elif indice_arriba and not medio_arriba and posicion_y < 0.3:
                            indice_imagen = 11
                            
                        # IMAGEN 12: Mano abierta en la parte alta de la pantalla
                        elif pulgar_arriba and indice_arriba and medio_arriba and posicion_y < 0.3:
                            indice_imagen = 12
                            
                        # IMAGEN 13: Gesto de Pistola (Pulgar e Índice arriba, los demás cerrados)
                        elif pulgar_arriba and indice_arriba and not medio_arriba and not anular_arriba and not menique_arriba:
                            indice_imagen = 13
                            
                        # IMAGEN 14: Índice apuntando hacia la izquierda (X de la punta menor que su base)
                        elif pts[8].x < pts[5].x and indice_arriba and not medio_arriba:
                            indice_imagen = 14
                            
                        # IMAGEN 15: Mano abierta en la esquina derecha de la pantalla
                        elif pulgar_arriba and indice_arriba and medio_arriba and posicion_x > 0.7:
                            indice_imagen = 15
                            
                        # IMAGEN 16: Índice arriba genérico
                        elif indice_arriba and not medio_arriba:
                            indice_imagen = 16
                            
                        # IMAGEN 17: Dos dedos arriba pegados a los ojos (Índice y Medio arriba y posicionados alto)
                        elif indice_arriba and medio_arriba and posicion_y < 0.4:
                            indice_imagen = 17
                            
                        # IMAGEN 18: Mano abierta en la parte baja de la pantalla (cerca del cuello)
                        elif pulgar_arriba and indice_arriba and medio_arriba and posicion_y > 0.7:
                            indice_imagen = 18
                            
                        # IMAGEN 19: Tres dedos arriba (Índice, Medio y Anular)
                        elif indice_arriba and medio_arriba and anular_arriba and not menique_arriba:
                            indice_imagen = 19

                    # 3. EVALUACIÓN CUANDO LOS DEDOS LARGOS ESTÁN CERRADOS (Like, Puños y Golpe)
                    else:
                        # IMAGEN 3: Pulgar Arriba / Like 
                        if pulgar_arriba and (pts[4].y < pts[5].y - 0.05):
                            indice_imagen = 3
                        
                        else:
                            # Calcular la escala vertical del puño (Muñeca punto 0 a Nudillo Medio punto 9)
                            escala_del_puno = abs(pts[0].y - pts[9].y)

                            if escala_del_puno < 0.15:
                                indice_imagen = 5
                                
                            # IMAGEN 0: Puño cerrado en posición estándar normal de fuerza
                            else:
                                indice_imagen = 0


            # SUPERPONER LA IMAGEN EN LA PANTALLA
            if mano_detectada and 0 <= indice_imagen < len(imagenes_gestos):
                imagen_a_mostrar = imagenes_gestos[indice_imagen]
                
                if imagen_a_mostrar is not None:
                    # Ajustar la foto del gatito a un tamaño cómodo de 180x180 píxeles
                    img_resized = capturar.resize(imagen_a_mostrar, (180, 180))
                    
                    # Insertar la imagen en la esquina superior izquierda
                    frame1[10:190, 10:190] = img_resized


            # Detectar movimiento
            diff = capturar.absdiff(frame1, frame2)
            gray = capturar.cvtColor(diff, capturar.COLOR_BGR2GRAY)
            blur = capturar.GaussianBlur(gray, (5,5), 0)
            _, thresh = capturar.threshold(
                blur, 20, 255, capturar.WORKSPACE_DEFAULT if hasattr(capturar, 'WORKSPACE_DEFAULT') else capturar.THRESH_BINARY
            )

            contours, _ = capturar.findContours(
                thresh,
                capturar.RETR_TREE,
                capturar.CHAIN_APPROX_SIMPLE
            )
            
            for contour in contours:
                if capturar.contourArea(contour) < 500:
                    continue

                (x, y, w, h) = capturar.boundingRect(contour)

                capturar.rectangle(frame1, (x, y), (x+w, y+h), (0, 255, 0), 2)

            # Mostrar cámara (Corregido: fuera del bucle de movimiento y separado)
            capturar.imshow("Imita al Gatito - Juego de Gestos", frame1)

            frame1 = frame2
            ret, frame2 = cap.read()
                
            if capturar.waitKey(10) == ord('f'):
                break
                
        cap.release()
        capturar.destroyAllWindows()
            
objetodeclase = captura()
objetodeclase.ccd()
