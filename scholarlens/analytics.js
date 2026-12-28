(() => {
  const stream = document.currentScript.dataset.stream;
  if (!/^G-[A-Z0-9]+$/.test(stream)) return;
  const key = 'scholarlens.analytics.v1';
  const panel = document.querySelector('#analytics-choice');
  const settings = document.querySelector('#analytics-settings');
  let started = false;

  function start() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    let referrer = '';
    try { referrer = new URL(document.referrer).origin; } catch {}
    const config = {
      cookie_prefix: 'scholarlens',
      cookie_path: '/scholarlens/',
      cookie_domain: 'none',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname,
      page_referrer: referrer
    };
    // The tag can start measuring at initialization. Apply the site scope first.
    gtag('set', config);
    gtag('js', new Date());
    gtag('config', stream, config);
    // Enhanced measurement handles both ZIP links as file_download, with distinct link IDs.
    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'origin';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + stream;
    // Queue clicks made while the Google script is in transit. Once loaded,
    // enhanced measurement is the sole handler for each download.
    function earlyDownload(event) {
      const link = event.target.closest('a[download]');
      if (!link || event.defaultPrevented || window['ga-disable-' + stream]) return;
      gtag('event', 'file_download', {
        send_to: stream, link_id: link.id, link_text: link.textContent.trim(),
        link_url: link.origin + link.pathname, file_name: link.pathname,
        file_extension: 'zip'
      });
    }
    document.addEventListener('click', earlyDownload);
    tag.onload = tag.onerror = () => document.removeEventListener('click', earlyDownload);
    document.head.append(tag);
  }

  function stop() {
    window['ga-disable-' + stream] = true;
    for (const item of document.cookie.split(';')) {
      const name = item.trim().split('=')[0];
      if (/^scholarlens_/.test(name)) {
        document.cookie = name + '=; Max-Age=0; Path=/scholarlens/; SameSite=Lax; Secure';
      }
    }
    if (started) location.reload();
  }

  function apply(value) {
    panel.hidden = true;
    settings.textContent = 'Analytics settings · ' + (value === 'allow' ? 'On' : 'Off');
    if (value === 'allow') {
      window['ga-disable-' + stream] = false;
      start();
    } else stop();
  }
  settings.hidden = false;
  let restoreFocus = false;
  settings.onclick = () => {
    restoreFocus = true;
    panel.hidden = false;
    panel.querySelector('button').focus({preventScroll:true});
  };
  panel.addEventListener('click', e => {
    const value = e.target.dataset.choice;
    if (!value) return;
    try { localStorage.setItem(key, value); } catch {}
    apply(value);
    if (restoreFocus) settings.focus({preventScroll:true});
  });
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) apply(e.newValue === 'allow' ? 'allow' : 'decline');
  });
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (saved === 'allow' || saved === 'decline') apply(saved);
  else panel.hidden = false;
})();
