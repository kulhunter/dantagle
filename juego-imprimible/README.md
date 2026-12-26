# Operación Tesoro

Prototipo local independiente. Sirve el repositorio con `python3 -m http.server` y abre `/juego-imprimible/`. No necesita compilación, registro, cobros, fuentes externas ni APIs. Los borradores son de este navegador, no URLs compartibles. El CSS de impresión usa Carta; la salida puede guardarse como PDF. La vista previa permite seleccionar cada pista. La guía privada y las tarjetas salen en páginas separadas.

## Investigación y decisión

- [Scavenger Hunt Generator](https://gitlab.com/andonome/scavenger): referencia funcional de separar pistas y respuestas, basada en hoja de cálculo. No se reutilizó código ni contenido.
- [Paged.js](https://github.com/pagedjs/pagedjs/blob/main/LICENSE.md) y [jsPDF](https://github.com/parallax/jsPDF/blob/master/LICENSE): candidatos MIT, descartados para este flujo de páginas Carta fijas y sin dependencias. Se usa impresión nativa y CSS `@page`, HTML y JavaScript estándar. Textos e ilustración vectorial originales.
