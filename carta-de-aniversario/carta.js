(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const form = get('editor');
  const parts = ['recuerdo', 'gracias', 'plan'];
  const fields = ['para', ...parts, 'firma'];
  const ready = () => parts.some((id) => get(id).value.trim());
  const sample = {
    para: 'Mi amor',
    recuerdo: 'En nuestro primer paseo a la playa no salió el sol y se nos enfrió el café. Igual me acuerdo de lo mucho que nos reímos.',
    gracias: 'Gracias por seguir encontrándole el lado bueno a mis planes raros.',
    plan: 'Este año quiero volver; esta vez llevo termo.',
    firma: 'Con cariño'
  };
  const hasText = () => fields.some((id) => get(id).value.trim());
  function render() {
    for (const id of fields) get('vista-' + id).textContent = get(id).value.trim() || (id === 'para' ? 'Para ti' : '');
    get('vista-firma').hidden = !get('firma').value.trim();
    get('vista-vacio').hidden = Boolean(ready());
    get('carta').dataset.tono = form.querySelector('input[name="tono"]:checked').value;
    get('imprimir').disabled = !ready();
  }
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', () => {
    render();
    const state = ready() ? 'Tu carta está lista para exportar.' : 'Para imprimir, escribe al menos un párrafo.';
    if (get('estado').textContent !== state) get('estado').textContent = state;
  });
  get('ejemplo').addEventListener('click', () => {
    if (hasText() && !window.confirm('¿Reemplazar lo que escribiste por el ejemplo?')) return;
    for (const id of fields) get(id).value = sample[id];
    render();
    get('estado').textContent = 'Ejemplo cargado. Puedes editar todos los campos.';
  });
  get('limpiar').addEventListener('click', () => {
    if (!hasText() || !window.confirm('¿Borrar el texto de esta carta?')) return;
    form.reset();
    render();
    get('estado').textContent = 'Carta borrada.';
    get('para').focus();
  });
  get('imprimir').addEventListener('click', () => {
    if (ready()) window.print();
  });
  render();
})();
