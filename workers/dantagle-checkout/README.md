# Dantagle checkout · Flow / Cloudflare (v2)

V2 cubre MISIÓN y los seis imprimibles. GitHub Pages sirve las vistas previas; Worker, D1, R2 y Browser Run sirven pedidos, pago y archivos privados. **La API está cerrada por defecto a cobros. No se ha probado una compra real.** No copiar claves a GitHub, a código HTML, a chats ni a capturas. Si se compartieron antes, revocarlas y generar otras en Flow.

## Staging aislado para las dos experiencias

Una rama de GitHub no da por sí sola un checkout en otro hostname. El Worker
acepta `APP_ORIGIN` como un origen HTTPS canónico y exacto (sin ruta, barra final
ni puerto alternativo). Si se omite, conserva `https://dantagle.cl`. Si se
configura un origen alternativo, sólo se admite `FLOW_MODE=sandbox`, incluso
aunque se marque `PRODUCTION_APPROVED=true`. Las URLs de confirmación, retorno
y regalo salen de ese ajuste, no del encabezado de la petición.

1. Preparar una rama / copia de trabajo y un hostname HTTPS exclusivo de
   staging en Cloudflare. Copiar `wrangler.staging.example.toml` a
   `wrangler.staging.toml` local; excluir ese archivo y `.staging-assets/`
   del repo. Cambiar el ejemplo por el hostname real **en la ruta y en
   `APP_ORIGIN`** (sin añadir una ruta en producción). Crear sólo para
   staging una base D1 y un bucket R2 privado, y rellenar sus bindings. Mantener
   igualmente `BROWSER` y los limitadores: la comprobación de disponibilidad
   es compartida con los imprimibles.
2. Desde la raíz, generar sólo los assets públicos que requiere esta prueba
   (no publicar el repositorio como assets):
   ```sh
   dest=workers/dantagle-checkout/.staging-assets
   mkdir -p "$dest"/{aventura,abrelo-cuando,experiencias/vendor}
   cp aventura/index.html "$dest/aventura/"
   cp abrelo-cuando/index.html "$dest/abrelo-cuando/"
   cp experiencias/{app.js,game.js,model.js,draft-backup.js,style.css,cartas.webp} "$dest/experiencias/"
   cp -R experiencias/vendor/. "$dest/experiencias/vendor/"
   cp _headers politica-de-privacidad.html "$dest/"
   ```
   Probar directamente `/aventura/` y `/abrelo-cuando/`. Este build mínimo
   no busca desplegar el home, el catálogo general ni los imprimibles.
   Antes de configurar DNS, bindings o credenciales, validar el paquete desde
   la raíz con `WRANGLER_SEND_METRICS=false npx --yes wrangler@4.177.0 deploy
   --config workers/dantagle-checkout/wrangler.staging.example.toml --dry-run
   --outdir /tmp/dantagle-staging-bundle` (en una línea). La plantilla conserva
   los recursos de prueba sin conectar y el checkout apagado; `--dry-run` no
   despliega nada. El bundle debe incluir `taller/print.js` y usar únicamente
   `.staging-assets/` como raíz pública.
3. Desplegar **sólo el Worker de staging**, primero con checkout desactivado y
   usando siempre `--config wrangler.staging.toml` desde
   `workers/dantagle-checkout`. En ese mismo Worker guardar mediante
   `wrangler secret put NOMBRE --config wrangler.staging.toml` las credenciales
   **Flow Sandbox** (`FLOW_API_KEY`, `FLOW_SECRET_KEY`) y claves exclusivas de
   staging de 32 bytes (64 hex) para `DATA_ENCRYPTION_KEY` y
   `RATE_LIMIT_KEY`. Nunca copiar secretos a Git, capturas, chats ni TOML.
   Confirmar JSON `enabled:false, mode:"sandbox"` en
   `GET /api/checkout/v1/config?product=aventura` y para `abrelo-cuando`.
4. Para prueba de integración, activar `CHECKOUT_ENABLED` **sólo en ese
   archivo de staging**. Mantener `PRODUCTION_APPROVED=false`. Flow debe
   poder hacer POST a `/api/checkout/v1/confirmation`, y la redirección del
   navegador debe poder hacer POST a `/api/checkout/v1/return`; no bloquear
   esas rutas con un login intermediario. Ambas verifican la orden con Flow.
   Comprar sólo con instrumentos de prueba de Sandbox, confirmar el retorno,
   abrir el enlace en otro navegador, reiniciar sesión, rotar/revocar el
   enlace y comprobar que no se entrega con pago pendiente o rechazado.
   Al terminar, volver a desactivar el checkout de staging.

Referencias: [entornos Cloudflare Workers](https://developers.cloudflare.com/workers/wrangler/environments/),
[assets estáticos en Workers](https://developers.cloudflare.com/workers/static-assets/),
[guía Flow Sandbox](https://developers.sandbox.flow.cl/docs/quick-start).

## Instalación y pruebas (sandbox primero)

1. Cloudflare > Workers & Pages > dantagle-checkout. Crear **D1** `dantagle-orders-v2-sandbox` y **R2 privado** `dantagle-files-v2-sandbox`. Desactivar URL pública r2.dev y dominios públicos del bucket. No reutilizar base/bucket de producción ni habilitar almacenamiento público.
2. En el repo, añadir los ID reales en `wrangler.toml` (descomentar D1 `DB` y R2 `FILES`). Los bindings `BROWSER` (Browser Run), `WRITE_LIMIT`, `READ_LIMIT` y `CALLBACK_LIMIT` ya están declarados. Añadir al nivel superior del TOML: `routes = [{ pattern = "dantagle.cl/api/checkout/*", zone_name = "dantagle.cl" }]`. Se requiere DNS proxied (nube naranja). Mantener endpoints workers.dev y preview apagados.
3. El Worker utiliza varios módulos, así que **no pegar sólo index.mjs en el editor**. Clonar el repo y ejecutar desde workers/dantagle-checkout:
   ```sh
   npx wrangler login
   npx wrangler secret put FLOW_API_KEY
   npx wrangler secret put FLOW_SECRET_KEY
   # Generar dos claves independientes; guardar de forma segura fuera de Git.
   # Secreto de 32 bytes, 64 caracteres hexadecimales, introducir por stdin:
   openssl rand -hex 32 | npx wrangler secret put DATA_ENCRYPTION_KEY
   openssl rand -hex 32 | npx wrangler secret put RATE_LIMIT_KEY
   npx wrangler deploy
   ```
   Usar claves específicas de Flow sandbox para esta fase. No perder DATA_ENCRYPTION_KEY: sin ella no se descifran los pedidos existentes. La rotación requiere un procedimiento de migración de cifrado, no sobrescribir arbitrariamente. Si usar Git integration, configurar build root del repositorio para que se incluya `taller/print.js` y deploy command `npx wrangler deploy --config workers/dantagle-checkout/wrangler.toml`.
4. Confirmar `GET https://dantagle.cl/api/checkout/v1/config?product=invitacion`: debe responder JSON, enabled:false, amount:9900. Verificar que la ruta no sirva HTML estático. Confirmar que los bindings estén en el entorno apropiado. Cambiar sólo `CHECKOUT_ENABLED` a true con FLOW_MODE=sandbox y PRODUCTION_APPROVED=false. Si se usa Wrangler, editar [vars] y desplegar (keep_vars=false evita configuración no reproducible). Probar pedido completo en Flow sandbox, retorno, recuperación de sesión, descarga de cada tipo, PDF de 2/7/8/10 hojas y enlace revocado. Revisar cuotas Browser Run y R2.
5. Antes de producción, usar D1/R2 separados y claves Flow de producción. No habilitar PRODUCTION_APPROVED ni CHECKOUT_ENABLED en producción hasta cerrar las comprobaciones de abajo. No hacer un cargo real para una prueba sin autorización.

## API
- GET /config?product=<slug>: precio fijado por el servidor, estado disponibilidad.
- POST /session: crea cookie __Host-dan_session, Secure, HttpOnly, SameSite=Lax, 30 días, hash en D1.
- POST /orders: product, receipt (32 bytes aleatorios en hex), email, gift, consent. Sesión requerida. Se deduplican recibos y pedidos pendientes por sesión/producto.
- POST /status: product, orderId opcional. Autoriza por sesión/orden. No admite receipt como sustituto de sesión.
- POST /recover: receipt, product. Sesión requerida. Transfiere sólo ese pedido y rota el código de recuperación.
- POST /share: orderId, action=rotate|revoke. Sólo propietario de compra pagada y vigente.
- POST /gift: giftId. Enlace por posesión de token; sólo pagado, vigente y no revocado. Los imprimibles no entregan datos de personalización por este endpoint.
- POST /download: giftId. Verifica el pago y el token, genera el PDF con Browser Run usando el mismo diseño y recursos de integridad comprobada, lo guarda en R2 privado y lo devuelve como adjunto. Revalida autorización antes de entregar. No genera URLs públicas. Reutiliza PDF ya generado.
- POST /confirmation y /return: Flow form token; se verifica getStatus firmado, monto, moneda, ID local y Flow order. Token por hash, no se confía en el retorno del navegador.
El API no admite CORS cross-origin, exige Origin exacto en POST de navegador y limita cuerpo de solicitudes en streaming. No registra secretos ni datos personales. No guardar recibos ni datos de tarjetas en el navegador. Flow recibe el correo para gestionar el pago; el Worker no lo persiste.

## Operación y seguridad pendientes antes de cobrar
- En Cloudflare, aplicar regla de cabeceras HTTP a las páginas de productos (frame-ancestors 'none' en CSP, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy no-referrer, Permissions-Policy camera=(), microphone=(), geolocation=(), HSTS tras comprobar HTTPS). Las páginas ya tienen una CSP meta restrictiva contra scripts externos; frame-ancestors requiere cabecera HTTP. El API ya emite esas cabeceras.
- No almacenar/registrar cuerpos POST, cookies o fragmentos de enlaces. Crear regla WAF de rate limiting para /api/checkout/* según tráfico real; excluir falsos positivos de callbacks legítimos. Los rate limits Worker son aproximados por ubicación, no garantía contra toda red distribuida. Limitar costes y activar alertas de cuotas.
- El home aún carga scripts externos de Tailwind, Lucide y Analytics. Como comparte origen con el checkout, migrarlos a assets propios/controlados (o aislar el checkout en otro origen con política de acceso) antes de habilitar producción. La corrección XSS del diagnóstico y CSP de productos no eliminan ese riesgo de cadena de suministro.
- Verificar otros archivos/páginas del sitio que compartan origen; no confiar en la cookie HttpOnly contra JavaScript malicioso del mismo origen.
- El código previo usaba la tabla orders y datos en claro. **V2 no toca ni migra automáticamente esa tabla.** Antes de desplegar, comprobar si existen pedidos/ventas v1; si existen, exportar y conciliar directamente en Flow y migrar/entregar individualmente de forma segura. No destruirlos. No cobrar otra vez para recuperar un pedido. Borrar la tabla antigua sólo después de reconciliar y cumplir las obligaciones de conservación aplicables.
- Conciliar create_uncertain y pendientes en el panel Flow sin crear un segundo pago. No se automatizaron reembolsos/contracargos: gestionar en Flow, registrar la orden afectada y marcar su estado revoked en D1, borrar su PDF de R2 si corresponde. Nunca revocar por un callback sin verificar.
- Verificar cron diario y retención; borra contenido de pedidos pagados/revocados vencidos y rechazados/cancelados de más de 30 días (hasta 100 por ejecución). Pendientes e inciertos requieren reconciliación. Confirmar políticas de R2/D1/backups y gestionar solicitudes de borrado.
- Los templates y las muestras son públicos (GitHub Pages). La descarga oficial está protegida; esto no es DRM y no impide recrear un diseño público ni compartir un archivo ya descargado. No hay cobro ni email automático de entrega mientras no se habilite/valide Flow.

## Pruebas locales/CI
`node --test workers/dantagle-checkout/test.mjs taller/test.mjs` (Node 24). SQLite, Flow, R2 y Browser Run simulados; comprueba auth/IDOR, duplicados, firmado, monto, revocación, expiración, cifrado, formatos y plantillas escapadas. Prueba render de navegador en Cloudflare sandbox antes de lanzamiento.
El CSS del PDF está fijado en print-style.mjs, junto con SHA-256 de los assets públicos. Regenerar módulo después de un cambio de CSS o assets y volver a ejecutar tests.

## Experiencias digitales (Nuestra aventura / Ábrelo cuando)
The catalog now includes `aventura` (CLP 19,900) and `abrelo-cuando` (CLP 9,900). Their recipient links are canonical product URLs with a private, unguessable fragment. The fragment prevents the share token from appearing in HTTP request URLs; the API receives it in a POST body and verifies paid status and expiry on every access. Checkout uses the existing D1 encrypted order schema. Personal content is not committed to GitHub. Photo (490,000 encoded characters) and optional brief audio (181,000 encoded characters) are validated before storage. No PDF rendering is used for these products. Production payment remains disabled until Cloudflare is configured and tested. Confirm sandbox checkout, both return paths, persistent share links, media playback and revoked link behavior before enabling production.
