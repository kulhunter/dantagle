const button = document.querySelector('.dt-menu');
const links = document.querySelector('.dt-nav-links');
if (button && links) {
  button.hidden = false;
  const compact = matchMedia('(max-width: 760px)');
  function show(open) {
    const closed = compact.matches && !open;
    links.dataset.mobileHidden = String(closed);
    button.setAttribute('aria-expanded', String(!closed));
  }
  show(false);
  compact.addEventListener('change', () => show(false));
  button.addEventListener('click', () => show(button.getAttribute('aria-expanded') === 'false'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && compact.matches && button.getAttribute('aria-expanded') === 'true') {
      show(false);
      button.focus();
    }
  });
}
