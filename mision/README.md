# MISIÓN · Producto de Dantagle.cl

Experiencia original para crear una aventura personalizada. HTML/CSS/JS, compatible con sitios estáticos. Se ha construido de forma independiente del videojuego Tikk y de otros productos comerciales.

## Prueba

Desde la raíz del repositorio: `python3 -m http.server 8000` y abrir `/mision/`. No requiere SDK, servicios de terceros, registro o API.

- Flujo de cinco pasos, edición, guardado local, carga y cambio de foto, exportación/importación de borradores.
- Demo autónoma, tres momentos interactivos: luces, pregunta personal, constelación y mensaje final.
- Vista previa personalizada y pantalla de activación comercial.
- Los textos y fotos están guardados en el dispositivo; se recomienda no guardar información sensible. El archivo JSON exportado contiene dichos datos sin cifrar.
- Los eventos de análisis disponibles se emiten como `mision:analytics`, sin PII, y no se transmiten a terceros. Para GA4/Meta conectar solo tras consentimiento aplicable.
- **La activación comercial no está habilitada.** No se realiza cobro ni se promete que haya enlaces compartibles. US$19,90 es un precio propuesto.

## Integración comercial pendiente

Mantener el editor como interfaz previa al pago. Un servicio de confianza debe recibir el borrador mediante HTTPS, almacenar los datos privados, crear el pedido con importe fijado en el servidor y devolver una URL de checkout. El servidor debe validar notificaciones firmadas/verificar el pago y correlacionar pedido, moneda e importe, con idempotencia. Solo entonces generar un ID aleatorio, enlace privado, vista de destinatario y QR. No introducir credenciales en este repositorio público ni usar el retorno del navegador como prueba de pago. Agregar gestión de borradores, vencimiento, retirada y borrado de datos, envío de recibo y gestión de reembolsos. La tienda comercial debe alojarse en un hosting que permita comercio electrónico.

## Recursos

Arte original generado para MISIÓN. Fuentes DM Sans y Fraunces bajo SIL Open Font License (archivos de licencia en assets). No depende de código, marca o diseños de otros videojuegos.

## Activación y Flow
El flujo de compra se conecta a /api/checkout/v1, servido por el Worker del repositorio en workers/dantagle-checkout. Precio fijo $19.900 CLP, pago único, enlace de regalo durante 12 meses. La interfaz consulta disponibilidad antes de ofrecer el pago; si faltan credenciales, base de datos, modo o la habilitación, la demo permanece gratuita. El comprador recupera el enlace con su código privado. La integración requiere configurar y probar el Worker.
