import { useEffect, useState } from 'react';
import {
  ArrowRight, CheckCircle2, Gift, Globe2, Loader2, Lock, MessageCircle, ShieldCheck,
  ShoppingBag, Sparkles, Zap, ChevronDown,
} from 'lucide-react';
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
const WHATSAPP = 'https://wa.me/447453402487?text=' + encodeURIComponent("Hi BitSecureX, I'm interested in your Christmas offer.");

const clients = ['Yemwave', 'Ghost Shell', 'Growzaar Creator', 'Orbit Finance', 'Building Blocks Academy', 'Shopify Partner'];

const steps = [
  { title: 'Tell us what you need', body: 'Fill in the short form or message us on WhatsApp. It takes under a minute.' },
  { title: 'Get your plan & price in 24h', body: 'We reply within 24 hours with a clear plan, timeline and your discounted price.' },
  { title: 'We build, you grow', body: 'Fast, secure, mobile-ready delivery, with support after launch.' },
];

const faqs = [
  { q: 'When does the offer end?', a: `The ${DISCOUNT} discount applies to projects booked by 10 January 2027. You can start the work later, but you need to book before the deadline.` },
  { q: 'What is included in a website or Shopify store?', a: 'A custom design, mobile-friendly pages, speed and SEO setup, contact forms, analytics and launch support. Shopify stores also include theme setup, products, payments and shipping settings.' },
  { q: 'What is the free quick security scan?', a: 'A light, non-intrusive check of your website: HTTPS and SSL, security headers, exposed files, outdated software and common misconfigurations. You get a short report with the issues we found and how to fix them. It is not a full penetration test.' },
  { q: 'Can you scan a website I do not own?', a: 'No. We only scan websites you own or are authorised to test, and you confirm this when you request the scan.' },
  { q: 'Which countries do you work with?', a: 'We work remotely with clients across the US, UK, Canada, Australia and more. All communication is in English.' },
];

function useCountdown(end: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, end.getTime() - now);
  return {
    ended: ms === 0,
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms / 3600000) % 24),
    minutes: Math.floor((ms / 60000) % 60),
    seconds: Math.floor((ms / 1000) % 60),
  };
}

type Interest = 'Website' | 'Shopify store' | 'Free security scan';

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

  return (
    <div className="min-h-screen bg-navy-950 text-white">
      <SEO
        title={`Christmas & New Year Offer: ${DISCOUNT} Off Websites & Shopify Stores | BitSecureX Tech`}
        description={`Book by 10 January: ${DISCOUNT} off custom websites and Shopify stores, plus a free quick website security scan. Reply within 24 hours.`}
      />

      {/* Top bar */}
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <a href={MAIN_SITE} className="flex items-center gap-2.5">
            <img src="/icon.webp" alt="" width={36} height={36} className="h-9 w-9 rounded-lg bg-black" />
            <span className="font-display text-lg font-bold tracking-tight">BitSecure<span className="text-electric-500">X</span> Tech</span>
          </a>
          <a href="#claim" className="btn-primary whitespace-nowrap px-4 py-2 text-sm">Claim offer</a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[900px] -translate-x-1/2 rounded-full bg-cyber-500/15 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-14 text-center sm:pt-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-red-400/40 bg-red-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-red-300">
            <Gift className="h-3.5 w-3.5" /> Christmas &amp; New Year Offer
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-6xl">
            <span className="gradient-text">{DISCOUNT} off</span> websites &amp; Shopify stores
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
            Start the new year with a fast, secure website or store that brings you customers. Plus a <strong className="text-white">free quick security scan</strong> of your current site.
          </p>

          {/* Countdown */}
          <div className="mx-auto mt-8 flex max-w-md justify-center gap-3" aria-label="Time left on the offer">
            {cd.ended ? (
              <p className="text-slate-300">This offer has ended. Message us for current pricing.</p>
            ) : (
              ([['Days', cd.days], ['Hours', cd.hours], ['Mins', cd.minutes], ['Secs', cd.seconds]] as const).map(([l, v]) => (
                <div key={l} className="w-20 rounded-xl border border-white/10 bg-white/5 py-3">
                  <p className="font-display text-3xl font-bold tabular-nums">{String(v).padStart(2, '0')}</p>
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">{l}</p>
                </div>
              ))
            )}
          </div>
          <p className="mt-3 text-sm text-slate-400">Book by 10 January 2027</p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#claim" className="btn-primary w-full justify-center px-8 py-4 text-base sm:w-auto">Claim my {DISCOUNT} off <ArrowRight className="h-5 w-5" /></a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-green-500/40 bg-green-500/10 px-6 py-3.5 font-semibold text-green-300 hover:bg-green-500/20 sm:w-auto">
              <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
            </a>
          </div>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-300">
            {['Reply within 24 hours', 'No obligation', 'Clients in 10+ countries'].map((t) => (
              <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-cyber-400" /> {t}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Offers */}
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { i: 'Website' as Interest, icon: Globe2, title: 'Business Website', tag: `${DISCOUNT} OFF`, points: ['Custom design for your brand', 'Mobile-first & lightning fast', 'SEO-ready, Google Analytics set up', 'Contact forms & WhatsApp leads'] },
            { i: 'Shopify store' as Interest, icon: ShoppingBag, title: 'Shopify Store', tag: `${DISCOUNT} OFF`, points: ['Store design & theme setup', 'Products, payments & shipping', 'Conversion-focused product pages', 'Launch support from a Shopify Partner'] },
            { i: 'Free security scan' as Interest, icon: ShieldCheck, title: 'Quick Security Scan', tag: 'FREE', points: ['HTTPS & SSL check', 'Security headers & exposed files', 'Outdated software & misconfigurations', 'Short report with fixes'] },
          ].map((o) => (
            <div key={o.title} className="flex flex-col rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-7">
              <div className="flex items-center justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-cyber-500/15 ring-1 ring-cyber-500/30"><o.icon className="h-6 w-6 text-cyber-400" /></span>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${o.tag === 'FREE' ? 'bg-electric-500 text-navy-950' : 'bg-red-600 text-white'}`}>{o.tag}</span>
              </div>
              <h2 className="mt-5 font-display text-2xl font-bold">{o.title}</h2>
              <ul className="mt-4 flex-1 space-y-2.5 text-sm text-slate-300">
                {o.points.map((p) => <li key={p} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyber-400" /> {p}</li>)}
              </ul>
              <button onClick={() => pick(o.i)} className="btn-primary mt-6 w-full justify-center">
                {o.i === 'Free security scan' ? 'Get my free scan' : 'Get my price'} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Trusted by */}
      <section className="border-y border-white/10 bg-white/[0.02] py-8">
        <p className="text-center text-xs font-semibold uppercase tracking-wider text-slate-400">Trusted by businesses worldwide</p>
        <div className="mx-auto mt-4 flex max-w-5xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5">
          {clients.map((c) => <span key={c} className="font-display text-lg font-semibold text-slate-200">{c}</span>)}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-center font-display text-3xl font-bold sm:text-4xl">How it works</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <div key={s.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-cyber-500/20 font-display font-bold text-cyber-300">{i + 1}</span>
              <h3 className="mt-4 font-display text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-slate-300">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Claim form */}
      <section id="claim" className="scroll-mt-6 px-5 pb-16">
        <div className="mx-auto max-w-2xl rounded-3xl border border-cyber-500/30 bg-gradient-to-br from-cyber-500/10 via-navy-900 to-electric-500/10 p-7 sm:p-10">
          <div className="text-center">
            <Sparkles className="mx-auto h-8 w-8 text-electric-400" />
            <h2 className="mt-3 font-display text-3xl font-bold">Claim your offer</h2>
            <p className="mt-2 text-slate-300">We reply within 24 hours with your plan and discounted price.</p>
          </div>

          {status === 'success' ? (
            <div className="mt-8 rounded-2xl border border-green-500/30 bg-green-500/10 p-6 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-green-400" />
              <p className="mt-3 text-lg font-semibold">Thank you! Your offer is reserved.</p>
              <p className="mt-1 text-sm text-slate-300">We will email you within 24 hours. Want a faster reply? Message us on WhatsApp.</p>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 font-semibold text-green-300"><MessageCircle className="h-4 w-4" /> Chat on WhatsApp</a>
            </div>
          ) : (
            <form name="Christmas promo" onSubmit={submit} className="mt-8 space-y-4">
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-slate-200">I'm interested in</legend>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(['Website', 'Shopify store', 'Free security scan'] as Interest[]).map((i) => (
                    <button type="button" key={i} onClick={() => setInterest(i)} aria-pressed={interest === i}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${interest === i ? 'border-cyber-400 bg-cyber-500/20 text-white' : 'border-white/15 bg-white/5 text-slate-300 hover:border-cyber-400/50'}`}>
                      {i}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm">
                  <span className="text-slate-200">Name *</span>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" className="mt-1.5 w-full rounded-xl border border-white/15 bg-navy-950/60 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyber-400 focus:outline-none" placeholder="Your name" />
                </label>
                <label className="block text-sm">
                  <span className="text-slate-200">Email *</span>
                  <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" className="mt-1.5 w-full rounded-xl border border-white/15 bg-navy-950/60 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyber-400 focus:outline-none" placeholder="you@company.com" />
                </label>
              </div>
              <label className="block text-sm">
                <span className="text-slate-200">Website {interest === 'Free security scan' ? '*' : '(if you have one)'}</span>
                <input required={interest === 'Free security scan'} type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="mt-1.5 w-full rounded-xl border border-white/15 bg-navy-950/60 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyber-400 focus:outline-none" placeholder="https://yourbusiness.com" />
              </label>
              <label className="block text-sm">
                <span className="text-slate-200">What do you need?</span>
                <textarea rows={3} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1.5 w-full rounded-xl border border-white/15 bg-navy-950/60 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyber-400 focus:outline-none" placeholder="A few words about your business or project" />
              </label>
              {interest === 'Free security scan' && (
                <label className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-200">
                  <input type="checkbox" required checked={form.authorised} onChange={(e) => setForm({ ...form, authorised: e.target.checked })} className="mt-0.5 h-4 w-4 accent-cyan-400" />
                  <span>I own this website or I am authorised to have it security-tested, and I agree to a light, non-intrusive scan.</span>
                </label>
              )}
              <button type="submit" disabled={status === 'loading'} className="btn-primary w-full justify-center py-4 text-base disabled:opacity-70">
                {status === 'loading' ? <Loader2 className="h-5 w-5 animate-spin" /> : <>{interest === 'Free security scan' ? 'Request my free scan' : `Claim my ${DISCOUNT} off`} <Zap className="h-5 w-5" /></>}
              </button>
              {status === 'error' && <p className="text-center text-sm text-red-300">Something went wrong. Please message us on WhatsApp instead.</p>}
              <p className="flex items-center justify-center gap-1.5 text-xs text-slate-400"><Lock className="h-3.5 w-3.5" /> Your details are safe. See our <a href={`${MAIN_SITE}/privacy-policy`} className="underline hover:text-white">Privacy Policy</a>.</p>
            </form>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 pb-16">
        <h2 className="text-center font-display text-3xl font-bold">Questions</h2>
        <div className="mt-8 space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold">
                {f.q} <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-5 pb-16">
        <div className="mx-auto max-w-4xl rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center sm:p-12">
          <Gift className="mx-auto h-10 w-10 text-red-300" />
          <h2 className="mt-4 font-display text-3xl font-bold">Don't start 2027 with an outdated website</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-300">{DISCOUNT} off ends 10 January. Book now and we'll take it from there.</p>
          <a href="#claim" className="btn-primary mt-6 inline-flex px-8 py-4 text-base">Claim my {DISCOUNT} off <ArrowRight className="h-5 w-5" /></a>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-400">
        <p>© {new Date().getFullYear()} BitSecureX Tech · <a href={MAIN_SITE} className="hover:text-white">bitsecurextech.com</a> · <a href="mailto:daniel@bitsecurextech.com" className="hover:text-white">daniel@bitsecurextech.com</a></p>
        <p className="mt-2"><a href={`${MAIN_SITE}/privacy-policy`} className="hover:text-white">Privacy Policy</a> · <a href={`${MAIN_SITE}/terms`} className="hover:text-white">Terms of Service</a></p>
      </footer>
    </div>
  );
}
