// Manual overrides are local to this browser. System resets the override.
(() => {
  const root = document.documentElement;
  const control = document.getElementById('theme');
  if (!control) return;
  function apply(choice) {
    if (choice === 'light' || choice === 'dark') root.dataset.theme = choice;
    else delete root.dataset.theme;
    control.value = root.dataset.theme || 'system';
    control.title = 'Colour theme: ' + control.selectedOptions[0].text;
  }
  apply(root.dataset.theme);
  control.parentElement.hidden = false;
  control.addEventListener('change', () => {
    apply(control.value);
    try {
      if (control.value === 'system') localStorage.removeItem('mill-theme');
      else localStorage.setItem('mill-theme', control.value);
    } catch {}
  });
  window.addEventListener('storage', event => {
    if (event.key === 'mill-theme' || event.key === null) apply(event.newValue);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      try { apply(localStorage.getItem('mill-theme')); } catch {}
    }
  });
})();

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
