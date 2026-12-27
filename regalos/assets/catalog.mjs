const input = document.querySelector('#buscar');
const cases = [...document.querySelectorAll('.g-card')];
const groups = [...document.querySelectorAll('.g-group')];
const result = document.querySelector('#resultados');
const normalize = x => x.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
function show() {
  const tokens = normalize(input.value).split(/\s+/).filter(Boolean);
  let visible = 0;
  for(const card of cases) {
    const match = tokens.every(t=>normalize(card.dataset.search).includes(t));
    card.hidden = !match; visible += Number(match);
  }
  for(const group of groups) group.hidden = !group.querySelector('.g-card:not([hidden])');
  result.textContent = visible ? visible + (visible === 1 ? ' resultado' : ' resultados') : 'Sin coincidencias. Prueba con «pareja», «cumpleaños» o «familia».';
}
input.addEventListener('input', show);
document.querySelector('#limpiar').addEventListener('click',()=>{input.value='';input.focus();show();});
