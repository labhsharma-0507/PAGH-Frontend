import { base } from './api';

let gaId = null;

export function initGA(id) {
  if (!id || typeof window === 'undefined' || gaId === id) return;
  gaId = id;
  if (!window.dataLayer) window.dataLayer = [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false });

  if (!document.querySelector(`script[src*="gtag/js?id=${id}"]`)) {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(s);
  }
}

function sendBeacon(payload) {
  if (typeof window === 'undefined') return;
  try {
    fetch(base() + '/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

export function trackPageView(path) {
  if (typeof window === 'undefined') return;
  const cleanPath = String(path || '/').split('?')[0];
  if (gaId && window.gtag) {
    window.gtag('event', 'page_view', { page_path: cleanPath });
  }
  sendBeacon({ type: 'PAGE_VIEW', path: cleanPath });
}

export function trackSignUp(method = 'email') {
  if (typeof window === 'undefined') return;
  if (gaId && window.gtag) {
    window.gtag('event', 'sign_up', { method });
  }
  sendBeacon({ type: 'SIGNUP', path: window.location.pathname, label: method });
}

export function trackConversion(label = 'payment', value = 0) {
  if (typeof window === 'undefined') return;
  if (gaId && window.gtag) {
    window.gtag('event', 'purchase', { currency: 'INR', value: Number(value) || 0, transaction_id: label });
  }
  sendBeacon({ type: 'CONVERSION', path: window.location.pathname, label, value: Number(value) || 0 });
}

export function trackError(message, meta) {
  if (typeof window === 'undefined') return;
  sendBeacon({
    type: 'CLIENT_ERROR',
    path: window.location.pathname,
    label: String(message || 'Unknown error').slice(0, 160),
    meta,
  });
}
