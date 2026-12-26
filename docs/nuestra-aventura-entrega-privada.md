# Nuestra aventura: entrega privada v2

El producto nuevo `aventura-jugable` tiene pedidos separados dentro de la sesión del comprador y no modifica pedidos ni enlaces del producto anterior `aventura`. La personalización pasa al Worker con `version: 2`: dos avatares, tres recuerdos con fotos JPEG opcionales, tres preguntas, carta y sorpresa. El servidor conserva su precio fijo y aplica los límites de la versión; no acepta precios del navegador. Se mantiene desactivada la creación de pedidos v2 por defecto.

- Página de quien recibe: `/aventura/regalo/#regalo=…`. El identificador va en el fragmento y solo llega al API en el cuerpo de una solicitud del mismo origen. No se usa una cuenta de compra. No tiene analítica ni datos personales en la vista compartida, y el API no almacena en caché.
- Regreso de quien compra: `/aventura/crear/#pago`. El creador nuevo solo ofrece activación de prueba si el Worker confirma que está habilitada en Sandbox. En el retorno permite consultar, recuperar y copiar el enlace. No apuntar embudos pagados a esta rama.
- Prueba local: `node aventura/regalo/delivery.browser.test.mjs` después de instalar Playwright en `experiencias/`. Usa el Worker real, base SQLite aislada y **Flow simulado**, con una historia ficticia que se abre y termina en otro contexto de navegador sin sesión de compra. Verifica que no se expone la personalización antes del pago, que la foto y la carta se conservan, que responder no envía datos y que revocar deja el enlace inutilizable.

## Antes de habilitar un pago

1. Probar la interfaz de activación en el Worker aislado, incluidos recuperación, reintento, cancelación y confirmación duplicada. En producción no se muestra el pago de prueba.
2. Verificar acceso al [Sandbox documentado por Flow](https://developers.flow.cl/docs/quick-start). El 26 de diciembre, solicitudes anónimas tanto al endpoint de creación como al de estado respondieron `302` hacia el sitio público de Flow, sin API JSON. No asumir un error de claves, no reenviar solicitudes firmadas tras una redirección y no sustituir el Sandbox por producción.
3. Hacer una compra ficticia en el Sandbox con un Worker y almacenamiento aislados. Comprobar el callback verificado, el enlace entregado, la recuperación y el uso en Safari de iPhone y dentro del navegador de WhatsApp, sin sesión del comprador. El navegador de las pruebas automatizadas es Chromium, no un teléfono físico.
