# Dan Tagle: sistema visual
Una sola entrada para el trabajo de Dan: estrategia digital, creatividad y productos que se pueden probar. El menú público es Inicio, Portafolio, Proyectos, Blog, Productos y Contacto. Herramientas cuelga de Proyectos y sigue accesible desde el pie. El archivo contiene las versiones y proyectos que ya no necesitan estar en la portada.

- **Marca:** palabra «Dan Tagle.» y un monograma D original. Versión SVG en `brand/mark.svg`.
- **Color:** papel cálido `#f7f7ef`, tinta verde `#172620`, verde profundo `#234936`, lima `#d9f984` para la acción principal. Textos secundarios `#46594e`.
- **Tipos:** sans del sistema, mono para categorías y etiquetas de planos. Mantener la acción principal en cada sección; reservar el arte propio y controles particulares para cada experiencia.
- **Navegación estática:** las páginas incluyen navegación y pie en HTML; `brand/nav.js` solo colapsa el menú en pantallas pequeñas. Para cambiar opciones, editar `scripts/brand_chrome.py` y ejecutar `python3 scripts/brand_chrome.py`. Verificar con `--check`.
- **Rutas:** siguen vigentes `/casos.html` y `/desarrollos.html`. El blog canónico es `/blog/`, con reenvío estático desde `/blog.html`; se conservan las 52 URL de artículos previos. El archivo antiguo de portada no se indexa. La revisión de publicación automática va en un PR aparte.
- **Alcance:** portada, portafolio, proyectos, blog/artículos, catálogo, ficha del misterio y las herramientas principales comparten la navegación. No se modifican checkout, editores de regalo, partidas privadas ni sitios de otros dominios. No se cargan anuncios ni CDN en las páginas principales reconstruidas.

Validación: servir la raíz mediante HTTP y correr `node scripts/smoke-brand.mjs` con Playwright y Chromium, y `node scripts/smoke-public.mjs --site http://127.0.0.1:8000 --allow-loopback-http`. No hace falta configurar pagos.
