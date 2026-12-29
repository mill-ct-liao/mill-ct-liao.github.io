const choices = [...document.querySelectorAll('[data-view]')];
const frame = document.querySelector('#screen');
const openLink = document.querySelector('#open');
function showView(view) {
  const selected = choices.find(b => b.dataset.view === view);
  if (!selected) return;
  choices.forEach(b => b.setAttribute('aria-pressed', String(b === selected)));
  frame.title = selected.firstChild.textContent + ' · ScholarLens demo';
  openLink.href = 'demo.html#' + view;
  // Change the query as well so the sample starts afresh when switching views.
  frame.src = 'demo.html?view=' + view + '#' + view;
}
choices.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
document.querySelector('.art').addEventListener('click', () => showView('passport'));
const coffeeURL = '';
if (/^https:\/\/buymeacoffee\.com\/[a-zA-Z0-9_-]+\/?$/.test(coffeeURL)) {
  const coffee = document.getElementById('coffee');
  coffee.href = coffeeURL;
  coffee.hidden = false;
}
const copy = document.querySelector('#copy');
copy.addEventListener('click', async () => {
  const label = copy.querySelector('span');
  try {
    await navigator.clipboard.writeText('chrome://extensions');
    label.textContent = 'Copied';
  } catch {
    const rng = new Range();
    rng.selectNodeContents(copy.firstChild);
    getSelection().removeAllRanges();
    getSelection().addRange(rng);
    label.textContent = 'Selected';
  }
  setTimeout(() => label.textContent = 'Copy', 2500);
});
