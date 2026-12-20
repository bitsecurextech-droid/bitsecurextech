import { useEffect, useState } from 'react';

// Cookie consent for UK / EU visitors (Google Consent Mode v2).
// Defaults are set in index.html: tracking is denied in the UK & EEA until
// the visitor accepts; everywhere else it is granted.
const KEY = 'bsx-consent';

function inEurope() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone.startsWith('Europe/');
  } catch {
    return false;
  }
}

export function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
    if (!saved && inEurope()) {
      const t = setTimeout(() => setShow(true), 1200);
      return () => clearTimeout(t);
    }
  }, []);

  const choose = (granted: boolean) => {
    const v = granted ? 'granted' : 'denied';
    try { localStorage.setItem(KEY, v); } catch { /* ignore */ }
    window.gtag?.('consent', 'update', {
      ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v,
    });
    setShow(false);
  };

  if (!show) return null;
  return (
    <div role="dialog" aria-label="Cookie consent" className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-xl rounded-2xl border border-white/15 bg-navy-900/95 p-5 text-sm text-slate-200 shadow-2xl backdrop-blur sm:inset-x-auto sm:left-5">
      <p>
        We use cookies to understand how our site is used and to measure our ads. You can accept or reject non-essential cookies.{' '}
        <a href="https://bitsecurextech.com/privacy-policy" className="underline hover:text-white">Privacy Policy</a>
      </p>
      <div className="mt-4 flex gap-3">
        <button onClick={() => choose(true)} className="btn-primary flex-1 justify-center py-2.5 text-sm">Accept all</button>
        <button onClick={() => choose(false)} className="flex-1 rounded-xl border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">Reject</button>
      </div>
    </div>
  );
}
