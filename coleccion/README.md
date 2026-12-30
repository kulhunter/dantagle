# Colección digital: cuento, tablero, citas
Tres URLs independientes con constructor, demo, vista previa y entrega mediante la API de checkout de Dan Tagle. El PDF se genera íntegramente en el navegador (jsPDF ya presente en el repositorio); no se necesita un servicio de generación ni guardar PDFs con nombres privados. No se habilita compra si la API no devuelve precio y producto exactos. En la versión pública, solo el ejemplo permite descargar el PDF sin pago; para la edición personalizada el botón se muestra al abrir el enlace pagado. Como toda aplicación estática, un usuario técnicamente avanzado puede inspeccionar el código y generar un PDF localmente; el enlace alojado privado se genera solamente tras confirmar Flow en el servidor.

Precios: cuento $12.990, tablero $14.990, citas $9.990. Cada compra es digital y no incluye impresión física. La generación es procedimental, no llama a servicios de IA. Citas registra el progreso localmente por enlace y navegador; no sincroniza entre dispositivos.

## Despliegue
El Worker existente debe actualizarse con workers/dantagle-checkout/worker-dashboard.mjs (o desplegar index.mjs con Wrangler). Conservar DB, rate limits, secrets, rutas y variables actuales. Las tres rutas se agregan al catálogo de venta explícito sin modificar los precios ni el esquema de datos de los demás productos. El cliente comprueba /api/checkout/v1/config y queda en demo si el Worker sigue en la versión anterior.

Pruebas:
- node --test coleccion/model.test.mjs
- node --test --test-name-pattern='collection|digital experiences|production only|fail closed' workers/dantagle-checkout/test.mjs

No ejecutar compras reales para probar: se puede usar el simulador del test o la cuenta de sandbox autorizada.
