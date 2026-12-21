import { useEffect, useRef, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { trackEvent } from '../lib/analytics';

// ============================================================
// NEW YEAR PROMO POP-UP on bitsecurextech.com
// Opens as soon as a visitor arrives, once per visit, until the
// offer ends. Links to deals.bitsecurextech.com.
// ============================================================
const OFFER_END = new Date('2027-01-10T23:59:59Z');
const DEALS_URL = 'https://deals.bitsecurextech.com/?utm_source=bitsecurextech&utm_medium=popup&utm_campaign=newyear';
const SEEN_KEY = 'bsx-promo-popup-seen';
const HIDDEN_ON = ['/christmas', '/growth', '/portal', '/admin', '/dashboard', '/privacy-policy', '/privacy', '/terms', '/terms-of-service'];

const CSS = `
@font-face { font-family: 'Fraunces'; font-style: normal; font-weight: 300 900; font-display: swap; src: url('/fonts/fraunces-latin-wght-normal.woff2') format('woff2'); }
.pp-serif { font-family: 'Fraunces', Georgia, 'Times New Roman', serif; }
.pp-card { background:
  radial-gradient(500px 260px at 85% -10%, rgba(120,72,200,.45), transparent 60%),
  radial-gradient(400px 260px at 0% 0%, rgba(58,40,120,.55), transparent 65%),
  linear-gradient(180deg, #160f33 0%, #0a0819 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.14), 0 0 0 1px rgba(232,199,132,.35), 0 40px 80px -20px rgba(0,0,0,.8); color:#f6f1e7; }
.pp-foil { background: linear-gradient(100deg,#a8792f 0%,#e8c784 22%,#fff3d1 38%,#e8c784 52%,#c99a4a 70%,#fff3d1 86%,#e8c784 100%);
  background-size:220% 100%; -webkit-background-clip:text; background-clip:text; color:transparent; animation: pp-sheen 7s ease-in-out infinite; }
@keyframes pp-sheen { 0%,100% { background-position:0% 50%; } 50% { background-position:100% 50%; } }
.pp-gold { display:inline-flex; align-items:center; justify-content:center; gap:.55rem; white-space:nowrap; border-radius:999px; padding:.95rem 1.8rem; font-weight:650; color:#2a1a04;
  background: linear-gradient(180deg,#fff1c9 0%,#f0cf86 38%,#d8a64f 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.85), inset 0 -2px 6px rgba(120,70,10,.35), 0 10px 30px -8px rgba(232,199,132,.6), 0 0 0 1px rgba(255,230,170,.5); transition: transform .2s; }
.pp-gold:hover { transform: translateY(-2px); }
.pp-tag { color:#fff; background: linear-gradient(180deg,#ef4656,#c1121f 60%,#8f0d18); box-shadow: 0 12px 30px -8px rgba(0,0,0,.6); }
.pp-in { animation: pp-in .35s cubic-bezier(.2,.8,.2,1) both; }
@keyframes pp-in { from { opacity:0; transform: translateY(16px) scale(.98); } to { opacity:1; transform:none; } }
.pp-fade { animation: pp-fade .3s ease both; }
@keyframes pp-fade { from { opacity:0; } to { opacity:1; } }
@media (prefers-reduced-motion: reduce) { .pp-foil, .pp-in, .pp-fade { animation:none; } }
`;

function shouldShow() {
  if (typeof window === 'undefined') return false;
  if (Date.now() > OFFER_END.getTime()) return false;
  if (window.location.hostname.startsWith('deals.') || window.location.hostname.startsWith('growth.')) return false;
  const p = window.location.pathname;
  if (HIDDEN_ON.some((h) => p === h || p.startsWith(h + '/'))) return false;
  try { if (sessionStorage.getItem(SEEN_KEY)) return false; } catch { /* storage blocked: still show */ }
  return true;
}

export function PromoPopup() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!shouldShow()) return;
    const t = window.setTimeout(() => {
      setOpen(true);
      try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* ignore */ }
      trackEvent('promo_popup_view', { promotion: 'New Year 50% off' });
    }, 700);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close('escape'); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = (how: string) => {
    setOpen(false);
    trackEvent('promo_popup_close', { method: how });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <style>{CSS}</style>
      <div className="pp-fade absolute inset-0 bg-black/60 backdrop-blur-[2px]" onClick={() => close('backdrop')} aria-hidden="true" />

      <div ref={dialogRef} tabIndex={-1} style={{ outline: "none" }} role="dialog" aria-modal="true" aria-labelledby="pp-title"
        className="pp-card pp-in relative w-full outline-none max-w-lg overflow-hidden rounded-t-[28px] px-6 pb-7 pt-8 sm:rounded-[28px] sm:px-10 sm:pb-10 sm:pt-11">
        <button onClick={() => close('x')} aria-label="Close offer"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/10 text-[#f6f1e7] transition-colors hover:bg-white/20">
          <X className="h-4 w-4" />
        </button>

        {/* red gift tag */}
        <div className="pp-tag absolute -right-3 top-14 hidden rotate-[8deg] rounded-xl px-4 py-2 text-center ring-1 ring-[#ffd6a0]/60 sm:block">
          <p className="pp-serif text-2xl font-bold leading-none">50%</p>
          <p className="text-[10px] font-semibold">off until 10 Jan</p>
        </div>

        <p className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs text-[#fff3d1] ring-1 ring-[#e8c784]/40">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d5e]" /> <span className="font-semibold text-[#ff6b78]">50% off</span> New Year offer
        </p>
        <h2 id="pp-title" className="pp-serif mt-4 text-[34px] font-semibold leading-[1.05] tracking-[-0.01em] sm:pr-16 sm:text-[42px]">
          Don't start <span className="pp-foil">2027</span> without a website that sells for you.
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-[#b9b3cf]">
          Get a premium business website or Shopify store at <strong className="font-bold text-[#ff6b78]">50% off</strong>, plus a free quick security scan. Book by 10 January.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a href={DEALS_URL} onClick={() => trackEvent('cta_click', { link_text: 'Popup: Claim 50% off', link_url: DEALS_URL })} className="pp-gold text-base">
            Claim 50% off <ArrowRight className="h-5 w-5" />
          </a>
          <button onClick={() => close('maybe_later')} className="rounded-full px-5 py-3 text-sm font-medium text-[#b9b3cf] transition-colors hover:text-white">
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
