// Only the personal homepage and publications layout load this file.
(() => {
  const {measurementId, dataset} = document.currentScript.dataset;
  if (!/^G-[A-Z0-9]+$/.test(measurementId) ||
      location.hostname !== 'mill-ct-liao.github.io' ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag('js', new Date());
  gtag('config', measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: location.origin + location.pathname
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);

  // One named event per action. Never include mailto addresses or raw link text.
  function track(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const paper = link.closest('#publications article');
    const source = link.closest('header') ? 'header' :
      link.matches('.passport, .sequence') ? 'preview' : 'project';
    if (link.protocol === 'mailto:') {
      gtag('event', 'email_click', {click_source: 'contact'});
    } else if (link.href === dataset) {
      gtag('event', 'spamem_click', {click_source: paper ? 'publication' : source});
    } else if (link.origin === location.origin && link.pathname === '/scholarlens/') {
      gtag('event', 'scholarlens_click', {click_source: source});
    } else if (paper) {
      const action = link.matches('.preview') ? 'figure' :
        link.closest('h3') ? 'title' : link.hostname;
      gtag('event', 'paper_click', {paper_id: paper.id, click_source: action});
    } else if (link.closest('.topic') && link.hash &&
               document.getElementById(link.hash.slice(1))?.matches('#publications article')) {
      gtag('event', 'paper_click', {paper_id: link.hash.slice(1), click_source: 'bio'});
    }
  }
  document.addEventListener('click', track, true);
  document.addEventListener('auxclick', track, true);
})();
