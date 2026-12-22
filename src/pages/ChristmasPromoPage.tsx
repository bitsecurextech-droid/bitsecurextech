import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown, Loader2, Lock, MessageCircle, ShieldCheck, ShoppingBag, Globe2, TrendingUp } from 'lucide-react';
import { SEO } from '../components/SEO';
import { supabase } from '../lib/supabase';
import { sendTelegram, formatLeadMessage } from '../lib/telegram';
import { trackEvent } from '../lib/analytics';

// ============================================================
// CHRISTMAS & NEW YEAR PROMO — deals.bitsecurextech.com
// Change the offer here; everything on the page follows.
// ============================================================
const OFFER_END = new Date('2027-01-10T23:59:59Z');
const DISCOUNT = '50%';
const MAIN_SITE = 'https://bitsecurextech.com';
const WHATSAPP = 'https://wa.me/447453402487?text=' + encodeURIComponent("Hi BitSecureX, I'd like to claim the New Year offer.");

// Client links: add a URL to show a name as a link (empty = plain text)
const clients: { name: string; url: string }[] = [
  { name: 'Yemwave', url: 'https://yemwave.com/' },
  { name: 'Ghost Shell', url: 'https://ghostshellops.com' },
  { name: 'Growzaar Creator', url: 'https://www.growzaarcreator.com/' },
  { name: 'Orbit Finance', url: 'https://theorbit-finance.onrender.com' },
  { name: 'Building Blocks Academy', url: 'https://building-blocks-academy.vercel.app' },
  { name: 'Shopify Partner', url: `${'https://bitsecurextech.com'}/shopify-stores` },
];

const faqs = [
  { q: 'When does the offer end?', a: `Book by 10 January 2027 to lock in ${DISCOUNT} off. Your project can start later; the booking date is what counts.` },
  { q: 'What do I get with a website or Shopify store?', a: 'A custom design for your brand, mobile-friendly pages, speed and Google (SEO) setup, contact forms, WhatsApp and analytics, plus launch support. Shopify stores also include theme setup, products, payments and shipping.' },
  { q: 'What is the free quick security scan?', a: 'A light, non-intrusive check of your current website: HTTPS and SSL, security headers, exposed files, outdated software and common misconfigurations. You get a short report with what we found and how to fix it. It is not a full penetration test.' },
  { q: 'Can you scan a website I do not own?', a: 'No. We only scan websites you own or are authorised to test, and you confirm this when you request the scan.' },
  { q: 'Where are you based? Do you work with my country?', a: 'We are a remote team working with businesses across the US, UK, Canada, Australia and more. Everything is handled online, in English.' },
];

const PAGE_CSS = `
@font-face { font-family: 'Fraunces'; font-style: normal; font-weight: 300 900; font-display: swap; src: url('/fonts/fraunces-latin-wght-normal.woff2') format('woff2'); }
.xp { --night:#080716; --plum:#1d1238; --gold:#e8c784; --gold-hi:#fff3d1; --gold-lo:#a8792f; --ivory:#f6f1e7; --mist:#b9b3cf; background:var(--night); color:var(--ivory); }
.xp .serif { font-family: 'Fraunces', Georgia, 'Times New Roman', serif; font-optical-sizing: auto; }
.xp .sky { background:
  radial-gradient(1200px 600px at 78% -10%, rgba(120, 72, 200, .35), transparent 60%),
  radial-gradient(900px 500px at 10% 10%, rgba(58, 40, 120, .45), transparent 65%),
  linear-gradient(180deg, #120c2a 0%, var(--night) 70%); }
.xp .foil { background: linear-gradient(100deg, var(--gold-lo) 0%, var(--gold) 22%, var(--gold-hi) 38%, var(--gold) 52%, #c99a4a 70%, var(--gold-hi) 86%, var(--gold) 100%);
  background-size: 220% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; animation: xp-sheen 7s ease-in-out infinite; }
@keyframes xp-sheen { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
.xp .btn-gold { position:relative; white-space:nowrap; display:inline-flex; align-items:center; justify-content:center; gap:.6rem; border-radius:999px; padding:1.05rem 2rem; font-weight:650; color:#2a1a04;
  background: linear-gradient(180deg, #fff1c9 0%, #f0cf86 38%, #d8a64f 100%);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.85), inset 0 -2px 6px rgba(120,70,10,.35), 0 10px 30px -8px rgba(232,199,132,.55), 0 0 0 1px rgba(255,230,170,.5);
  transition: transform .2s ease, box-shadow .2s ease; }
.xp .btn-gold:hover { transform: translateY(-2px); box-shadow: inset 0 1px 0 rgba(255,255,255,.9), inset 0 -2px 6px rgba(120,70,10,.35), 0 16px 40px -8px rgba(232,199,132,.7), 0 0 0 1px rgba(255,230,170,.7); }
.xp .btn-glass { white-space:nowrap; display:inline-flex; align-items:center; justify-content:center; gap:.55rem; border-radius:999px; padding:1rem 1.7rem; font-weight:600; color:var(--ivory);
  background: linear-gradient(180deg, rgba(255,255,255,.14), rgba(255,255,255,.04)); box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 0 0 1px rgba(255,255,255,.14); backdrop-filter: blur(10px); transition: background .2s; }
.xp .btn-glass:hover { background: linear-gradient(180deg, rgba(255,255,255,.2), rgba(255,255,255,.07)); }
.xp .glass { background: linear-gradient(160deg, rgba(255,255,255,.09), rgba(255,255,255,.02) 55%); box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 0 0 1px rgba(255,255,255,.08), 0 30px 60px -30px rgba(0,0,0,.8); backdrop-filter: blur(14px); }
.xp .red-pill { color:#fff; background: linear-gradient(180deg, #e63946 0%, #b5172b 100%); box-shadow: inset 0 1px 0 rgba(255,255,255,.35), 0 6px 18px -6px rgba(214,40,57,.7); }
.xp .red-text { color:#ff6b78; }
.xp .hairline { box-shadow: 0 0 0 1px rgba(232,199,132,.35); }
.xp :focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
.xp .twinkle { position:absolute; width:3px; height:3px; border-radius:999px; background:#fff; box-shadow:0 0 8px 2px rgba(255,240,200,.7); animation: xp-tw 4s ease-in-out infinite; }
@keyframes xp-tw { 0%,100% { opacity:.15; transform:scale(.6);} 50% { opacity:1; transform:scale(1);} }
.xp .gift { transform: perspective(1400px) rotateY(-14deg) rotateX(6deg); }
.xp .float { animation: xp-float 7s ease-in-out infinite; }
@keyframes xp-float { 0%,100% { transform: translateY(0);} 50% { transform: translateY(-10px);} }
@media (prefers-reduced-motion: reduce) { .xp .foil, .xp .twinkle, .xp .float { animation: none; } }
.xp details > summary::-webkit-details-marker { display:none; }
`;

function useCountdown(end: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, end.getTime() - now);
  return { ended: ms === 0, d: Math.floor(ms / 86400000), h: Math.floor((ms / 3600000) % 24), m: Math.floor((ms / 60000) % 60), s: Math.floor((ms / 1000) % 60) };
}

type Interest = 'Website' | 'Shopify store' | 'Free security scan';

/** The hero centrepiece: a website, gift-wrapped in gold ribbon. */
function GiftedWebsite() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]" aria-hidden="true">
      <div className="absolute -inset-10 rounded-full bg-[radial-gradient(closest-side,rgba(232,199,132,.28),transparent)] blur-2xl" />
      <div className="float relative">
        <div className="gift relative rounded-[22px] p-[1px] [background:linear-gradient(145deg,rgba(255,243,209,.7),rgba(255,255,255,.08)_40%,rgba(232,199,132,.5))]">
          <div className="relative overflow-hidden rounded-[21px] bg-[#0f0b24]">
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b6b]/80" /><span className="h-2.5 w-2.5 rounded-full bg-[#ffd166]/80" /><span className="h-2.5 w-2.5 rounded-full bg-[#06d6a0]/80" />
              <span className="ml-3 flex-1 rounded-full bg-white/10 px-3 py-1 text-[11px] text-[#cfc8e6]">yourbusiness.com</span>
            </div>
            <div className="relative h-[340px] bg-[linear-gradient(160deg,#fbf7ef,#efe6d6)] p-6 text-[#1b1433] sm:h-[360px]">
              <div className="flex items-center justify-between text-[10px] font-semibold text-[#4a3f6b]">
                <span className="serif text-sm font-bold text-[#1b1433]">Your Brand</span>
                <span className="mr-[30%] flex gap-3"><span>Services</span><span>Shop</span></span>
              </div>
              <p className="serif mt-7 max-w-[62%] text-[26px] font-semibold leading-[1.05]">Booked solid in 2027.</p>
              <p className="mt-2 max-w-[58%] text-[11px] leading-snug text-[#4a3f6b]">Your new website, built to turn visitors into paying customers.</p>
              <span className="mt-4 inline-block rounded-full bg-[#1b1433] px-3.5 py-1.5 text-[10px] font-semibold text-white">Book now</span>
              <div className="absolute bottom-5 left-6 grid w-[58%] grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => <div key={i} className="h-16 rounded-lg bg-[linear-gradient(135deg,#d9cbb0,#c4b294)]" />)}
              </div>
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-[74%] w-9 bg-[linear-gradient(90deg,#a8792f,#f3d796_35%,#fff3d1_50%,#e2b866_65%,#a8792f)] shadow-[0_0_18px_rgba(0,0,0,.35)]" />
            <div className="pointer-events-none absolute inset-x-0 top-[66%] h-9 bg-[linear-gradient(180deg,#a8792f,#f3d796_35%,#fff3d1_50%,#e2b866_65%,#a8792f)] shadow-[0_0_18px_rgba(0,0,0,.35)]" />
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,.28)_0%,rgba(255,255,255,0)_32%)]" />
          </div>
        </div>
        <svg viewBox="0 0 160 110" className="absolute left-[74%] top-[66%] w-44 -translate-x-[45%] -translate-y-[58%] drop-shadow-[0_8px_14px_rgba(0,0,0,.45)]">
          <defs>
            <linearGradient id="bowg" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#fff3d1" /><stop offset=".45" stopColor="#e8c784" /><stop offset="1" stopColor="#a8792f" />
            </linearGradient>
          </defs>
          <path d="M80 55 C55 20, 12 18, 14 48 C16 74, 55 70, 80 55Z" fill="url(#bowg)" />
          <path d="M80 55 C105 20, 148 18, 146 48 C144 74, 105 70, 80 55Z" fill="url(#bowg)" />
          <path d="M80 58 C70 80, 58 98, 46 106 L62 104 L72 92 L80 104 L84 90 C86 80, 84 68, 80 58Z" fill="#c99a4a" />
          <path d="M80 58 C92 80, 104 96, 116 104 L100 104 L90 94 L82 104 L80 88Z" fill="#b98a3e" />
          <ellipse cx="80" cy="56" rx="13" ry="11" fill="url(#bowg)" />
          <path d="M30 40 C40 30, 58 34, 70 48" stroke="#fff6dc" strokeOpacity=".7" strokeWidth="2" fill="none" />
        </svg>
        <div className="absolute -right-2 top-6 rotate-[8deg] sm:-right-6">
          <div className="relative rounded-xl px-5 py-3 text-center text-white shadow-[0_12px_30px_-8px_rgba(0,0,0,.6)] ring-1 ring-[#ffd6a0]/60 [background:linear-gradient(180deg,#ef4656,#c1121f_60%,#8f0d18)]">
            <span className="absolute left-1/2 top-1.5 h-2 w-2 -translate-x-1/2 rounded-full bg-[#ffe7b0]" />
            <p className="serif mt-1 text-3xl font-bold leading-none">{DISCOUNT}</p>
            <p className="text-[11px] font-semibold">off until 10 Jan</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChristmasPromoPage() {
  const cd = useCountdown(OFFER_END);
  const [interest, setInterest] = useState<Interest>('Website');
  const [form, setForm] = useState({ name: '', email: '', website: '', message: '', authorised: false });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const pick = (i: Interest) => {
    setInterest(i);
    trackEvent('cta_click', { link_text: `Promo: ${i}` });
    document.getElementById('claim')?.scrollIntoView({ behavior: 'smooth' });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (interest === 'Free security scan' && !form.authorised) return;
    setStatus('loading');
    const service = `Christmas promo: ${interest}`;
    const { error } = await supabase.from('contact_leads').insert({
      name: form.name, email: form.email, company: form.website,
      service, message: `${form.message}${interest === 'Free security scan' ? '\n[Confirmed owner/authorised to test this site]' : ''}`,
    });
    await sendTelegram(formatLeadMessage('Christmas Promo Lead', {
      offer: interest, name: form.name, email: form.email, website: form.website, message: form.message,
      authorised_scan: interest === 'Free security scan' ? 'Yes' : undefined,
    }));
    if (error) { setStatus('error'); return; }
    setStatus('success');
    trackEvent('generate_lead', { form_name: 'Christmas promo', service });
  };

  const input = 'mt-2 w-full rounded-xl border border-white/15 bg-black/30 px-4 py-3.5 text-[var(--ivory)] placeholder:text-[#8f88aa] focus:border-[var(--gold)] focus:outline-none';

  return (
    <div className="xp min-h-screen">
      <style>{PAGE_CSS}</style>
      <SEO
        title={`Don't start 2027 without your own website: ${DISCOUNT} off until 10 January | BitSecureX Tech`}
        description={`Book by 10 January: ${DISCOUNT} off custom business websites and Shopify stores, plus a free quick security scan. We reply within 24 hours.`}
      />

      {/* ===== HERO ===== */}
      <section className="sky relative overflow-hidden">
        {[[8, 18, 0], [22, 62, 1.2], [35, 12, 2.1], [52, 30, 0.6], [64, 8, 1.8], [72, 72, 2.6], [86, 22, 0.9], [93, 55, 3.1], [15, 85, 1.5], [45, 88, 2.4]].map(([x, y, d], i) => (
          <span key={i} className="twinkle" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
        ))}

        <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <a href={MAIN_SITE} className="flex items-center gap-2.5">
            <img src="/icon.webp" alt="" width={36} height={36} className="h-9 w-9 rounded-lg bg-black/40" />
            <span className="text-[17px] font-semibold tracking-tight">BitSecureX Tech</span>
          </a>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-glass px-4 py-2 text-sm"><MessageCircle className="h-4 w-4" /> <span className="hidden sm:inline">WhatsApp us</span><span className="sm:hidden">Chat</span></a>
        </header>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-8 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm text-[var(--gold-hi)] hairline">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff4d5e]" /> <span className="red-text font-semibold">{DISCOUNT} off</span> New Year offer, ends 10 January
            </p>
            <h1 className="serif mt-6 text-[44px] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-6xl lg:text-[60px] xl:text-[76px]">
              Don't start <span className="foil">2027</span> without a website that sells for you.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--mist)]">
              Your customers are searching right now. Get a premium business website or Shopify store at <strong className="red-text font-bold">{DISCOUNT} off</strong>, plus a free security check of the site you have today.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="#claim" onClick={() => trackEvent('cta_click', { link_text: 'Hero: Claim offer' })} className="btn-gold text-[17px]">Claim {DISCOUNT} off my website <ArrowRight className="h-5 w-5" /></a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-glass"><MessageCircle className="h-5 w-5" /> Ask on WhatsApp</a>
            </div>

            {!cd.ended && (
              <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-1" aria-label="Time left on the offer">
                <div className="flex items-baseline tabular-nums">
                  {([['d', cd.d], ['h', cd.h], ['m', cd.m], ['s', cd.s]] as const).map(([l, v], i) => (
                    <span key={l} className="flex items-baseline">
                      {i > 0 && <span className="mx-1.5 text-[var(--gold)]/60">:</span>}
                      <span className="serif text-3xl font-semibold text-[var(--ivory)]">{String(v).padStart(2, '0')}</span>
                      <span className="ml-0.5 text-xs text-[var(--mist)]">{l}</span>
                    </span>
                  ))}
                </div>
                <span className="text-sm text-[var(--mist)]">left at this price</span>
              </div>
            )}

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--mist)]">
              {['Reply within 24 hours', 'No obligation', 'Trusted in 10+ countries'].map((t) => (
                <li key={t} className="flex items-center gap-2"><Check className="h-4 w-4 text-[var(--gold)]" /> {t}</li>
              ))}
            </ul>
          </div>

          <GiftedWebsite />
        </div>
      </section>

      {/* ===== TRUSTED BY ===== */}
      <section className="border-y border-white/[0.07] bg-white/[0.02] py-9">
        <p className="text-center text-sm text-[var(--mist)]">Trusted by businesses worldwide</p>
        <div className="mx-auto mt-4 flex max-w-6xl flex-wrap items-center justify-center gap-x-12 gap-y-3 px-5">
          {clients.map((c) => c.url ? (
            <a key={c.name} href={c.url} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('site_click', { link_text: `Client: ${c.name}`, link_url: c.url })}
              className="serif text-xl font-medium text-[var(--ivory)]/85 underline decoration-[var(--gold)]/40 decoration-1 underline-offset-[6px] transition-colors hover:text-[var(--gold-hi)] hover:decoration-[var(--gold)]">{c.name}</a>
          ) : (
            <span key={c.name} className="serif text-xl font-medium text-[var(--ivory)]/85">{c.name}</span>
          ))}
        </div>
      </section>

      {/* ===== OFFERS ===== */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <h2 className="serif max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">Choose your New Year upgrade</h2>
        <p className="mt-4 max-w-xl text-[var(--mist)]">Two ways to grow, both at <span className="red-text font-semibold">{DISCOUNT} off</span>. And a free security check either way.</p>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {[
            { i: 'Website' as Interest, icon: Globe2, title: 'A business website', pitch: 'For service businesses that want calls, bookings and quote requests.', points: ['Custom design for your brand', 'Fast, mobile-first and Google-ready', 'Contact forms, WhatsApp and analytics', 'Launch support included'] },
            { i: 'Shopify store' as Interest, icon: ShoppingBag, title: 'A Shopify store', pitch: 'For brands ready to sell online, built by a Shopify Partner.', points: ['Premium theme design and setup', 'Products, payments and shipping', 'Product pages built to convert', 'Launch support included'] },
          ].map((o) => (
            <div key={o.title} className="glass relative flex flex-col overflow-hidden rounded-[28px] p-8 sm:p-10">
              <div className="red-pill absolute right-8 top-8 rounded-full px-3.5 py-1 text-sm font-bold">{DISCOUNT} off</div>
              <o.icon className="h-8 w-8 text-[var(--gold)]" />
              <h3 className="serif mt-6 text-3xl font-semibold">{o.title}</h3>
              <p className="mt-2 text-[var(--mist)]">{o.pitch}</p>
              <ul className="mt-7 flex-1 space-y-3">
                {o.points.map((p) => <li key={p} className="flex gap-3"><Check className="mt-0.5 h-5 w-5 shrink-0 text-[var(--gold)]" /> {p}</li>)}
              </ul>
              <button onClick={() => pick(o.i)} className="btn-gold mt-9 w-full">Get my price <ArrowRight className="h-5 w-5" /></button>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col items-start gap-6 rounded-[28px] p-8 hairline sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-5">
            <ShieldCheck className="mt-1 h-9 w-9 shrink-0 text-[var(--gold)]" />
            <div>
              <h3 className="serif text-2xl font-semibold">Free: a quick security scan of your current site</h3>
              <p className="mt-2 max-w-2xl text-[var(--mist)]">We check HTTPS, security headers, exposed files and outdated software, then send you a short report with fixes. Only for sites you own or are authorised to test.</p>
            </div>
          </div>
          <button onClick={() => pick('Free security scan')} className="btn-glass shrink-0">Get my free scan <ArrowRight className="h-5 w-5" /></button>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <h2 className="serif text-4xl font-semibold sm:text-5xl">From booking to launch</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {[
            ['Tell us about your business', 'Fill in the short form or message us on WhatsApp. It takes a minute.'],
            ['Get your plan and price in 24 hours', `A clear plan, timeline and your price with ${DISCOUNT} off, with no obligation.`],
            ['Launch and start getting customers', 'We design, build and launch, then stay on hand to support you.'],
          ].map(([t, b], i) => (
            <li key={t} className="border-t border-[var(--gold)]/40 pt-6">
              <span className="serif text-5xl font-semibold text-[var(--gold)]">{i + 1}</span>
              <h3 className="mt-4 text-xl font-semibold">{t}</h3>
              <p className="mt-2 text-[var(--mist)]">{b}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ===== CLAIM FORM ===== */}
      <section id="claim" className="scroll-mt-6 px-5 pb-24 sm:px-8">
        <div className="glass mx-auto max-w-3xl rounded-[32px] p-7 sm:p-12">
          <h2 className="serif text-center text-4xl font-semibold sm:text-5xl">Claim your offer</h2>
          <p className="mt-3 text-center text-[var(--mist)]">We'll reply within 24 hours with your plan and price.</p>

          {status === 'success' ? (
            <div className="mt-10 text-center">
              <Check className="mx-auto h-12 w-12 rounded-full p-2 text-[#2a1a04] [background:linear-gradient(180deg,#fff3d1,#e8c784)]" />
              <p className="serif mt-5 text-2xl font-semibold">Your {DISCOUNT} off is reserved.</p>
              <p className="mt-2 text-[var(--mist)]">Check your inbox within 24 hours. Want a faster answer? Message us on WhatsApp.</p>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-glass mt-6"><MessageCircle className="h-5 w-5" /> Chat on WhatsApp</a>
            </div>
          ) : (
            <form name="Christmas promo" onSubmit={submit} className="mt-10 space-y-5">
              <fieldset>
                <legend className="text-sm text-[var(--mist)]">I'm interested in</legend>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(['Website', 'Shopify store', 'Free security scan'] as Interest[]).map((i) => (
                    <button type="button" key={i} onClick={() => setInterest(i)} aria-pressed={interest === i}
                      className={`rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${interest === i ? 'text-[#2a1a04] [background:linear-gradient(180deg,#fff3d1,#e8c784)]' : 'border border-white/15 text-[var(--ivory)] hover:border-[var(--gold)]/60'}`}>
                      {i}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-sm text-[var(--mist)]">Your name
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" className={input} placeholder="Jane Smith" />
                </label>
                <label className="block text-sm text-[var(--mist)]">Email
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" className={input} placeholder="jane@company.com" />
                </label>
              </div>
              <label className="block text-sm text-[var(--mist)]">{interest === 'Free security scan' ? 'Website to scan' : 'Current website (if you have one)'}
                <input required={interest === 'Free security scan'} type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className={input} placeholder="https://yourbusiness.com" />
              </label>
              <label className="block text-sm text-[var(--mist)]">What does your business do?
                <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={input} placeholder="A sentence or two is plenty" />
              </label>
              {interest === 'Free security scan' && (
                <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-4 text-sm">
                  <input type="checkbox" required checked={form.authorised} onChange={(e) => setForm({ ...form, authorised: e.target.checked })} className="mt-0.5 h-4 w-4 accent-[#e8c784]" />
                  <span>I own this website or I'm authorised to have it security-tested, and I agree to a light, non-intrusive scan.</span>
                </label>
              )}
              <button type="submit" disabled={status === 'loading'} className="btn-gold w-full text-[17px] disabled:opacity-70">
                {status === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : interest === 'Free security scan' ? <>Request my free scan <ArrowRight className="h-5 w-5" /></> : <>Claim {DISCOUNT} off <ArrowRight className="h-5 w-5" /></>}
              </button>
              {status === 'error' && <p className="text-center text-sm text-[#ffb4a8]">That didn't send. Please message us on WhatsApp and we'll reply right away.</p>}
              <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--mist)]"><Lock className="h-3.5 w-3.5" /> We only use your details to reply. <a href={`${MAIN_SITE}/privacy-policy`} className="underline hover:text-[var(--ivory)]">Privacy Policy</a></p>
            </form>
          )}
        </div>
      </section>

      {/* ===== FAQ ===== */}
      <section className="mx-auto max-w-3xl px-5 pb-24 sm:px-8">
        <h2 className="serif text-4xl font-semibold">Questions, answered</h2>
        <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
          {faqs.map((f) => (
            <details key={f.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                {f.q} <ChevronDown className="h-5 w-5 shrink-0 text-[var(--gold)] transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 leading-relaxed text-[var(--mist)]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ===== CLOSING ===== */}
      <section className="sky relative overflow-hidden px-5 py-24 text-center sm:px-8">
        <h2 className="serif mx-auto max-w-3xl text-4xl font-semibold leading-tight sm:text-6xl">
          Make <span className="foil">2027</span> the year customers find you first.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-[var(--mist)]"><span className="red-text font-semibold">{DISCOUNT} off</span> websites and Shopify stores ends on 10 January.</p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a href="#claim" className="btn-gold text-[17px]">Claim {DISCOUNT} off <ArrowRight className="h-5 w-5" /></a>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn-glass"><MessageCircle className="h-5 w-5" /> Ask on WhatsApp</a>
        </div>
      </section>

      {/* ===== GROWTH (short cross-link) ===== */}
      <section className="px-5 pb-20 sm:px-8">
        <div className="hairline mx-auto flex max-w-6xl flex-col items-start gap-6 rounded-[28px] p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-5">
            <TrendingUp className="mt-1 h-9 w-9 shrink-0 text-[var(--gold)]" />
            <div>
              <h2 className="serif text-2xl font-semibold sm:text-3xl">Already have a store? Get more sales.</h2>
              <p className="mt-2 max-w-2xl text-[var(--mist)]">Reach 800,000+ shoppers with ads, email, SEO and communities. Name your budget, pick your strategies, get a plan in 24 hours.</p>
            </div>
          </div>
          <a href="https://growth.bitsecurextech.com/?utm_source=deals&utm_medium=section&utm_campaign=growth" onClick={() => trackEvent('cta_click', { link_text: 'Promo: Grow my sales' })} className="btn-gold shrink-0">Grow my sales <ArrowRight className="h-5 w-5" /></a>
        </div>
      </section>

      {/* ===== SEE OUR WORK (last section) ===== */}
      <section className="border-t border-white/[0.07] px-5 py-20 sm:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <h2 className="serif text-3xl font-semibold sm:text-4xl">See what we've built</h2>
            <p className="mt-3 max-w-xl text-[var(--mist)]">Browse real websites, stores and security projects we've delivered, and read how they helped each business grow.</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <a href={`${MAIN_SITE}/portfolio`} onClick={() => trackEvent('cta_click', { link_text: 'Promo: View portfolio' })} className="btn-gold">View our portfolio <ArrowRight className="h-5 w-5" /></a>
            <a href={`${MAIN_SITE}/case-studies`} onClick={() => trackEvent('cta_click', { link_text: 'Promo: Read case studies' })} className="btn-glass">Read case studies <ArrowRight className="h-5 w-5" /></a>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/[0.07] px-5 py-8 text-center text-sm text-[var(--mist)]">
        <p>© {new Date().getFullYear()} BitSecureX Tech. <a href={MAIN_SITE} className="underline-offset-4 hover:underline">bitsecurextech.com</a>, <a href="mailto:daniel@bitsecurextech.com" className="underline-offset-4 hover:underline">daniel@bitsecurextech.com</a></p>
        <p className="mt-2"><a href={`${MAIN_SITE}/privacy-policy`} className="hover:text-[var(--ivory)]">Privacy Policy</a> &nbsp;|&nbsp; <a href={`${MAIN_SITE}/terms`} className="hover:text-[var(--ivory)]">Terms of Service</a></p>
      </footer>
    </div>
  );
}
