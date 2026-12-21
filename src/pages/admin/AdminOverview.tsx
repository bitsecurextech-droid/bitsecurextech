import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mail, FolderKanban, Activity, ShieldAlert, TrendingUp, TrendingDown, Loader2, Rocket, Gift,
  MessageSquare, ExternalLink, Copy, Check, ArrowRight, Inbox,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Lead = { id: string; name: string; email: string; service: string | null; created_at: string };

const DAY = 864e5;
const isTest = (l: Lead) => /^test/i.test(l.name || '');

function sourceOf(service: string | null) {
  const s = (service || '').toLowerCase();
  if (s.startsWith('growth')) return 'Growth plan';
  if (s.startsWith('christmas')) return 'New Year deal';
  if (s.includes('newsletter')) return 'Newsletter';
  if (s.includes('calculator') || s.includes('quote')) return 'Calculator quote';
  if (s) return 'Contact form';
  return 'Other';
}

function ago(iso: string) {
  const m = Math.round((Date.now() - Date.parse(iso)) / 60000);
  if (m < 60) return `${Math.max(m, 1)}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function useCountUp(to: number) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setV(to); return; }
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => { const p = Math.min(1, (t - t0) / 1100); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return v;
}

function Kpi({ label, value, icon: Icon, note, trend }: { label: string; value: number; icon: typeof Mail; note?: string; trend?: number | null }) {
  const v = useCountUp(value);
  return (
    <div className="glass card-hover relative overflow-hidden rounded-2xl p-5">
      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-cyber-500/15 blur-2xl" />
      <div className="flex items-center justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-b from-cyber-400 to-cyber-600 text-white shadow-[0_8px_22px_-8px_rgba(47,123,255,.9)]"><Icon className="h-5 w-5" /></span>
        {trend != null && (
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${trend >= 0 ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'}`}>
            {trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}{Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="mt-4 font-display text-3xl font-bold tracking-tight text-white tabular-nums">{v.toLocaleString()}</p>
      <p className="text-sm text-slate-400">{label}</p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

function LeadsChart({ days }: { days: { date: string; count: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setDrawn(true), 60); return () => clearTimeout(t); }, []);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const w = 720, h = 220, pad = 24;
  const max = Math.max(4, ...days.map((d) => d.count));
  const x = (i: number) => pad + (i / (days.length - 1)) * (w - pad * 2);
  const y = (c: number) => h - 28 - (c / max) * (h - 56);
  const line = days.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d.count).toFixed(1)}`).join(' ');
  const area = `${line} L${x(days.length - 1)} ${h - 28} L${x(0)} ${h - 28} Z`;
  const onMove = (e: React.MouseEvent) => {
    const r = svgRef.current?.getBoundingClientRect(); if (!r) return;
    const px = ((e.clientX - r.left) / r.width) * w;
    setHover(Math.max(0, Math.min(days.length - 1, Math.round(((px - pad) / (w - pad * 2)) * (days.length - 1)))));
  };
  const hv = hover !== null ? days[hover] : null;
  return (
    <div className="relative">
      <svg ref={svgRef} viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Leads per day, last 30 days">
        <defs>
          <linearGradient id="adm-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2f7bff" stopOpacity=".35" /><stop offset="1" stopColor="#2f7bff" stopOpacity="0" /></linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1={pad} x2={w - pad} y1={y(max * f)} y2={y(max * f)} stroke="currentColor" className="text-slate-500" strokeOpacity=".15" />)}
        <path d={area} fill="url(#adm-area)" style={{ opacity: drawn ? 1 : 0, transition: 'opacity 1s .5s' }} />
        <path d={line} fill="none" stroke="#2f7bff" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" pathLength={1}
          style={{ strokeDasharray: 1, strokeDashoffset: drawn ? 0 : 1, transition: 'stroke-dashoffset 1.6s cubic-bezier(.4,0,.2,1)', filter: 'drop-shadow(0 4px 10px rgba(47,123,255,.5))' }} />
        {hv && hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={20} y2={h - 28} stroke="#2f7bff" strokeOpacity=".4" strokeDasharray="4 4" />
            <circle cx={x(hover)} cy={y(hv.count)} r="5" fill="#fff" stroke="#2f7bff" strokeWidth="2.5" />
          </g>
        )}
        {days.filter((_, i) => i % 5 === 0 || i === days.length - 1).map((d) => {
          const i = days.indexOf(d);
          return <text key={d.date} x={x(i)} y={h - 8} textAnchor="middle" fontSize="11" fill="currentColor" className="text-slate-500">{new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</text>;
        })}
      </svg>
      {hv && hover !== null && (
        <div className="glass pointer-events-none absolute -translate-x-1/2 rounded-xl px-3 py-2 text-xs" style={{ left: `${(x(hover) / w) * 100}%`, top: 0 }}>
          <p className="font-semibold text-white">{hv.count} lead{hv.count === 1 ? '' : 's'}</p>
          <p className="text-slate-400">{new Date(hv.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</p>
        </div>
      )}
    </div>
  );
}

export function AdminOverview({ onOpen }: { onOpen?: (tab: string) => void }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [counts, setCounts] = useState({ projects: 0, tickets: 0, audits: 0, pendingReviews: 0 });
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      const [l, p, t, a, r] = await Promise.all([
        supabase.from('contact_leads').select('id,name,email,service,created_at').order('created_at', { ascending: false }).limit(2000),
        supabase.from('admin_projects').select('id', { count: 'exact', head: true }),
        supabase.from('portal_tickets').select('id', { count: 'exact', head: true }),
        supabase.from('portal_audit_requests').select('id', { count: 'exact', head: true }),
        supabase.from('public_reviews').select('id', { count: 'exact', head: true }).eq('status', 'Pending'),
      ]);
      setLeads(((l.data as Lead[]) || []).filter((x) => !isTest(x)));
      setCounts({ projects: p.count ?? 0, tickets: t.count ?? 0, audits: a.count ?? 0, pendingReviews: r.count ?? 0 });
      setLoading(false);
    })();
  }, []);

  const m = useMemo(() => {
    const now = Date.now();
    const last7 = leads.filter((l) => now - Date.parse(l.created_at) < 7 * DAY).length;
    const prev7 = leads.filter((l) => { const a = now - Date.parse(l.created_at); return a >= 7 * DAY && a < 14 * DAY; }).length;
    const trend = prev7 ? Math.round(((last7 - prev7) / prev7) * 100) : null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(today.getTime() - (29 - i) * DAY);
      const key = d.toISOString().slice(0, 10);
      return { date: key, count: leads.filter((l) => { const t = new Date(l.created_at); t.setHours(0, 0, 0, 0); return t.getTime() === d.getTime(); }).length };
    });
    const bySource = new Map<string, number>();
    leads.forEach((l) => bySource.set(sourceOf(l.service), (bySource.get(sourceOf(l.service)) || 0) + 1));
    const sources = [...bySource.entries()].sort((a, b) => b[1] - a[1]);
    const growth = leads.filter((l) => sourceOf(l.service) === 'Growth plan').length;
    const deals = leads.filter((l) => sourceOf(l.service) === 'New Year deal').length;
    const month = days.reduce((s, d) => s + d.count, 0);
    return { last7, trend, days, sources, growth, deals, month };
  }, [leads]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-cyber-400" /></div>;

  const maxSource = Math.max(1, ...m.sources.map((s) => s[1]));
  const copyLink = async () => {
    try { await navigator.clipboard.writeText('https://growth.bitsecurextech.com/testimonial'); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white">Analytics</h1>
          <p className="text-sm text-slate-400">Live from your website forms. Test entries are left out.</p>
        </div>
        <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-cyber-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-cyber-500 shadow-[0_0_10px_#2f7bff]" /> Updated {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Leads, last 7 days" value={m.last7} icon={Mail} trend={m.trend} note={`${m.month} in the last 30 days`} />
        <Kpi label="Growth plan requests" value={m.growth} icon={Rocket} note="growth.bitsecurextech.com" />
        <Kpi label="New Year deal claims" value={m.deals} icon={Gift} note="deals.bitsecurextech.com" />
        <Kpi label="Reviews waiting" value={counts.pendingReviews} icon={MessageSquare} note="Approve them in Reviews" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div><h2 className="font-display text-lg font-semibold text-white">Leads per day</h2><p className="text-xs text-slate-400">Last 30 days · hover for details</p></div>
            <p className="font-display text-2xl font-bold text-cyber-400 tabular-nums">{m.month}</p>
          </div>
          <div className="mt-4">
            {m.month === 0
              ? <div className="grid h-[200px] place-items-center text-center text-sm text-slate-400"><div><Inbox className="mx-auto h-8 w-8 text-cyber-400" /><p className="mt-2">No leads in the last 30 days yet. Share your growth and deals pages to start the chart.</p></div></div>
              : <LeadsChart days={m.days} />}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h2 className="font-display text-lg font-semibold text-white">Where leads come from</h2>
          <p className="text-xs text-slate-400">All time</p>
          <div className="mt-5 space-y-4">
            {m.sources.length === 0 && <p className="text-sm text-slate-400">No leads yet.</p>}
            {m.sources.map(([name, n], i) => (
              <div key={name}>
                <div className="flex justify-between text-sm"><span className="text-slate-300">{name}</span><span className="font-semibold text-white tabular-nums">{n}</span></div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-cyber-400 to-cyber-600 shadow-[0_0_14px_rgba(47,123,255,.6)]"
                    style={{ width: `${(n / maxSource) * 100}%`, transition: `width 1.2s cubic-bezier(.2,.8,.2,1) ${i * 80}ms` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Latest leads</h2>
            {onOpen && <button onClick={() => onOpen('leads')} className="inline-flex items-center gap-1 text-sm font-medium text-cyber-400 hover:underline">Open CRM <ArrowRight className="h-4 w-4" /></button>}
          </div>
          <ul className="mt-4 divide-y divide-white/10">
            {leads.slice(0, 6).map((l) => (
              <li key={l.id} className="flex items-center gap-3 py-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cyber-500/15 text-sm font-bold text-cyber-400">{(l.name || '?').slice(0, 1).toUpperCase()}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{l.name}</p>
                  <p className="truncate text-xs text-slate-400">{sourceOf(l.service)} · {l.email}</p>
                </div>
                <span className="shrink-0 text-xs text-slate-500">{ago(l.created_at)}</span>
              </li>
            ))}
            {leads.length === 0 && <li className="py-6 text-center text-sm text-slate-400">New leads will appear here.</li>}
          </ul>
        </div>

        <div className="space-y-4">
          <div className="glass rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-white">Workload</h2>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center">
              {[{ l: 'Projects', v: counts.projects, i: FolderKanban }, { l: 'Tickets', v: counts.tickets, i: Activity }, { l: 'Audits', v: counts.audits, i: ShieldAlert }].map(({ l, v, i: I }) => (
                <div key={l} className="rounded-xl bg-white/5 p-3"><I className="mx-auto h-5 w-5 text-cyber-400" /><p className="mt-1 font-display text-xl font-bold text-white tabular-nums">{v}</p><p className="text-xs text-slate-400">{l}</p></div>
              ))}
            </div>
          </div>
          <div className="glass rounded-2xl p-6">
            <h2 className="font-display text-lg font-semibold text-white">Quick links</h2>
            <div className="mt-4 space-y-2">
              <button onClick={copyLink} className="btn-primary w-full !justify-between">{copied ? 'Testimonial link copied' : 'Copy testimonial link'} {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}</button>
              <a href="https://growth.bitsecurextech.com" target="_blank" rel="noopener noreferrer" className="btn-ghost w-full !justify-between">Growth page <ExternalLink className="h-4 w-4" /></a>
              <a href="https://deals.bitsecurextech.com" target="_blank" rel="noopener noreferrer" className="btn-ghost w-full !justify-between">Deals page <ExternalLink className="h-4 w-4" /></a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
