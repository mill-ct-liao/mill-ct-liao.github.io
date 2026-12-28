// Keep the bibliography complete and usable when scripting is disabled.
const filters = document.querySelector('.filters');
if (filters) {
  const papers = Array.from(document.querySelectorAll('#publications article'));
  const controls = filters.querySelectorAll('button');
  for (const button of controls) {
    button.addEventListener('click', () => {
      const mode = button.dataset.filter;
      for (const control of controls) control.setAttribute('aria-pressed', String(control === button));
      let total = 0;
      for (const paper of papers) {
        paper.hidden = mode === 'first' && !paper.hasAttribute('data-first');
        if (!paper.hidden) total++;
      }
      document.querySelector('.heading [role=status]').textContent = total + ' papers shown';
    });
  }
  filters.hidden = false;
}

const viewer = document.querySelector('#figure-viewer');
if (viewer && viewer.showModal) {
  for (const preview of document.querySelectorAll('.preview')) {
    preview.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const figure = viewer.querySelector('img');
      figure.src = preview.href;
      figure.alt = preview.querySelector('img').alt;
      viewer.querySelector('#figure-name').textContent = preview.closest('article').querySelector('h3').textContent;
      viewer.querySelector('.original').href = preview.href;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}
