# Ficha de previsita para cotizar aire acondicionado

Ruta estática: `/previsita-aire-acondicionado/`. Formulario local para clientes antes de contactar a un instalador. No se guardan respuestas, no se cargan fotos y no se realiza envío ni agenda desde la página. La descarga es un TXT UTF-8 generado localmente y el botón de WhatsApp copia texto al portapapeles sin navegar a otro servicio. No valida la instalación ni promete un precio.

HTML, CSS y JavaScript escritos para dantagle.cl; no incluye componentes, imágenes ni fuentes de terceros. Se cotejó la API nativa de objetos URL y Blob en [MDN](https://developer.mozilla.org/es/docs/Web/API/URL/createObjectURL_static); no se vendorizó código. El estilo recoge colores y tipografía del cotizador hermano del mismo repositorio.

Prueba local: en la raíz ejecuta `python3 -m http.server 8000` y abre `http://localhost:8000/previsita-aire-acondicionado/`.
