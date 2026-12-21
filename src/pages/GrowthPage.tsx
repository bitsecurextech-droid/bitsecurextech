import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight, Check, Mail, MessageSquare, Search, ShoppingBag, Users, Megaphone, Target,
  Repeat, Sparkles, Gauge, Share2, CalendarDays, Pin, MessagesSquare, ShieldCheck, Lock, Eye, Globe2,
  ChevronDown, Layers, Star, Quote,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { supabase } from '../lib/supabase';
import { sendTelegram, formatLeadMessage } from '../lib/telegram';
import { trackEvent } from '../lib/analytics';

const MAIN_SITE = 'https://bitsecurextech.com';
const WHATSAPP = 'https://wa.me/447453402487?text=' + encodeURIComponent('Hi BitSecureX, I saw your growth page and want to plan a campaign.');

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

type Stage = 'Attract' | 'Convert' | 'Bring back';
type Strategy = { id: string; name: string; stage: Stage; line: string; icon: typeof Mail; channels: string };

const STRATEGIES: Strategy[] = [
  { id: 'email', name: 'Email marketing', stage: 'Bring back', icon: Mail, channels: 'Klaviyo, Shopify Email', line: 'Welcome, abandoned-cart and win-back flows plus campaigns to our opted-in lists.' },
  { id: 'sms', name: 'SMS marketing', stage: 'Bring back', icon: MessageSquare, channels: 'Consent-based SMS', line: 'Short, timed offers and cart reminders to subscribers who opted in.' },
  { id: 'google-ads', name: 'Google Search Ads', stage: 'Attract', icon: Search, channels: 'Google Ads', line: 'Reach shoppers at the moment they search for what you sell.' },
  { id: 'shopping', name: 'Google Shopping', stage: 'Attract', icon: ShoppingBag, channels: 'Merchant Center, PMax', line: 'Product listings with price and image in front of high-intent buyers.' },
  { id: 'meta', name: 'Facebook and Instagram Ads', stage: 'Attract', icon: Megaphone, channels: 'Meta Ads', line: 'Creative testing, lookalike audiences and scaling on what turns a profit.' },
  { id: 'tiktok', name: 'TikTok Ads', stage: 'Attract', icon: Sparkles, channels: 'TikTok Ads, Spark Ads', line: 'Short video ads that get products discovered by new audiences.' },
  { id: 'pinterest', name: 'Pinterest marketing', stage: 'Attract', icon: Pin, channels: 'Pinterest Ads, organic pins', line: 'Visual discovery for fashion, home, beauty and gift products.' },
  { id: 'reddit', name: 'Reddit marketing', stage: 'Attract', icon: MessagesSquare, channels: 'Reddit threads, Reddit Ads', line: 'Visibility in the recommendation threads where buyers ask for advice.' },
  { id: 'community', name: 'Community promotion', stage: 'Attract', icon: Users, channels: 'Consumer communities, WhatsApp groups', line: 'Product drops shared with interest-matched communities, where the niche fits.' },
  { id: 'creators', name: 'Influencer and UGC content', stage: 'Attract', icon: Share2, channels: 'Creators, UGC videos', line: 'Real people showing your product, used in ads and on product pages.' },
  { id: 'seo', name: 'SEO', stage: 'Attract', icon: Globe2, channels: 'Google organic', line: 'Product, collection and technical SEO that keeps bringing free traffic.' },
  { id: 'retargeting', name: 'Retargeting', stage: 'Bring back', icon: Repeat, channels: 'Meta, Google, TikTok', line: 'Bring back product viewers and cart abandoners with the right reminder.' },
  { id: 'cro', name: 'Conversion rate optimisation', stage: 'Convert', icon: Gauge, channels: 'Shopify store, landing pages', line: 'Sharper product pages, trust signals, bundles and a faster checkout.' },
  { id: 'affiliate', name: 'Affiliate and referral', stage: 'Bring back', icon: Target, channels: 'Affiliate apps, referral codes', line: 'Partners and happy customers rewarded for every sale they bring.' },
  { id: 'seasonal', name: 'Launch and seasonal campaigns', stage: 'Convert', icon: CalendarDays, channels: 'All channels together', line: 'Coordinated pushes for launches, Black Friday, Christmas and sale periods.' },
];

const PLAYBOOK = [
  'Conversion rate optimisation', 'Paid social advertising', 'Meta Ads scaling', 'Google Shopping campaigns', 'Search engine optimisation',
  'Influencer marketing', 'UGC marketing', 'Affiliate marketing', 'Email marketing automation', 'SMS marketing',
  'Retargeting campaigns', 'Product launch campaigns', 'Community-based product promotion', 'Seasonal and holiday campaigns', 'Referral marketing',
  'Landing page funnel optimisation', 'Bundle and upsell optimisation', 'Customer retention and loyalty', 'Shopping intent targeting', 'Multi-channel campaign integration',
];

const BANDS = [
  { range: '$500 – $1,000', name: 'Focused test', points: ['One or two channels', 'One offer, 2–4 weeks of testing', 'Tracking check and weekly report'], value: 750 },
  { range: '$1,000 – $3,000', name: 'Multi-channel', points: ['Two to four channels', 'Creative testing and retargeting', 'Weekly report and monthly review'], value: 2000, featured: true },
  { range: '$3,000 – $5,000+', name: 'Full growth campaign', points: ['Ads, email, SEO and communities together', 'Landing pages and email flows', 'Ongoing optimisation and live dashboard'], value: 4000 },
];

// Real campaign data supplied by BitSecureX (clients anonymised at their request)
const META_BOOSTS = [
  { label: 'Mar 26', views: 4353, reach: 3106, lpv: 273 },
  { label: 'Apr 3', views: 5326, reach: 3843, lpv: 235 },
  { label: 'Apr 10', views: 3707, reach: 3110, lpv: 101 },
  { label: 'Apr 24', views: 2416, reach: 2236, lpv: 99 },
  { label: 'Apr 25', views: 5677, reach: 4938, lpv: 233 },
];
// Weekly shape of organic clicks, redrawn from the Google Search Console chart (Mar–Jun 2024)
const SEO_CURVE = [40, 38, 22, 20, 30, 55, 70, 80, 95, 105, 120, 150, 200, 320, 300, 340, 260, 380, 360, 400, 300, 420, 380, 400];

const PROOF = [
  { src: '/proof/gobike-store-sales.webp', w: 935, h: 462, title: 'E-bike store sales', note: 'Store sales, Nov 2026 vs Nov 2025' },
  { src: '/proof/gobike-meta-ads.webp', w: 1164, h: 448, title: 'E-bike store Meta Ads', note: 'Meta Ads campaigns, Nov 2026' },
  { src: '/proof/meta-jewellery-campaigns.webp', w: 1100, h: 1160, title: 'Jewellery and watch store', note: 'Meta Ads, website-visitor campaigns, Mar 26 – Apr 25' },
  { src: '/proof/shopify-store-sales.webp', w: 745, h: 408, title: 'Shopify store', note: 'Shopify Analytics: gross sales and orders fulfilled' },
  { src: '/proof/seo-online-store.webp', w: 1018, h: 433, title: 'Online store SEO', note: 'Google Search Console, Mar – Jun 2024' },
  { src: '/proof/seo-service-website.webp', w: 1011, h: 386, title: 'Clothing store SEO', note: 'Google Search Console, Nov 2024 – Nov 2025' },
];

const fmt = (n: number) => n.toLocaleString('en-GB');

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function useInView<T extends Element>(threshold = 0.25) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return; }
    const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [seen, threshold]);
  return [ref, seen] as const;
}

function Counter({ to, suffix = '', run, decimals = 0 }: { to: number; suffix?: string; run: boolean; decimals?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setV(to); return; }
    let raf = 0; const start = performance.now(); const dur = 1400;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setV(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return <span className="tnum">{decimals ? v.toFixed(decimals) : fmt(Math.round(v))}{suffix}</span>;
}

function Sparkline({ data, run, h = 120 }: { data: number[]; run: boolean; h?: number }) {
  const w = 480; const max = Math.max(...data);
  const pts = data.map((d, i) => [(i / (data.length - 1)) * w, h - 8 - (d / max) * (h - 20)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${w} ${h} L0 ${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="g-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2f7bff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#2f7bff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={w} y1={h * f} y2={h * f} stroke="#dbe6f7" strokeWidth="1" />)}
      <path d={area} fill="url(#g-area)" className={`gx-fade ${run ? 'on' : ''}`} />
      <path d={line} fill="none" stroke="#2f7bff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
        pathLength={1} className={`gx-draw ${run ? 'on' : ''}`} style={{ filter: 'drop-shadow(0 4px 10px rgba(47,123,255,.45))' }} />
    </svg>
  );
}

function Bars({ run }: { run: boolean }) {
  const max = Math.max(...META_BOOSTS.map((b) => b.views));
  return (
    <div className="grid grid-cols-5 gap-3 items-end h-40" role="img" aria-label="Views per campaign, from 2,416 to 5,677">
      {META_BOOSTS.map((b, i) => (
        <div key={b.label} className="flex flex-col items-center gap-2 h-full justify-end group">
          <span className="text-[11px] font-semibold text-[#0b1b33] opacity-0 group-hover:opacity-100 transition-opacity tnum">{fmt(b.views)}</span>
          <div className="gx-bar w-full rounded-t-lg" style={{ height: run ? `${(b.views / max) * 100}%` : '0%', transitionDelay: `${i * 90}ms` }} />
          <span className="text-[11px] text-[#5b6b85]">{b.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const CSS = `
.gx{--ink:#0b1b33;--muted:#5b6b85;--blue:#2f7bff;--blue2:#1250d6;--sky:#7cc4ff;--line:#dbe6f7;background:#f6f9ff;color:var(--ink);font-family:Inter,'Inter Fallback',system-ui,sans-serif}
.gx .tnum{font-variant-numeric:tabular-nums}
.gx .bg-mesh{background:radial-gradient(900px 500px at 85% -10%,rgba(47,123,255,.22),transparent 60%),radial-gradient(700px 420px at -10% 20%,rgba(124,196,255,.28),transparent 60%),linear-gradient(180deg,#f6f9ff,#eef4ff)}
.gx .glass{background:rgba(255,255,255,.62);border:1px solid rgba(255,255,255,.9);box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 20px 50px -24px rgba(18,80,214,.35),0 2px 6px rgba(11,27,51,.04);backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);border-radius:22px}
.gx .glass-dark{background:linear-gradient(160deg,rgba(18,40,90,.92),rgba(8,22,52,.92));border:1px solid rgba(124,196,255,.25);box-shadow:0 30px 80px -30px rgba(18,80,214,.7),0 0 0 1px rgba(255,255,255,.04) inset;backdrop-filter:blur(20px);border-radius:26px;color:#eaf2ff}
.gx .lift{transition:transform .35s cubic-bezier(.2,.8,.2,1),box-shadow .35s,border-color .35s}
.gx .lift:hover{transform:translateY(-4px);box-shadow:0 1px 0 rgba(255,255,255,.9) inset,0 28px 60px -24px rgba(47,123,255,.55),0 0 0 1px rgba(47,123,255,.25)}
.gx .btn{display:inline-flex;align-items:center;gap:.55rem;border-radius:999px;padding:.95rem 1.5rem;font-weight:600;transition:transform .25s,box-shadow .25s,background .25s}
.gx .btn-blue{background:linear-gradient(180deg,#3d86ff,#1f5fe6);color:#fff;box-shadow:0 10px 30px -10px rgba(47,123,255,.8),0 1px 0 rgba(255,255,255,.35) inset}
.gx .btn-blue:hover{transform:translateY(-2px);box-shadow:0 16px 40px -10px rgba(47,123,255,.95),0 0 0 6px rgba(47,123,255,.12)}
.gx .btn-ghost{background:rgba(255,255,255,.7);color:var(--ink);border:1px solid var(--line)}
.gx .btn-ghost:hover{transform:translateY(-2px);border-color:rgba(47,123,255,.45);box-shadow:0 10px 28px -14px rgba(47,123,255,.6)}
.gx .glow{position:relative}
.gx .glow:before{content:'';position:absolute;inset:-1px;border-radius:inherit;padding:1px;background:linear-gradient(140deg,rgba(124,196,255,.9),rgba(47,123,255,.1) 40%,rgba(47,123,255,.6));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;pointer-events:none}
.gx .gx-draw{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.8s cubic-bezier(.4,0,.2,1)}
.gx .gx-draw.on{stroke-dashoffset:0}
.gx .gx-fade{opacity:0;transition:opacity 1.2s .6s}
.gx .gx-fade.on{opacity:1}
.gx .gx-bar{background:linear-gradient(180deg,#7cc4ff,#2f7bff);box-shadow:0 8px 20px -8px rgba(47,123,255,.8);transition:height 1s cubic-bezier(.2,.8,.2,1),filter .25s}
.gx .gx-bar:hover{filter:brightness(1.12)}
.gx .meter{height:10px;border-radius:99px;background:#e6eefb;overflow:hidden}
.gx .meter>i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7cc4ff,#2f7bff);box-shadow:0 0 18px rgba(47,123,255,.6);transition:width 1.4s cubic-bezier(.2,.8,.2,1)}

.gx .chip{white-space:nowrap;border:1px solid var(--line);background:rgba(255,255,255,.75);border-radius:999px;padding:.5rem .95rem;font-size:14px;font-weight:500;transition:all .25s}
.gx .chip:hover{border-color:rgba(47,123,255,.5);color:var(--blue2)}
.gx .chip[aria-pressed=true]{background:linear-gradient(180deg,#3d86ff,#1f5fe6);color:#fff;border-color:transparent;box-shadow:0 8px 22px -10px rgba(47,123,255,.9)}
.gx .card-pick[aria-pressed=true]{border-color:rgba(47,123,255,.7);box-shadow:0 0 0 3px rgba(47,123,255,.18),0 24px 50px -24px rgba(47,123,255,.6)}
.gx .field{margin-top:.45rem;width:100%;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.85);padding:.85rem 1rem;color:var(--ink);transition:border-color .2s,box-shadow .2s}
.gx .field:focus{outline:none;border-color:var(--blue);box-shadow:0 0 0 4px rgba(47,123,255,.15)}
.gx .orb{position:absolute;border-radius:50%;filter:blur(60px);pointer-events:none}
.gx .reveal{opacity:0;transform:translateY(14px);transition:opacity .8s,transform .8s cubic-bezier(.2,.8,.2,1)}
.gx .reveal.on{opacity:1;transform:none}
.gx :focus-visible{outline:2px solid var(--blue);outline-offset:3px}
@media (prefers-reduced-motion:reduce){.gx *{transition:none!important;animation:none!important}.gx .gx-draw{stroke-dashoffset:0}.gx .gx-fade,.gx .reveal{opacity:1;transform:none}}
`;

const FAQS = [
  { q: 'Does my budget include ad spend?', a: 'Your plan shows exactly how much goes to ad spend and how much to our management fee, before you agree to anything. You can set the split, and the ad money is paid straight to Google, Meta or TikTok.' },
  { q: 'How soon will I see results?', a: 'Traffic usually starts in the first week of a paid campaign. Sales take longer: most stores need 2–4 weeks of testing before we scale what works. SEO takes 3–6 months.' },
  { q: 'Is there a minimum contract?', a: 'No long lock-in. Campaigns run month to month, and we agree the first test period with you before we start.' },
  { q: 'Which businesses do you work with?', a: 'Mainly Shopify and online stores (fashion, jewellery, beauty, home, gadgets, e-bikes and more), plus service businesses that want leads. We tell you honestly if our audience is not a fit for your product.' },
  { q: 'How do I know the results are real?', a: 'You get weekly reports with spend, traffic, orders and revenue, checked against your own store orders, not just what the ad platforms claim. You keep full access to your ad accounts and store.' },
  { q: 'Is my data and my customers\u2019 data safe?', a: 'Yes. We only use consent-based lists, never share or sell member details, and keep client names private unless you ask to be featured.' },
];

type Review = { id: string; name: string; role: string | null; company: string | null; rating: number; text: string };

function TestimonialPage() {
  const [f, setF] = useState({ name: '', business: '', show: 'anonymous', rating: 5, text: '', consent: false });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.consent) return;
    setStatus('loading');
    try {
      const { error } = await supabase.from('public_reviews').insert({
        name: f.name, role: f.business || null, company: f.show === 'named' ? f.business : null,
        project: `Growth testimonial (${f.show === 'named' ? 'show name and business' : 'show first name and business type only'})`,
        rating: f.rating, text: f.text, status: 'Pending',
      });
      if (error) throw error;
    } catch { setStatus('error'); return; }
    void sendTelegram(formatLeadMessage('New Client Testimonial', { name: f.name, business: f.business, display: f.show, rating: `${f.rating}/5`, testimonial: f.text }));
    setStatus('success');
    trackEvent('form_submitted', { form_name: 'Growth testimonial' });
  };
  return (
    <section className="bg-mesh min-h-[80vh] pt-16 pb-24">
      <div className="mx-auto max-w-2xl px-5">
        <h1 className="text-[34px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.08]">How was working with us?</h1>
        <p className="mt-4 text-[17px] text-[var(--muted)]">A few honest lines help other business owners decide. It takes a minute.</p>
        {status === 'success' ? (
          <div className="glass glow mt-10 p-10 text-center">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--blue)] text-white shadow-[0_0_30px_rgba(47,123,255,.7)]"><Check className="h-7 w-7" /></span>
            <h2 className="mt-5 text-[24px] font-bold">Thank you</h2>
            <p className="mt-2 text-[var(--muted)]">Your words mean a lot to us. We'll show them exactly as you chose.</p>
            <a href="/" className="btn btn-ghost mt-6">Back to BitSecureX Growth</a>
          </div>
        ) : (
          <form name="growth-testimonial" onSubmit={submit} className="glass glow mt-10 p-6 md:p-8 grid gap-5">
            <div className="grid md:grid-cols-2 gap-5">
              <label className="text-[14px] font-medium">Your name<input required name="name" className="field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
              <label className="text-[14px] font-medium">Business or type of business<input required name="business" className="field" placeholder="e.g. Painting company, UK" value={f.business} onChange={(e) => setF({ ...f, business: e.target.value })} /></label>
            </div>
            <div>
              <p className="text-[14px] font-medium">Rating</p>
              <div className="mt-2 flex gap-1.5" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} role="radio" aria-checked={f.rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`} onClick={() => setF({ ...f, rating: n })}>
                    <Star className={`h-7 w-7 transition-colors ${n <= f.rating ? 'fill-[#2f7bff] text-[#2f7bff] drop-shadow-[0_0_8px_rgba(47,123,255,.6)]' : 'text-[#c5d3ea]'}`} />
                  </button>
                ))}
              </div>
            </div>
            <label className="text-[14px] font-medium">Your experience<textarea required name="testimonial" rows={5} className="field" placeholder="What did we do, and what changed for your business?" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></label>
            <div>
              <p className="text-[14px] font-medium">How should we show it?</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" className="chip" aria-pressed={f.show === 'anonymous'} onClick={() => setF({ ...f, show: 'anonymous' })}>First name and business type only</button>
                <button type="button" className="chip" aria-pressed={f.show === 'named'} onClick={() => setF({ ...f, show: 'named' })}>Full name and business name</button>
              </div>
            </div>
            <label className="flex gap-3 text-[14px] text-[var(--muted)]">
              <input type="checkbox" required className="mt-1 h-4 w-4 accent-[#2f7bff]" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />
              I agree that BitSecureX Tech may publish this testimonial on its websites as chosen above.
            </label>
            <button type="submit" disabled={status === 'loading'} className="btn btn-blue justify-center disabled:opacity-70">{status === 'loading' ? 'Sending…' : 'Send my testimonial'}</button>
            {status === 'error' && <p role="alert" className="text-[14px] text-red-600">That didn't send. Please try again.</p>}
          </form>
        )}
      </div>
    </section>
  );
}

function displayName(r: Review) {
  const first = r.name.trim().split(/\s+/)[0];
  return r.company ? `${r.name}, ${r.company}` : `${first}${r.role ? `, ${r.role}` : ''}`;
}

type Mode = 'pick' | 'combined';

export function GrowthPage() {
  const [heroRef, heroOn] = useInView<HTMLDivElement>(0.2);
  const [audRef, audOn] = useInView<HTMLDivElement>();
  const [resRef, resOn] = useInView<HTMLDivElement>(0.15);

  const [stageFilter, setStageFilter] = useState<'All' | Stage>('All');
  const [picked, setPicked] = useState<string[]>([]);
  const [mode, setMode] = useState<Mode>('pick');
  const [showPlaybook, setShowPlaybook] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', store: '', whatsapp: '', currency: 'USD', budget: '', goal: 'More sales', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [proof, setProof] = useState<number | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const isTestimonial = typeof window !== 'undefined' && window.location.pathname.replace(/\/$/, '').endsWith('/testimonial');
  useEffect(() => {
    supabase.from('public_reviews').select('id,name,role,company,rating,text').eq('status', 'Approved').like('project', 'Growth testimonial%')
      .order('created_at', { ascending: false }).limit(6)
      .then(({ data }) => { if (data) setReviews(data as Review[]); }, () => {});
  }, []);
  useEffect(() => {
    if (proof === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setProof(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [proof]);

  const shown = useMemo(() => STRATEGIES.filter((s) => stageFilter === 'All' || s.stage === stageFilter), [stageFilter]);
  const toggle = (id: string) => {
    setMode('pick');
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };
  const toPlan = () => { const el = document.getElementById('plan'); if (el) el.scrollIntoView({ behavior: 'smooth' }); else window.location.href = '/#plan'; };

  const totals = useMemo(() => META_BOOSTS.reduce((a, b) => ({ views: a.views + b.views, reach: a.reach + b.reach, lpv: a.lpv + b.lpv }), { views: 0, reach: 0, lpv: 0 }), []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'pick' && picked.length === 0) { setMode('combined'); }
    setStatus('loading');
    const names = STRATEGIES.filter((s) => picked.includes(s.id)).map((s) => s.name);
    const strategyText = mode === 'combined' || names.length === 0 ? 'Recommend a combined strategy' : names.join(', ');
    const budget = `${form.currency} ${form.budget}`;
    try {
      const { error } = await supabase.from('contact_leads').insert({
        name: form.name, email: form.email, company: form.store,
        service: 'Growth campaign plan',
        message: `Budget: ${budget}\nGoal: ${form.goal}\nStrategies: ${strategyText}\nWhatsApp: ${form.whatsapp || '-'}\n\n${form.message}`,
      });
      if (error) throw error;
    } catch {
      setStatus('error');
      return;
    }
    void sendTelegram(formatLeadMessage('Growth Campaign Request', {
      name: form.name, email: form.email, store: form.store, whatsapp: form.whatsapp, budget, goal: form.goal, strategies: strategyText, message: form.message,
    }));
    setStatus('success');
    trackEvent('generate_lead', { form_name: 'Growth plan', budget, strategies: strategyText });
  };

  return (
    <div className="gx min-h-screen overflow-x-hidden">
      <style>{CSS}</style>
      <SEO
        title="Reach 800,000+ shoppers and grow your store | BitSecureX Growth"
        description="Consumer audience of 800,000+, tested e-commerce strategies and transparent reporting. Name your budget, pick your strategies, get a campaign plan in 24 hours."
      />

      {/* NAV */}
      <header className="sticky top-0 z-40">
        <div className="mx-auto max-w-7xl px-5 pt-4">
          <nav className="glass flex items-center justify-between px-5 py-3" aria-label="Main">
            <a href="/" className="flex items-center gap-2.5 font-bold tracking-tight text-[17px]">
              <img src="/icon.webp" alt="" width={28} height={28} className="h-7 w-7" />
              BitSecureX <span className="text-[var(--blue)]">Growth</span>
            </a>
            <div className="hidden md:flex items-center gap-7 text-[14.5px] text-[var(--muted)]">
              <a href="/#audience" className="hover:text-[var(--ink)] transition-colors">Audience</a>
              <a href="/#results" className="hover:text-[var(--ink)] transition-colors">Results</a>
              <a href="/#strategies" className="hover:text-[var(--ink)] transition-colors">Strategies</a>
              <a href="/#budget" className="hover:text-[var(--ink)] transition-colors">Budget</a>
            </div>
            <button onClick={() => { trackEvent('cta_click', { link_text: 'Nav: Plan my campaign' }); toPlan(); }} className="btn btn-blue !py-2.5 !px-4 text-[14px] whitespace-nowrap"><span className="sm:hidden">Get a plan</span><span className="hidden sm:inline">Plan my campaign</span></button>
          </nav>
        </div>
      </header>

      {isTestimonial ? <TestimonialPage /> : (<>
      {/* HERO */}
      <section className="bg-mesh relative -mt-[76px] pt-[120px] pb-20 md:pb-28">
        <div className="orb w-[420px] h-[420px] bg-[#7cc4ff]/40 -right-24 top-24" />
        <div ref={heroRef} className="relative mx-auto max-w-7xl px-5 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full glass !rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[var(--blue2)]">
              <span className="h-2 w-2 rounded-full bg-[var(--blue)] shadow-[0_0_12px_#2f7bff]" /> E-commerce growth partner · Shopify Partner
            </p>
            <h1 className="mt-6 text-[42px] leading-[1.04] md:text-[64px] font-bold tracking-[-0.035em]">
              Put your products in front of <span className="bg-gradient-to-r from-[#1250d6] to-[#2f9bff] bg-clip-text text-transparent">800,000+ shoppers.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[18px] leading-relaxed text-[var(--muted)]">
              We combine our own consumer audience with paid ads, email, SEO and communities, then report every dollar spent and every order it brought. You name the budget. We build the plan around it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button onClick={() => { trackEvent('cta_click', { link_text: 'Hero: Plan my campaign' }); toPlan(); }} className="btn btn-blue">Plan my campaign <ArrowRight className="h-4 w-4" /></button>
              <a href="#results" className="btn btn-ghost">See results</a>
            </div>
          </div>

          {/* Glass dashboard */}
          <div className={`glass glow p-5 md:p-6 reveal ${heroOn ? 'on' : ''}`}>
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-[var(--muted)]">Network overview</p>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--blue2)]"><span className="h-1.5 w-1.5 rounded-full bg-[var(--blue)] animate-pulse" /> Audience snapshot</span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {[{ n: 800, s: 'K+', l: 'Audience reach' }, { n: 300, s: 'K+', l: 'Consumers' }, { n: 85, s: '%', l: 'Based in the UK' }].map((k) => (
                <div key={k.l} className="rounded-2xl bg-white/80 border border-white p-3.5 lift">
                  <p className="text-[22px] sm:text-[26px] md:text-[30px] font-bold tracking-tight text-[var(--ink)]"><Counter to={k.n} suffix={k.s} run={heroOn} /></p>
                  <p className="text-[12px] text-[var(--muted)] mt-0.5">{k.l}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl bg-white/80 border border-white p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-[13px] font-semibold">Organic clicks, client SEO campaign</p>
                <p className="text-[13px] font-bold text-[var(--blue2)] tnum">16.9K</p>
              </div>
              <p className="text-[11.5px] text-[var(--muted)]">Mar – Jun 2024 · trend redrawn from Google Search Console</p>
              <div className="mt-3"><Sparkline data={SEO_CURVE} run={heroOn} /></div>
            </div>
            <p className="mt-3 text-[11.5px] text-[var(--muted)]">Audience: our combined newsletter lists, paid subscribers and Shopify store newsletter leads.</p>
          </div>
        </div>
      </section>

      {/* PROOF STRIP */}
      <section className="py-10 border-y border-[var(--line)] bg-white/60">
        <div className="mx-auto max-w-7xl px-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-[15px] font-semibold text-[#8796ad]">
          <span className="text-[13px] font-medium text-[var(--muted)] w-full text-center md:w-auto">Trusted by businesses worldwide</span>
          {['Yemwave', 'Ghost Shell', 'Growzaar Creator', 'Orbit Finance', 'Building Blocks Academy'].map((c) => <span key={c}>{c}</span>)}
          <span className="inline-flex items-center gap-1.5 text-[var(--blue2)]"><ShoppingBag className="h-4 w-4" /> Shopify Partner</span>
        </div>
      </section>

      {/* AUDIENCE */}
      <section id="audience" className="py-20 md:py-28">
        <div ref={audRef} className="mx-auto max-w-7xl px-5 grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <h2 className="text-[34px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.08]">An audience that already buys online.</h2>
            <p className="mt-5 text-[17px] text-[var(--muted)] leading-relaxed max-w-lg">Our reach is built from opted-in lists, not rented followers. We match your product to the part of the audience it suits, then add paid and organic channels around it.</p>
            <div className="mt-8 grid sm:grid-cols-2 gap-3">
              {[
                { t: 'Newsletter email lists', d: 'Opted-in subscribers to our consumer newsletters' },
                { t: 'Paid subscribers', d: 'Subscribers on our paid consumer lists' },
                { t: 'E-commerce shop leads', d: 'Newsletter leads from e-commerce shops' },
                { t: 'Shopify store leads', d: 'Newsletter sign-ups from the Shopify stores we run' },
              ].map((s) => (
                <div key={s.t} className="glass lift p-4">
                  <p className="font-semibold text-[15px]">{s.t}</p>
                  <p className="text-[13.5px] text-[var(--muted)] mt-1">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="glass glow p-6 md:p-8">
            <p className="text-[13px] font-semibold text-[var(--muted)]">Where the audience is</p>
            <div className="mt-6 space-y-6">
              {[{ c: 'United Kingdom', p: 85 }, { c: 'Rest of world', p: 15, note: 'US, Australia, Germany, Italy and others' }].map((r) => (
                <div key={r.c}>
                  <div className="flex items-baseline justify-between">
                    <p className="font-semibold">{r.c}</p>
                    <p className="text-[22px] font-bold text-[var(--blue2)]"><Counter to={r.p} suffix="%" run={audOn} /></p>
                  </div>
                  <div className="meter mt-2"><i style={{ width: audOn ? `${r.p}%` : '0%' }} /></div>
                  {r.note && <p className="mt-1.5 text-[12.5px] text-[var(--muted)]">{r.note}</p>}
                </div>
              ))}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/80 border border-white p-4"><p className="text-[28px] font-bold tracking-tight"><Counter to={800} suffix="K+" run={audOn} /></p><p className="text-[12.5px] text-[var(--muted)]">Total reach across all lists</p></div>
              <div className="rounded-2xl bg-white/80 border border-white p-4"><p className="text-[28px] font-bold tracking-tight"><Counter to={300} suffix="K+" run={audOn} /></p><p className="text-[12.5px] text-[var(--muted)]">Consumers on our lists</p></div>
            </div>
            <p className="mt-4 text-[12px] text-[var(--muted)]">Which part of the audience a campaign reaches depends on your niche, budget and each channel's rules.</p>
          </div>
        </div>
      </section>

      {/* RESULTS DASHBOARD */}
      <section id="results" className="py-20 md:py-28 relative bg-[linear-gradient(180deg,#eef4ff,#f6f9ff)]">
        <div ref={resRef} className="mx-auto max-w-7xl px-5">
          <h2 className="text-[34px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.08] max-w-2xl">Results from real campaigns.</h2>
          <p className="mt-4 text-[17px] text-[var(--muted)] max-w-2xl">Numbers taken from the ad platforms and stores themselves. Clients are kept anonymous; the original screenshots are below.</p>

          <div className="mt-10 grid lg:grid-cols-3 gap-5">
            {/* E-bike store case */}
            <article className="glass-dark lift p-6 md:p-8 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-semibold text-[var(--sky)]">Australian e-bike store · Google Ads, Meta Ads, email and SEO</p>
                  <h3 className="text-[22px] md:text-[26px] font-bold mt-1 text-white">Sales more than doubled year on year in November 2026</h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold text-[var(--sky)]"><ShieldCheck className="h-3.5 w-3.5" /> Store and Meta Ads data</span>
              </div>
              <div className="mt-7 grid md:grid-cols-[1.2fr_1fr] gap-8 items-end">
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { l: 'Total sales', v: <>A$<Counter to={498821} run={resOn} /></> },
                    { l: 'Orders', v: <Counter to={343} run={resOn} /> },
                    { l: 'Sales vs Nov 2025', v: <>+<Counter to={116} suffix="%" run={resOn} /></> },
                    { l: 'Orders vs Nov 2025', v: <>+<Counter to={147} suffix="%" run={resOn} /></> },
                  ].map((k) => (
                    <div key={k.l} className="rounded-2xl bg-white/[.06] border border-white/10 p-4">
                      <p className="text-[22px] md:text-[24px] font-bold tracking-tight text-white">{k.v}</p>
                      <p className="text-[12px] text-[#9fb6d9] mt-0.5">{k.l}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#9fb6d9] mb-3">Total sales, November</p>
                  {[{ y: '2025', v: 231096 }, { y: '2026', v: 498821 }].map((r) => (
                    <div key={r.y} className="flex items-center gap-3 mb-3">
                      <span className="w-10 text-[13px] text-[#cfe0fb]">{r.y}</span>
                      <div className="flex-1 h-9 rounded-xl bg-white/[.06] overflow-hidden">
                        <div className="h-full rounded-xl bg-gradient-to-r from-[#7cc4ff] to-[#2f7bff] shadow-[0_0_24px_rgba(47,123,255,.7)] transition-[width] duration-[1400ms] ease-out flex items-center justify-end pr-3"
                          style={{ width: resOn ? `${(r.v / 498821) * 100}%` : '0%' }}>
                          <span className="text-[12.5px] font-semibold text-white tnum">A${fmt(r.v)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  <p className="mt-2 text-[11.5px] text-[#9fb6d9]">Meta Ads alone reported 216 purchases at 14.85x return on ad spend. We report the store's real orders, not platform claims.</p>
                </div>
              </div>
            </article>

            {/* Meta case */}
            <article className="glass lift p-6 lg:col-span-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[12.5px] font-semibold text-[var(--blue2)]">Jewellery and watch store · Facebook and Instagram Ads</p>
                  <h3 className="text-[20px] font-bold mt-1">5 website-visitor campaigns, Mar 26 – Apr 25</h3>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8f1ff] px-3 py-1 text-[12px] font-semibold text-[var(--blue2)]"><ShieldCheck className="h-3.5 w-3.5" /> Meta Ads data</span>
              </div>
              <div className="mt-6 grid sm:grid-cols-[1fr_1.4fr] gap-6 items-end">
                <div className="grid grid-cols-3 sm:grid-cols-1 gap-3">
                  {[{ l: 'Views', v: totals.views }, { l: 'People reached', v: totals.reach }, { l: 'Landing page views', v: totals.lpv }].map((k) => (
                    <div key={k.l} className="rounded-2xl bg-white/80 border border-white p-3.5">
                      <p className="text-[24px] font-bold tracking-tight"><Counter to={k.v} run={resOn} /></p>
                      <p className="text-[12px] text-[var(--muted)]">{k.l}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-[var(--muted)] mb-3">Views per campaign</p>
                  <Bars run={resOn} />
                </div>
              </div>
            </article>

            {/* Shopify case */}
            <article className="glass-dark lift p-6 flex flex-col">
              <p className="text-[12.5px] font-semibold text-[var(--sky)]">Shopify store · launch period</p>
              <h3 className="text-[20px] font-bold mt-1">Store set up, launched and selling</h3>
              <div className="mt-6 space-y-4 flex-1">
                <div><p className="text-[34px] font-bold tracking-tight text-white"><Counter to={137} run={resOn} /></p><p className="text-[12.5px] text-[#9fb6d9]">Orders fulfilled</p></div>
                <div><p className="text-[34px] font-bold tracking-tight text-white">$<Counter to={2828} run={resOn} /></p><p className="text-[12.5px] text-[#9fb6d9]">Gross sales</p></div>
                <div><p className="text-[34px] font-bold tracking-tight text-white"><Counter to={5.88} decimals={2} suffix="%" run={resOn} /></p><p className="text-[12.5px] text-[#9fb6d9]">Returning customer rate</p></div>
              </div>
              <p className="mt-5 text-[11.5px] text-[#9fb6d9]">Source: Shopify Analytics</p>
            </article>

            {/* SEO cases */}
            <article className="glass lift p-6">
              <p className="text-[12.5px] font-semibold text-[var(--blue2)]">Online store · SEO</p>
              <h3 className="text-[20px] font-bold mt-1">Organic clicks up about tenfold in 3 months</h3>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/80 border border-white p-3.5"><p className="text-[24px] font-bold">16.9K</p><p className="text-[12px] text-[var(--muted)]">Clicks</p></div>
                <div className="rounded-2xl bg-white/80 border border-white p-3.5"><p className="text-[24px] font-bold">408K</p><p className="text-[12px] text-[var(--muted)]">Impressions</p></div>
              </div>
              <p className="mt-4 text-[12px] text-[var(--muted)]">Mar – Jun 2024 · 4.1% click rate · Google Search Console</p>
            </article>
            <article className="glass lift p-6">
              <p className="text-[12.5px] font-semibold text-[var(--blue2)]">Clothing store · SEO</p>
              <h3 className="text-[20px] font-bold mt-1">Search impressions jumped in October 2025</h3>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/80 border border-white p-3.5"><p className="text-[24px] font-bold">6.56K</p><p className="text-[12px] text-[var(--muted)]">Clicks</p></div>
                <div className="rounded-2xl bg-white/80 border border-white p-3.5"><p className="text-[24px] font-bold">155K</p><p className="text-[12px] text-[var(--muted)]">Impressions</p></div>
              </div>
              <p className="mt-4 text-[12px] text-[var(--muted)]">Nov 2024 – Nov 2025 · 4.2% click rate · Google Search Console</p>
            </article>
            <article className="glass lift p-6 flex flex-col justify-between">
              <div>
                <p className="text-[12.5px] font-semibold text-[var(--blue2)]">How we report</p>
                <h3 className="text-[20px] font-bold mt-1">One store truth, not platform claims</h3>
                <p className="mt-3 text-[14px] text-[var(--muted)] leading-relaxed">Google and Meta each count the same sale. We reconcile ad reports against your real Shopify orders, so you see true cost per order and true return on spend.</p>
              </div>
              <button onClick={toPlan} className="btn btn-ghost mt-5 self-start">Get a tracked plan <ArrowRight className="h-4 w-4" /></button>
            </article>
          </div>
        </div>
      </section>

      {/* PROOF GALLERY */}
      <section id="proof" className="pb-20 md:pb-28 bg-[#f6f9ff]">
        <div className="mx-auto max-w-7xl px-5">
          <h3 className="text-[26px] md:text-[32px] font-bold tracking-[-0.02em]">The original screenshots</h3>
          <p className="mt-2 text-[15px] text-[var(--muted)]">Straight from Meta, Shopify and Google. Tap any screenshot to see it full size.</p>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PROOF.map((p, i) => (
              <button key={p.src} type="button" onClick={() => { setProof(i); trackEvent('cta_click', { link_text: `Proof: ${p.title}` }); }}
                className="glass lift text-left p-3 group">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-white border border-[var(--line)]">
                  <img src={p.src} alt={`${p.title}: ${p.note}`} width={p.w} height={p.h} loading="lazy" decoding="async"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]" />
                </div>
                <p className="mt-3 px-1 font-semibold text-[15px]">{p.title}</p>
                <p className="px-1 pb-1 text-[12.5px] text-[var(--muted)]">{p.note}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {proof !== null && (
        <div role="dialog" aria-modal="true" aria-label={PROOF[proof].title} onClick={() => setProof(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1b33]/70 backdrop-blur-md p-4">
          <figure onClick={(e) => e.stopPropagation()} className="glass max-h-[92vh] max-w-5xl w-full overflow-auto p-3">
            <div className="flex items-center justify-between px-2 pb-2">
              <figcaption className="text-[14px]"><b>{PROOF[proof].title}</b> <span className="text-[var(--muted)]">· {PROOF[proof].note}</span></figcaption>
              <button autoFocus onClick={() => setProof(null)} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full bg-white border border-[var(--line)] text-[18px]">×</button>
            </div>
            <img src={PROOF[proof].src} alt={`${PROOF[proof].title}: ${PROOF[proof].note}`} className="w-full h-auto rounded-xl bg-white" />
          </figure>
        </div>
      )}

      {/* STRATEGIES */}
      <section id="strategies" className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="text-[34px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.08]">15 strategies. Pick yours, or let us combine them.</h2>
              <p className="mt-4 text-[17px] text-[var(--muted)] max-w-2xl">Tap the strategies you want; they go straight into your plan below. Most stores grow fastest with two to four working together.</p>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by stage">
              {(['All', 'Attract', 'Convert', 'Bring back'] as const).map((s) => (
                <button key={s} className="chip" aria-pressed={stageFilter === s} onClick={() => setStageFilter(s)}>{s}</button>
              ))}
            </div>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {shown.map((s) => {
              const on = picked.includes(s.id);
              const Icon = s.icon;
              return (
                <button key={s.id} type="button" aria-pressed={on} onClick={() => { toggle(s.id); trackEvent('cta_click', { link_text: `Strategy: ${s.name}` }); }}
                  className="glass lift card-pick text-left p-5 group">
                  <div className="flex items-start justify-between">
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-b from-[#e8f1ff] to-white border border-white shadow-[0_8px_20px_-10px_rgba(47,123,255,.6)] text-[var(--blue2)] group-hover:scale-105 transition-transform"><Icon className="h-5 w-5" /></span>
                    <span className={`grid h-6 w-6 place-items-center rounded-full border transition-all ${on ? 'bg-[var(--blue)] border-[var(--blue)] text-white shadow-[0_0_14px_rgba(47,123,255,.7)]' : 'border-[var(--line)] text-transparent'}`}><Check className="h-3.5 w-3.5" /></span>
                  </div>
                  <p className="mt-4 font-semibold text-[16px]">{s.name}</p>
                  <p className="mt-1.5 text-[14px] text-[var(--muted)] leading-relaxed">{s.line}</p>
                  <p className="mt-3 text-[12px] font-medium text-[var(--blue2)]">{s.stage} · {s.channels}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={() => { setMode('combined'); setPicked([]); toPlan(); trackEvent('cta_click', { link_text: 'Strategies: Combined' }); }} className="btn btn-blue"><Layers className="h-4 w-4" /> Recommend a combined strategy</button>
            {picked.length > 0 && <button onClick={toPlan} className="btn btn-ghost">Continue with {picked.length} selected <ArrowRight className="h-4 w-4" /></button>}
            <button onClick={() => setShowPlaybook((v) => !v)} aria-expanded={showPlaybook} className="ml-auto inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--blue2)]">
              Full Shopify growth playbook <ChevronDown className={`h-4 w-4 transition-transform ${showPlaybook ? 'rotate-180' : ''}`} />
            </button>
          </div>
          {showPlaybook && (
            <div className="glass mt-5 p-6">
              <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-2.5 text-[14px]">
                {PLAYBOOK.map((p) => <li key={p} className="flex gap-2"><Check className="h-4 w-4 mt-0.5 text-[var(--blue)] shrink-0" />{p}</li>)}
              </ul>
              <p className="mt-4 text-[12.5px] text-[var(--muted)]">Results depend on the product, offer, market and budget. We set realistic targets before we start.</p>
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="text-[34px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.08]">How it works.</h2>
          <ol className="mt-10 grid md:grid-cols-3 gap-5">
            {[
              { t: 'Tell us your budget and goal', d: 'Pick your strategies or ask us to combine them. Two minutes, no call needed.' },
              { t: 'Get your plan within 24 hours', d: 'Channels, audience, ad spend split, timeline and the targets we will report on.' },
              { t: 'Launch and see weekly reports', d: 'Spend, traffic, orders and revenue every week, checked against your real store orders.' },
            ].map((s2, i) => (
              <li key={s2.t} className="glass lift p-6 relative">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-b from-[#3d86ff] to-[#1f5fe6] text-white font-bold shadow-[0_8px_22px_-8px_rgba(47,123,255,.9)]">{i + 1}</span>
                <p className="mt-4 font-semibold text-[17px]">{s2.t}</p>
                <p className="mt-1.5 text-[14.5px] text-[var(--muted)] leading-relaxed">{s2.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CLIENT WORDS */}
      {reviews.length > 0 && (
        <section className="pb-20 md:pb-24">
          <div className="mx-auto max-w-7xl px-5">
            <h2 className="text-[30px] md:text-[38px] font-bold tracking-[-0.03em]">In our clients' words.</h2>
            <div className="mt-8 grid md:grid-cols-3 gap-5">
              {reviews.map((r) => (
                <figure key={r.id} className="glass lift p-6 flex flex-col">
                  <Quote className="h-6 w-6 text-[var(--blue)]" />
                  <blockquote className="mt-3 text-[15.5px] leading-relaxed flex-1">{r.text}</blockquote>
                  <figcaption className="mt-5 flex items-center justify-between gap-3">
                    <span className="text-[14px] font-semibold">{displayName(r)}</span>
                    <span className="flex">{Array.from({ length: r.rating }, (_, i) => <Star key={i} className="h-4 w-4 fill-[#2f7bff] text-[#2f7bff]" />)}</span>
                  </figcaption>
                  <p className="mt-2 text-[11.5px] font-medium text-[var(--blue2)] inline-flex items-center gap-1"><ShieldCheck className="h-3.5 w-3.5" /> Submitted by the client</p>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* BUDGET */}
      <section id="budget" className="py-20 md:py-28 bg-[linear-gradient(180deg,#f6f9ff,#eaf2ff)]">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="text-[34px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.08] max-w-2xl">Built around your budget, not a package.</h2>
          <p className="mt-4 text-[17px] text-[var(--muted)] max-w-2xl">Campaigns start from about $500. These bands show what a budget usually covers; your plan is shaped around the number you give us.</p>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {BANDS.map((b) => (
              <div key={b.name} className={`${b.featured ? 'glass-dark' : 'glass'} lift p-7 flex flex-col`}>
                <p className={`text-[13px] font-semibold ${b.featured ? 'text-[var(--sky)]' : 'text-[var(--blue2)]'}`}>{b.name}</p>
                <p className={`mt-2 text-[30px] font-bold tracking-tight ${b.featured ? 'text-white' : ''}`}>{b.range}</p>
                <ul className="mt-5 space-y-2.5 flex-1">
                  {b.points.map((p) => <li key={p} className={`flex gap-2.5 text-[14.5px] ${b.featured ? 'text-[#cfe0fb]' : 'text-[var(--muted)]'}`}><Check className={`h-4 w-4 mt-0.5 shrink-0 ${b.featured ? 'text-[var(--sky)]' : 'text-[var(--blue)]'}`} />{p}</li>)}
                </ul>
                <button onClick={() => { setForm((f) => ({ ...f, budget: String(b.value), currency: 'USD' })); toPlan(); trackEvent('cta_click', { link_text: `Budget: ${b.name}` }); }}
                  className={`btn mt-7 justify-center ${b.featured ? 'btn-blue' : 'btn-ghost'}`}>Start with this budget</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLAN FORM */}
      <section id="plan" className="py-20 md:py-28 relative overflow-hidden">
        <div className="orb w-[520px] h-[520px] bg-[#2f7bff]/20 -left-40 top-10" />
        <div className="relative mx-auto max-w-5xl px-5">
          <div className="text-center">
            <h2 className="text-[34px] md:text-[44px] font-bold tracking-[-0.03em] leading-[1.08]">Get your campaign plan.</h2>
            <p className="mt-4 text-[17px] text-[var(--muted)]">Tell us your budget and the strategies you want. You get a written plan within 24 hours.</p>
          </div>

          {status === 'success' ? (
            <div className="glass glow mt-10 p-10 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[var(--blue)] text-white shadow-[0_0_30px_rgba(47,123,255,.7)]"><Check className="h-7 w-7" /></span>
              <h3 className="mt-5 text-[24px] font-bold">Request received</h3>
              <p className="mt-2 text-[var(--muted)]">We'll send your plan to {form.email} within 24 hours.</p>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('whatsapp_click', { link_text: 'Growth: success WhatsApp' })} className="btn btn-ghost mt-6">Talk on WhatsApp now</a>
            </div>
          ) : (
            <form name="growth-plan" onSubmit={submit} className="glass glow mt-10 p-6 md:p-10 grid gap-6">
              <div className="grid md:grid-cols-2 gap-5">
                <label className="text-[14px] font-medium">Your name<input required name="name" className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" /></label>
                <label className="text-[14px] font-medium">Email<input required type="email" name="email" className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></label>
                <label className="text-[14px] font-medium">Store or website<input name="store" className="field" placeholder="yourstore.com" value={form.store} onChange={(e) => setForm({ ...form, store: e.target.value })} /></label>
                <label className="text-[14px] font-medium">WhatsApp (optional)<input name="whatsapp" type="tel" className="field" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} autoComplete="tel" /></label>
              </div>

              <div className="grid md:grid-cols-[1fr_1fr] gap-5">
                <div>
                  <p className="text-[14px] font-medium">Your budget</p>
                  <div className="mt-[.45rem] flex gap-2">
                    <select aria-label="Currency" name="currency" className="field !mt-0 !w-28" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}>
                      {['USD', 'GBP', 'EUR', 'AUD', 'CAD', 'NGN'].map((c) => <option key={c}>{c}</option>)}
                    </select>
                    <input required name="budget" inputMode="numeric" aria-label="Budget amount" placeholder="e.g. 1500" className="field !mt-0" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value.replace(/[^\d.,]/g, '') })} />
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {['500', '1000', '3000', '5000'].map((v) => (
                      <button type="button" key={v} className="chip !py-1.5 !text-[13px]" aria-pressed={form.budget === v} onClick={() => setForm({ ...form, budget: v })}>{Number(v).toLocaleString('en-GB')}{v === '5000' ? '+' : ''}</button>
                    ))}
                  </div>
                </div>
                <label className="text-[14px] font-medium">Main goal
                  <select name="goal" className="field" value={form.goal} onChange={(e) => setForm({ ...form, goal: e.target.value })}>
                    {['More sales', 'More website traffic', 'Launch a new product', 'Grow email and SMS list', 'Bring back past customers', 'More leads or bookings'].map((g) => <option key={g}>{g}</option>)}
                  </select>
                </label>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-[14px] font-medium">Strategies</p>
                  <div className="flex gap-2" role="group" aria-label="Strategy choice">
                    <button type="button" className="chip !py-1.5 !text-[13px]" aria-pressed={mode === 'pick'} onClick={() => setMode('pick')}>I'll pick</button>
                    <button type="button" className="chip !py-1.5 !text-[13px]" aria-pressed={mode === 'combined'} onClick={() => setMode('combined')}>Recommend a combined strategy</button>
                  </div>
                </div>
                {mode === 'pick' ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {STRATEGIES.map((s) => (
                      <button type="button" key={s.id} className="chip" aria-pressed={picked.includes(s.id)} onClick={() => toggle(s.id)}>{s.name}</button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 rounded-2xl bg-[#e8f1ff] px-4 py-3 text-[14px] text-[var(--blue2)]">We'll combine the strategies that fit your product, audience and budget, and explain why in your plan.</p>
                )}
              </div>

              <label className="text-[14px] font-medium">Anything we should know? (optional)
                <textarea name="message" rows={3} className="field" placeholder="What you sell, where your customers are, what you've tried" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-[12.5px] text-[var(--muted)] max-w-md">We use your details only to send your plan. See our <a className="underline" href="/privacy-policy">privacy policy</a>.</p>
                <button type="submit" disabled={status === 'loading'} className="btn btn-blue disabled:opacity-70">{status === 'loading' ? 'Sending…' : 'Send my plan request'} <ArrowRight className="h-4 w-4" /></button>
              </div>
              {status === 'error' && <p role="alert" className="text-[14px] text-red-600">That didn't send. Please try again, or message us on WhatsApp.</p>}
            </form>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-24">
        <div className="mx-auto max-w-3xl px-5">
          <h2 className="text-[30px] md:text-[38px] font-bold tracking-[-0.03em]">Questions, answered.</h2>
          <div className="mt-8 grid gap-3">
            {FAQS.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q} className="glass !rounded-2xl">
                  <button type="button" aria-expanded={open} onClick={() => setOpenFaq(open ? null : i)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-[16px]">
                    {f.q}<ChevronDown className={`h-5 w-5 shrink-0 text-[var(--blue)] transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-300 ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <p className="overflow-hidden px-5 text-[15px] text-[var(--muted)] leading-relaxed"><span className="block pb-5">{f.a}</span></p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRIVACY */}
      <section className="py-20 bg-white/70 border-t border-[var(--line)]">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="text-[30px] md:text-[38px] font-bold tracking-[-0.03em]">Private by design.</h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { i: Lock, t: 'Consent-based lists', d: 'Our audience joined by choice. Member details are never shared or sold.' },
              { i: Eye, t: 'Anonymous case studies', d: 'Client names and store links stay private unless a client asks to be named.' },
              { i: ShieldCheck, t: 'Proof on request', d: 'Original platform reports can be reviewed privately before you commit.' },
              { i: Gauge, t: 'Transparent reporting', d: 'You see spend, traffic, orders and revenue for your campaign every week.' },
            ].map(({ i: Icon, t, d }) => (
              <div key={t} className="glass lift p-5">
                <Icon className="h-5 w-5 text-[var(--blue)]" />
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-1.5 text-[14px] text-[var(--muted)] leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      </>)}

      {/* FOOTER */}
      <footer className="glass-dark !rounded-none !border-x-0 !border-b-0 py-12 pb-28 md:pb-12">
        <div className="mx-auto max-w-7xl px-5 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="font-bold text-[17px] text-white">BitSecureX <span className="text-[var(--sky)]">Growth</span></p>
            <p className="mt-1 text-[13.5px] text-[#9fb6d9]">daniel@bitsecurextech.com · +44 7453 402487</p>
          </div>
          <div className="flex flex-wrap gap-5 text-[14px] text-[#cfe0fb]">
            <a href={MAIN_SITE} className="hover:text-white">bitsecurextech.com</a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('whatsapp_click', { link_text: 'Growth footer' })} className="hover:text-white">WhatsApp</a>
            <a href="/privacy-policy" className="hover:text-white">Privacy</a>
            <a href="/terms" className="hover:text-white">Terms</a>
          </div>
        </div>
      </footer>

      {!isTestimonial && status !== 'success' && (
        <div className="md:hidden fixed inset-x-3 bottom-3 z-40 glass !rounded-full flex gap-2 p-2 shadow-[0_18px_40px_-12px_rgba(18,80,214,.55)]">
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('whatsapp_click', { link_text: 'Growth sticky bar' })} className="btn btn-ghost !py-3 flex-1 justify-center text-[14px]"><MessageSquare className="h-4 w-4" /> WhatsApp</a>
          <button onClick={() => { trackEvent('cta_click', { link_text: 'Growth sticky bar: plan' }); toPlan(); }} className="btn btn-blue !py-3 flex-[1.4] justify-center text-[14px]">Get my plan <ArrowRight className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  );
}
