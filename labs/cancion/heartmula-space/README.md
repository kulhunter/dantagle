---
title: Dan Tagle Cancion Lab
emoji: 🎧
colorFrom: indigo
colorTo: pink
sdk: gradio
sdk_version: 6.2.0
python_version: '3.11'
app_file: app.py
pinned: false
---

# Laboratorio HeartMuLa

Prototipo de generación de canciones originales utilizando los pesos públicos de HeartMuLa OSS y HeartCodec, no la API de su demo comercial. Requiere hardware ZeroGPU (si la cuenta es elegible) o una GPU CUDA compatible. **No seleccionar hardware de pago.** Configurar `LAB_KEY` como secret de Space, con una clave larga aleatoria; sin esa variable el modelo no acepta solicitudes. El Space funciona exclusivamente para pruebas controladas. No introducir nombres, fotografías ni historias de clientes. Los archivos de audio de un Space público pueden quedar accesibles temporalmente; no sirve aún para producción.

API: `/generate_song`, parámetros: letra (texto), etiquetas (texto), límite de duración en segundos (30, 60 o 120), clave del laboratorio. Devuelve WAV y tiempo de inferencia. Necesita comprobar compilación, carga de checkpoints, latencia, duración real, dicción y calidad antes de cualquier lanzamiento. No se ha ejecutado aún con GPU propia.

Upstream: https://github.com/HeartMuLa/heartlib (Apache 2.0); pesos y codecs https://huggingface.co/HeartMuLa. Revisar las condiciones de los servicios de hosting por separado. No usar la demo pública como backend comercial.
