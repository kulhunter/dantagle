# Dan Tagle · Laboratorio de canciones originales

**Estado: código experimental, sin ventas ni despliegue.** La demo oficial de HeartMuLa respondió el 30-12-2026 con una muestra de 35 segundos en español a través de su API propia. Esto no valida los pesos OSS ni canciones completas. La interfaz pública de ACE-Step no habilitó el botón de generación en aquella sesión. No se ha medido todavía la calidad o la duración de una canción de dos minutos en un Space propio.

## Objetivo

Comparar HeartMuLa OSS y ACE-Step v1.5 usando la misma letra original ficticia. Primero, generar 30 s en cada motor; después, una versión de 120 s cuando la cuota lo permita. Medir tiempo total (incluida cola), duración real, y escuchar dicción, correspondencia de letra y musicalidad. Sin cobros, sin uso de APIs comerciales no autorizadas, sin automatizar el uso de demos ajenas. Los créditos y cuotas gratuitos no constituyen capacidad de servicio garantizada.

## Infraestructura sin suscripciones

- GitHub: código, no procesamiento GPU ni datos de pedidos.
- Hugging Face: un Space por motor; crear solo cuando la interfaz confirme hardware ZeroGPU a coste cero. Las cuentas gratuitas elegibles requieren correo verificado y más de 30 días de antigüedad (documentación: https://huggingface.co/docs/hub/spaces-zerogpu). La cuota diaria publicada para una cuenta gratuita es 5 minutos de GPU, no cinco minutos de canción ni garantía de atención de pedidos; la duración de reserva también puede limitar ejecuciones.
- Cloudflare Pages/Workers y R2: etapa posterior para web, cola y almacenamiento privado, previa validación del plan, condiciones, costes y capacidad. Flow se integra únicamente después de comprobar un circuito de entrega real y fiabilidad. No habilitar venta en esta rama.

## HeartMuLa OSS: Space propio

En https://huggingface.co/new-space, seleccionar Gradio + ZeroGPU sin cargo, si aparece. Elegir nombre `cancion-heartmula` y subir únicamente `heartmula-space/README.md`, `requirements.txt`, `app.py` a la raíz del Space. En Settings > Variables and secrets, definir secret `LAB_KEY` con valor aleatorio y fuerte. La aplicación rechaza llamadas antes de reservar GPU si la clave falta o es errónea. El servidor descarga checkpoints oficiales de HeartMuLa; no hay que copiarlos a GitHub. Guardar el token de HF solamente como secret privado. Verificar que el Space construya y cargue sin errores, sin usar hardware de pago.

El wrapper desactiva la llamada upstream a `torch.compile` porque ZeroGPU no admite esa optimización. Usa carga diferida para liberar modelos y guarda WAV de forma temporal. El tiempo de primera carga puede exceder la reserva: si ocurre, documentar la limitación, no relanzar indiscriminadamente ni intentar eludir cuotas. No introducir datos reales en un Space público.

## ACE-Step: motor independiente

Duplicar https://huggingface.co/spaces/ACE-Music/Ace-Step-v1.5 en tu propia cuenta, seleccionando hardware ZeroGPU gratuito cuando esté disponible. Utilizar exclusivamente generación de texto a música (Custom, letra propia), sin audio de referencia. Verificar licencia de versiones y pesos concretos utilizados antes de venta. Código upstream https://github.com/ACE-Music/ACE-Step-1.5 (MIT); referencia de GPU https://github.com/ACE-Music/ACE-Step-1.5/blob/main/docs/en/GPU_COMPATIBILITY.md. Para adaptar la interfaz, conservar el código de origen y su licencia/notices al duplicar.

No asumir que el endpoint del Space coincida con un nombre o lista de parámetros histórica: usa `--inspect`, fijar exactamente su API activa y preparar un JSON de argumentos propios. Los valores `$LYRICS`, `$CAPTION`, `$TAGS`, `$SECONDS` se sustituyen por el mismo caso de prueba. Por ejemplo, si el esquema del endpoint expone `lyrics` y `duration`, el JSON incluye `"lyrics": "$LYRICS"` y `"duration": "$SECONDS"`, además de los demás parámetros obligatorios comprobados. No usar esos nombres sin validar el esquema real.

## Prueba reproducible

Instalar `requirements.txt` en un entorno de pruebas (solo cliente ligero, no modelos). Variables de entorno `HF_TOKEN` (token de lectura restringido a los Spaces que se necesitan) y `LAB_KEY` (para el Space HeartMuLa). Nunca compartir tokens por chat, ni subirlos a GitHub. No usar la cuenta de clientes ni cuentas adicionales para ampliar cuotas.

```bash
python -m unittest -v benchmark_test.py
python benchmark.py --engine heartmula --owner TU_USUARIO --space TU_USUARIO/cancion-heartmula --inspect
python benchmark.py --engine heartmula --owner TU_USUARIO --space TU_USUARIO/cancion-heartmula --seconds 30
python benchmark.py --engine ace --owner TU_USUARIO --space TU_USUARIO/cancion-ace --inspect
# Solo después de inspeccionar el schema, pasar el endpoint y JSON verificados.
python benchmark.py --engine ace --owner TU_USUARIO --space TU_USUARIO/cancion-ace --seconds 30 --api-name /ENDPOINT_VERIFICADO --parameters private-arguments.json
```

No hay reintentos automáticos. Los resultados quedan localmente en `results/` (ignorado por Git). Instalar FFmpeg/ffprobe solo si se necesitan medir formatos no-WAV. `report.json` no contiene claves, letra ni información de clientes; guarda tamaño, duración y tiempo; la evaluación humana queda aún sin puntuar.

## Puerta de lanzamiento

1. Dos canciones realmente originales, con voz inteligible en español, duración medida de al menos 110 s para un límite solicitado de 120 s, sin anomalías evidentes.
2. Medir al menos cinco ejecuciones individuales en días de cuota suficiente; verificar capacidad de entrega, coste real, licencias de todos los modelos/dependencias y autorización de alojamiento comercial.
3. Proteger pedidos y audios en almacenamiento privado con enlaces temporales; no dejar datos de clientes en Spaces públicos.
4. Integrar cola idempotente, webhook de Flow verificado, gestión de fallos/reembolso, correo de entrega y pruebas móviles. Mantener ventas desactivadas hasta superar todo lo anterior.

Documentación: https://huggingface.co/docs/hub/spaces-api-endpoints y https://huggingface.co/docs/hub/spaces-overview.
