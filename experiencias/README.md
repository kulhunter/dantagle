# Dantagle digital gifts
Original experiences designed for the Dantagle catalog. Native canvas and HTML/CSS, built without external CDNs.
- Kontra.js game loop: MIT, https://github.com/straker/kontra at a449fcdf3b1060c35a7cfd0e897e31c0a0e36a48. Selected source modules and original license in vendor/kontra.
- Canvas Confetti: ISC, https://github.com/catdad/canvas-confetti at 20eebad51dde793070c373d594099a7ed8d96e22. Browser wrapper added, default worker disabled to comply with CSP; original license retained in vendor.
- KAPLAY (MIT) was evaluated but not selected: we need only a small fixed timestep, no large engine bundle.
- Existing original Dantagle valley/observatory illustrations reused with original game mechanics, layout, levels and characters. New gift stationery art generated for this product.
- No existing proprietary game, characters, maps, texts or artwork were copied.
- Local tests: node --test experiencias/game.test.mjs workers/dantagle-checkout/test.mjs taller/test.mjs.
- Personal content is only in sessionStorage during editing. Unique paid gift links use encrypted D1 payloads; no personal data in repo.
