(() => {
  const measurementId = 'G-Q5G11NL0WQ';
  if (window.location.hostname !== 'curio-elq.pages.dev' ||
      /^\/(saved|history|privacy)(\/|$)/.test(window.location.pathname)) return;

  try {
    if (window.localStorage.getItem('curio:analytics:disabled') === '1') return;
  } catch {
    return;
  }

  let referrer = '';
  try {
    if (document.referrer) referrer = new URL(document.referrer).origin;
  } catch {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', measurementId, {
    page_location: window.location.origin + window.location.pathname,
    page_referrer: referrer,
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.appendChild(tag);
})();
