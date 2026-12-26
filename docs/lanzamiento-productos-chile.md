# Lanzamiento de productos para Chile · noche del 25 al 26 de diciembre de 2026

Objetivo: sacar herramientas que una persona pueda usar hoy y validar una mejora pagada específica. No contar navegación ni pagos de prueba como ventas; no publicar anuncios. Proyecto: `kulhunter/dantagle`; Tikk queda fuera.

## Qué validar y cómo medirlo

| Ruta | Usuario e intención de búsqueda | V1 y prueba comercial |
| --- | --- | --- |
| `/cotizaciones/` | Técnico de climatización; “plantilla presupuesto instalación aire acondicionado Chile”, “checklist visita técnica aire acondicionado” | Ficha previa y cotización sin cuenta. Validar si reduce preguntas y visitas inútiles antes de ofrecer reglas y marca reutilizables. Hipótesis pagada posterior: CLP $6.990/mes, no tarifa publicada. |
| `/cobro-claro/` | Independiente de proyectos; “plantilla estado de pago por hitos”, “calcular anticipo 50 por ciento” | Cálculo y recordatorio copiable. Probar CLP $2.990 por un enlace privado y revocable, solo si supera las hojas de cálculo para tareas repetidas. No cobrar por un enlace manual. |
| `/juego-imprimible/` | Persona a cargo de un cumpleaños infantil; “búsqueda del tesoro para cumpleaños imprimible Chile” | Pistas propias, tarjetas Carta y una guía aparte para adultos. Validar impresión y que no vuelva a mostrar las soluciones en las tarjetas. Venta posterior: variantes originales de actividades, no ofrecer un PDF genérico como premium. |
| `/album-fotos-qr-eventos/` | Persona que organiza un evento; “álbum de fotos QR para eventos”, “libro de recuerdos para imprimir” | Revista armada por el organizador, local, sin subida. El QR y la recepción de fotos de invitados requieren backend, moderación y acceso privado. Precio posterior a validar si se implementan: CLP $24.990 por evento. |

Señales de compra, no estimaciones de tráfico: [Prummo](https://prummo.app/es-CL) ofrece una alternativa de cotización general; [Laynox](https://laynox.com/instalacion-aire-acondicionado/) distingue instalaciones estándar de casos a evaluar. El mercado de álbumes QR ya tiene [Nuestro Momento](https://nuestro-momento.cl/pricing), [Studio Invita](https://studioinvita.cl/producto/album-digital-en-vivo-con-qr/) y [Confírmame](https://confirmame.cl/fotos-live/evento.php). El valor a probar es el recuerdo final y no el QR por sí solo. No se verificaron volúmenes de búsquedas ni demanda para una tarifa propia.

## Publicación y venta

- El sitio actual devuelve 200 para Nuestra aventura y Ábrelo cuando. En la revisión del 25 de diciembre, `GET /api/checkout/v1/config` devolvía un 404 de GitHub Pages para ambas experiencias. Que una página cargue no comprueba Flow, la entrega o la permanencia de sus enlaces.
- Las nuevas herramientas pueden funcionar gratuitamente en el navegador, sin pago ni envío al servidor. No presentarlas como una tienda habilitada. [Límites de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits): la tienda comercial debe ejecutarse en infraestructura apta; el repositorio sirve de fuente.
- Usar un [entorno Cloudflare separado](https://developers.cloudflare.com/workers/wrangler/environments/), bindings distintos y [Flow Sandbox](https://developers.flow.cl/api) para ensayar creación, confirmación, expiración y entrega. No reutilizar claves compartidas por chat. No habilitar el modo real hasta comprobar dominio, callback y pedido en Sandbox, y que el producto pagado existe de punta a punta. No se hizo ningún cobro real de prueba.
- No indexar enlaces personales, álbumes ni entregas. El sitemap debe contener únicamente landings públicas. Probar privacidad y borrado antes de aceptar material de compradores.

## Informe de la mañana

Verificar rutas/HTTP, pruebas de navegador y estado de checkout por separado. Para ventas: informar solo pedidos pagados verificados y el importe, sin nombres, y separar sandbox y simulaciones. Para SEO: distinguir URL publicada, sitemap enviado, indexación e impresiones; son estados distintos y ningún ranking queda probado por una noche de trabajo.

## Herramientas de la segunda tanda

- `/previsita-aire-acondicionado/`: formulario breve para que el cliente entregue información útil antes de hablar con un técnico; no pide dirección ni fotos, no guarda ni envía respuestas. Complementa el cotizador, no confunde un resumen con un presupuesto firme.
- `/juego-imprimible/kit-detectives/`: primera edición de muestra totalmente gratuita. Ocho pistas, cartas y diplomas en Carta, más guía de montaje para adultos. No es una compra ni un formato genérico vacío.
- Nuestra aventura y Ábrelo cuando avisan el estado de publicación antes de mostrar precio; se puede exportar/importar un borrador en el dispositivo. El archivo contiene material personal: no es un enlace alojado ni una compra.
- Verificación de páginas y checkout de solo lectura: `node scripts/smoke-public.mjs`. Para exigir un checkout real: `node scripts/smoke-public.mjs --require-checkout`. Que el primer comando pase no significa que la API de pago esté vendiendo.

### Verificación posterior a la publicación — 26 de diciembre, 01:40 de Santiago

Las nueve páginas del lanzamiento y el sitemap devolvieron HTTP 200, con las canónicas esperadas. Las dos páginas de regalos ya incluyen título visible y preguntas frecuentes en el HTML inicial. El verificador también detecta un `noindex` accidental en estas landings, URLs con parámetros o fragmentos en el sitemap y rutas de API en el sitemap. No imprime los valores que detecta. Esto verifica la publicación y algunas señales de indexabilidad, no la indexación en un buscador.

Las dos configuraciones de checkout siguieron devolviendo HTTP 404; la prueba en modo estricto salió con código 2. El [host Sandbox documentado por Flow](https://developers.flow.cl/docs/quick-start) volvió a devolver una redirección HTTP 302 en una lectura sin credenciales; no se siguió la redirección ni se generó una orden en esta verificación. No hay venta, tráfico ni ingresos verificados.

## Qué vender primero y qué no copiar

- **PreVisita Clima:** el formulario personalizable no es un nicho por sí solo. [Presupuesta](https://www.presupuesta.cl/) ya incluye captura de solicitudes, aprobaciones y abonos; su amplitud no es la carrera a ganar. La prueba acotada es una ficha específica de climatización que sirve por WhatsApp, sin registro ni datos del domicilio, y orienta sobre si conviene conversar por mensaje o consultar una visita. La mejora pagada candidata es un enlace del técnico con su logo y criterios reutilizables, no construidos aún.
- **Cobro Claro:** [CobroPyme](https://cobropyme.cl/) ya centraliza vencimientos y abonos con recordatorios editables y ofrece planes desde $9.990 al mes. [IntegraCobranzas](https://www.integrasuite.cl/productos/integracobranzas) anuncia un plan gratuito de hasta 50 facturas activas. No cobrar por otro tablero genérico, conciliación ficticia o plantillas de WhatsApp. La herramienta gratuita tiene sentido para anticipos e hitos cortos sin cuenta. Solo probar una mejora pagada si un cliente necesita ver o aprobar el avance sin compartir la cartera completa.
- **Prueba comercial que no depende de pagos:** con participantes autorizados, ejecutar cinco cotizaciones de climatización y comparar con su proceso habitual. Registrar solo agregados: mediana de preguntas que hubo que repetir o aclarar, casos derivables a una visita y disposición declarada a reutilizar la ficha. Seguir si al menos tres técnicos la volverían a usar y reduce preguntas repetidas; si no, ajustar las preguntas antes de sumar software. No se reclutó a nadie, no se publicaron anuncios y no se midió demanda todavía.

### Condición de apertura del checkout

Hay tres resultados distintos: la landing devuelve HTTP 200, el Worker informa configuración Sandbox, y el proveedor confirma una orden Sandbox con entrega privada. Los dos primeros no sustituyen el tercero. Antes de vender, verificar de punta a punta creación y firma, cancelación/sin entrega, confirmación repetida sin duplicar, recuperación del enlace y caducidad. Mantener el botón de cobro cerrado hasta superar esa prueba. No usar credenciales de compra para pruebas no autorizadas ni dirigir claves de Sandbox a producción.

### Imprimibles: muestra gratuita, serie pagada solo si se valida

[Mundo Pequemagia](https://payhip.com/b/Yg9pP) vende una búsqueda de cumpleaños en PDF y tiene un [pack de actividades](https://payhip.com/b/bnCyJ). [Zalunira Chile](https://cl.zalunira.net/) ofrece búsquedas, investigaciones y kits para edades distintas. Esto demuestra que la categoría tiene oferta pagada, no sus ventas ni el volumen de búsqueda. Detectives en casa se mantiene como muestra original: mismo caso en dos modos por edad, con instrucciones de montaje separadas del material infantil. Si hay uso real, el producto para probar es una serie de tres expedientes originales para distintas edades, no ponerle precio retroactivo a la muestra. Medir descargas totales y, solo con personas que acepten la prueba, tiempo de preparación y si pudieron empezar sin pedir ayuda.

### Catálogo sin una promesa falsa de compra

El catálogo `/productos/` muestra Nuestra aventura y Ábrelo cuando como borradores locales, sin un precio que sugiera que ya se pueden comprar. También lleva a la descarga de Detectives en casa. Estos tres enlaces se ven aunque el navegador no ejecute JavaScript, y la edición del resto del catálogo sigue funcionando con JavaScript. El índice `/herramientas/` enlaza al cotizador como paso separado, al respaldo de Cobro Claro y al kit gratuito.

La revista de recuerdos permite subir una foto a la portada con un toque, conserva los pies y el orden del resto, y sigue exportando como PDF A4 mediante el navegador. Antes de probar una versión comercial, medir el valor de la revista armada frente a los álbumes colaborativos; la herramienta publicada no recibe fotos de invitados ni genera QR.

### Primer artículo de adquisición para PreVisita Clima

La [guía de instalación estándar](https://dantagle.cl/previsita-aire-acondicionado/instalacion-estandar/) responde una búsqueda distinta al formulario: qué comparar al recibir dos ofertas. Tiene seis comprobaciones, un ejemplo y un mensaje reutilizable. Lee la guía o vuelve a la ficha aunque JavaScript esté desactivado. No pretende ofrecer un valor de mercado ni enseñar a intervenir la instalación. Se enlaza desde PreVisita y Herramientas, con URL canónica y sitemap; no hay evidencia de impresiones ni indexación.

Material reutilizable: [piloto PreVisita de cinco cotizaciones](piloto-previsita-clima.md) y [planilla vacía](piloto-previsita-plantilla.csv). El protocolo mide preguntas repetidas y omisiones, no ventas supuestas.
