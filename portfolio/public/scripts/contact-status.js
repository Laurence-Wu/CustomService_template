// Progressive enhancement only: the audit-request form works via a plain HTML POST + redirect
// with zero JavaScript. This just improves the experience when JS is available, by reading the
// `?submitted=error` marker the API route redirects back with on validation/verification
// failure and showing a banner instead of leaving the visitor to guess why they're back here.
//
// Served as a genuine static file (not bundled inline by Astro) so it stays external and the
// site's strict script-src CSP never needs 'unsafe-inline' or a content hash.
const params = new URLSearchParams(window.location.search);
if (params.get('submitted') === 'error') {
  const banner = document.getElementById('contact-status-banner');
  if (banner) {
    banner.hidden = false;
  }
}
