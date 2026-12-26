# Ficha de previsita para cotizar aire acondicionado

Ruta estática: `/previsita-aire-acondicionado/`. Formulario local para clientes antes de contactar a un instalador. No se guardan respuestas, no se cargan fotos y no se realiza envío ni agenda desde la página. La descarga es un TXT UTF-8 generado localmente y el botón de WhatsApp copia texto al portapapeles sin navegar a otro servicio. No valida la instalación ni promete un precio.

HTML, CSS y JavaScript escritos para dantagle.cl; no incluye componentes, imágenes ni fuentes de terceros. Se cotejó la API nativa de objetos URL y Blob en [MDN](https://developer.mozilla.org/es/docs/Web/API/URL/createObjectURL_static); no se vendorizó código. El estilo recoge colores y tipografía del cotizador hermano del mismo repositorio.

Prueba local: en la raíz ejecuta `python3 -m http.server 8000` y abre `http://localhost:8000/previsita-aire-acondicionado/`.

La sugerencia se ajusta al recorrido, acceso, alimentación eléctrica y preferencia de visita declarados. No diagnostica ni decide si una visita es obligatoria; solo ayuda a saber qué conversar con el técnico. La recomendación no se guarda ni se añade al texto que se comparte.

Prueba funcional (reutiliza Playwright de Experiencias): `npm install --prefix experiencias`, `(cd experiencias && npx playwright install chromium)`, `node previsita-aire-acondicionado/browser.test.mjs`. Incluye escritorio y vistas emuladas de iPhone 13 y SE.
Para repetirla después de publicar, anteponer `SITE_ORIGIN=https://dantagle.cl` al comando `node`. Los assets de la ficha llevan una versión en la URL para evitar que Cloudflare mezcle el HTML nuevo con JavaScript o CSS anteriores.
