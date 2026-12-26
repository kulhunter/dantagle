# Cotizador para instaladores de aire acondicionado (Chile)

Ruta prevista: `/cotizaciones/`. Editor sin dependencias, servido como sitio estático. Trabaja en CLP, con alcance técnico editable, precios unitarios netos, descuento, IVA general opcional, ítems fuera del total, logo local, resumen para pegar en WhatsApp e impresión nativa A4. No existe servicio de envío, persistencia, checkout, ni validación técnica de la instalación.

El descuento se resta del subtotal y el IVA se calcula sobre el resultado. Se redondea cada importe, el descuento y el impuesto a pesos completos. Si activas IVA, los opcionales muestran el precio neto por separado. Consulta la [tasa general del SII](https://www.sii.cl/preguntas_frecuentes/impuestos_mensuales/001_130_0572.htm). El usuario decide si corresponde aplicarlo; no es una boleta ni factura y no determina obligaciones tributarias.

Se evaluó [SimplyInvoice](https://github.com/SimplyInvoice/SimplyInvoice) (MIT). Su exportación mediante jsPDF no era necesaria: la impresión nativa conserva texto seleccionable, tablas y saltos de página sin CDN. No se copió código o assets externos.

**Hipótesis comercial, no precio publicado:** el generador genérico ya existe gratis. Probar $9.990 CLP por un pack para instaladores con formatos de visita, alcance reutilizable y plantilla editable de entrega. Comparar contra $14.990 CLP solo después de observar instalaciones reales y validar que se reutiliza semanalmente. La herramienta actual no promete venta ni cobra.

Sirve el directorio padre por HTTP (p. ej. `python3 -m http.server 8000`) y abre `http://localhost:8000/cotizaciones/`.

## Importar datos de previsita

Pega el mensaje completo generado por `/previsita-aire-acondicionado/`. Se reconocen solo su formato y sus opciones; solo se completan campos vacíos de comuna, equipo y acceso. No se importan precios, datos de contacto, recorrido como cañería incluida ni notas libres. Los filtros descartan ejemplos comunes de datos sensibles, no sustituyen la revisión del instalador. El importador no lee el portapapeles por sí solo, no guarda la ficha ni solicita red.

Pruebas: `node --test cotizaciones/previsit.test.mjs`. Con Playwright instalado y el sitio servido en localhost:8911, ejecuta `node cotizaciones/previsit.browser.cjs` (también acepta `DAN_TEST_URL`, `DAN_PLAYWRIGHT` y `DAN_CHROMIUM`).
