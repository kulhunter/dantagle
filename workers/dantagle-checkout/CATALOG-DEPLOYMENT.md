# Despliegue del catálogo ampliado
 
El código independiente `worker-dashboard.mjs` implementa la colección, las herramientas y los nuevos juegos. En producción, el Worker `dantagle-rescate` también contiene el entrypoint nombrado `Norma3Flow` y el módulo hermano `norma3-flow-rpc.mjs`, que no forman parte de ese archivo independiente. **No sustituir el archivo de entrada en producción sin preservar ambos**. El 30 de diciembre de 2026 se publicó la versión 291c7210, conservando el entrypoint y módulo existentes.

El motor de casos reserva firmas semánticas únicas en la tabla D1 `mystery_signatures_v1`, con clave primaria (modo, producto, hash). Se conserva el registro aunque se anule la orden; no reiniciar la tabla. El caso se genera antes de crear la orden y se entrega tras verificación del pago. Se mantiene el límite de 365 días de acceso privado, y la generación es procedural, sin proveedor de IA ni cuotas por caso.

Configuración: usar `/api/checkout/v1/config?product=escape` y equivalentes como verificación de disponibilidad sin realizar cargos. Las pruebas unitarias y de navegación se ejecutan con `.github/workflows/new-products.yml`; el flujo completo de dinero está simulado, no efectuado con cargos reales.
