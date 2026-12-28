const views = {
  overview: "Overview of a fictional researcher’s 18 papers",
  passport: "A sample conference passport showing ICML, ECCV and EMNLP with presentation badges",
  editions: "Four years of CVPR papers grouped by conference edition",
  papers: "Illustrative papers with venue and authorship badges",
  rank: "An example of a venue rating with the score broken down by source"
};
const screenImage = document.querySelector('#screen');
const choices = document.querySelectorAll('[data-view]');
function showView(view) {
  choices.forEach(b => b.setAttribute('aria-pressed', String(view === b.dataset.view)));
  screenImage.alt = views[view];
  document.querySelector('#open').href = document.querySelector('#zoom').href = screenImage.src = view + '.webp';
}
choices.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
document.querySelector('.art').addEventListener('click', () => showView('passport'));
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
