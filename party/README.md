# Experiencias de celebración
Cuatro productos independientes con pago único y entrega digital de enlace privado + PDF en papel Carta:
- /cumplequiz/ ($7.990 CLP): 10 preguntas personalizadas, juego por turnos, ranking local y solucionario.
- /bingoboda/ ($9.990 CLP): 2–60 cartones 5×5 sin duplicados dentro de la edición, 40 fichas, anunciador y verificador de línea. Los invitados deben elegir numeración asignada y marcar el anuncio manualmente; no hay sincronización remota.
- /evento/ ($6.990 CLP): invitación interactiva + cuenta regresiva en hora de Santiago, calendario .ics y preparación de respuesta por WhatsApp. No se guarda la asistencia en ningún servidor ni se envía automáticamente.
- /tesoro/ ($9.990 CLP): seis pistas, rutas a partir de 12 lugares seguros, modo virtual y físico, ayudas y códigos imprimibles para esconder (requiere supervisión de menores).

El archivo model.mjs exporta PRODUCTS y validateParty(product,v); no depende del navegador. El checkout debe agregar cada producto al catálogo explícito con los precios anteriores, delivery: "experience+pdf" y la validación validateParty. app.mjs consulta precio/producto exactos en /api/checkout/v1/config; bloquea pago si aún no está habilitado. La edición personalizada se abre tras confirmar el pago en el Worker mediante el hash de regalo. Los PDF se generan en el navegador con jsPDF incluido en Rompehielo. Las vistas previas gratuitas tienen contenido generado localmente: un usuario avanzado puede recrear el contenido inspeccionando el código. No se cobran créditos IA ni se usa un servicio externo para generación.

## Pruebas
node --test party/model.test.mjs (6 grupos, incluye 9.000 cartones únicos dentro de sus respectivas ediciones). La prueba Playwright node party/browser.mjs necesita servidor HTTP local (DANTAGLE_TEST_URL), navegador Chromium disponible y Playwright instalado en experiencias/. Siempre simula la API de pago, sin cobros reales. PDFs de ejemplo generados e inspeccionados en Node usando el jsPDF local.
