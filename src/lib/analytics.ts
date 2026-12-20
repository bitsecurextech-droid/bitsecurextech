// ============================================================
// SITE-WIDE GOOGLE ANALYTICS TRACKING
// Sends GA4 events for every click on a link or button and every
// form start / submit, on all pages. The gtag tags themselves are
// loaded in index.html.
// ============================================================

type GtagParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(name: string, params: GtagParams = {}) {
  try {
    window.gtag?.('event', name, { page_path: window.location.pathname, ...params });
  } catch {
    /* analytics must never break the site */
  }
}

function labelOf(el: Element): string {
  const text =
    el.getAttribute('aria-label') ||
    (el as HTMLElement).innerText ||
    el.getAttribute('title') ||
    el.getAttribute('value') ||
    '';
  return text.replace(/\s+/g, ' ').trim().slice(0, 100);
}

function formNameOf(form: HTMLFormElement): string {
  return (
    form.getAttribute('name') ||
    form.id ||
    form.getAttribute('aria-label') ||
    form.querySelector('h1,h2,h3,legend')?.textContent?.trim() ||
    `form on ${window.location.pathname}`
  ).slice(0, 100);
}

let started = false;

export function initSiteTracking() {
  if (started || typeof document === 'undefined') return;
  started = true;

  // Every click on a link or button, anywhere on the site
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest?.('a, button, [role="button"], input[type="submit"]');
      if (!el) return;

      const href = el instanceof HTMLAnchorElement ? el.href : '';
      const label = labelOf(el);
      const base = { link_text: label, link_url: href || undefined, element: el.tagName.toLowerCase() };

      if (/wa\.me|whatsapp\.com/i.test(href)) trackEvent('whatsapp_click', base);
      else if (href.startsWith('mailto:')) trackEvent('email_click', { ...base, email: href.slice(7) });
      else if (href.startsWith('tel:')) trackEvent('phone_click', { ...base, phone: href.slice(4) });

      if (/quote|consult|contact|get started|hire|book|audit/i.test(label)) trackEvent('cta_click', base);

      trackEvent('site_click', base);
    },
    { capture: true },
  );

  // First interaction with any form
  const startedForms = new WeakSet<HTMLFormElement>();
  document.addEventListener(
    'focusin',
    (e) => {
      const form = (e.target as Element | null)?.closest?.('form');
      if (!form || startedForms.has(form)) return;
      startedForms.add(form);
      trackEvent('form_started', { form_name: formNameOf(form) });
    },
    { capture: true },
  );

  // Every form submit
  document.addEventListener(
    'submit',
    (e) => {
      const form = e.target as HTMLFormElement;
      trackEvent('form_submitted', { form_name: formNameOf(form) });
    },
    { capture: true },
  );
}
