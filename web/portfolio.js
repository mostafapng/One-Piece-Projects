// Opens collection photos full size, with previous/next buttons and arrow keys.
const dialog = document.querySelector('dialog');
const figures = [...document.querySelectorAll('.shelf figure')];
let current = 0;

function show(index) {
  current = (index + figures.length) % figures.length;
  const source = figures[current].querySelector('img');
  const target = dialog.querySelector('img');
  target.src = source.src;
  target.alt = source.alt;
  dialog.querySelector('p').textContent = figures[current].querySelector('figcaption b').textContent;
}

figures.forEach((figure, index) => {
  figure.querySelector('button').addEventListener('click', () => { show(index); dialog.showModal(); });
});
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.closest('[data-close]')) return dialog.close();
  const step = event.target.closest('[data-step]');
  if (step) show(current + Number(step.dataset.step));
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') show(current - 1);
  if (event.key === 'ArrowRight') show(current + 1);
});
