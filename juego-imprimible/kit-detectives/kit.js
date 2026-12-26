'use strict';

const picker = document.querySelector('.picker');
const setMode = () => {
  document.body.dataset.mode = picker.elements.mode.value;
};
picker.addEventListener('change', setMode);
setMode();

window.addEventListener('afterprint', () => {
  delete document.body.dataset.print;
});
for (const button of picker.querySelectorAll('[data-print]')) {
  button.addEventListener('click', () => {
    document.body.dataset.print = button.dataset.print;
    window.print();
  });
}
