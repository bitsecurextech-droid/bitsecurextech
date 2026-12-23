import { useEffect, useState } from 'react';
import { useRoute, useNavigate } from '../lib/router';
import { useTheme } from '../lib/useReveal';
import {
  Menu, X, Sun, Moon, ChevronDown, LogIn, Calculator,
  Code2, Globe, Layers, Bot, Cloud, Smartphone, Megaphone,
  Search, Share2, FileText, Shield, Target, ShoppingBag,
  Store, Tags, Rocket,
  Users, UserCheck, Briefcase, Handshake, Lightbulb, Newspaper,
  ShieldAlert, Gauge, Tag, Mail, type LucideIcon,
  GraduationCap,
} from 'lucide-react';

// ============================================================
// 1. TYPES
// ============================================================
interface NavLink {
  label: string;
  path: string;
  icon: LucideIcon;
  group?: string;
  note?: string;
}

interface DropdownLink extends NavLink {
  sub?: NavLink[];
}

// ============================================================
// 2. NAVIGATION DATA (six top-level items)
// ============================================================
const navLinks: DropdownLink[] = [
  { label: 'Services', path: '/services', icon: Code2, sub: [
    { group: 'Technology', label: 'Web Development', path: '/web-development', icon: Globe },
    { group: 'Technology', label: 'Software Solutions', path: '/software-solutions', icon: Layers },
    { group: 'Technology', label: 'AI & Automation', path: '/ai-automation', icon: Bot },
    { group: 'Technology', label: 'GoHighLevel (GHL)', path: '/gohighlevel', icon: Rocket },
  { group: 'Technology', label: 'Kajabi', path: '/kajabi', icon: GraduationCap },
    { group: 'Technology', label: 'Cloud Solutions', path: '/cloud-solutions', icon: Cloud },
    { group: 'Technology', label: 'Mobile App Dev', path: '/mobile-app-development', icon: Smartphone },
    { group: 'Marketing', label: 'Digital Marketing', path: '/digital-marketing', icon: Megaphone },
    { group: 'Marketing', label: 'SEO & Organic Traffic', path: '/seo', icon: Search },
    { group: 'Marketing', label: 'Social Media Marketing', path: '/social-media-marketing', icon: Share2 },
    { group: 'Marketing', label: 'Content Marketing', path: '/content-marketing', icon: FileText },
    { group: 'Security', label: 'Cybersecurity', path: '/cybersecurity', icon: Shield },
    { group: 'Security', label: 'Penetration Testing', path: '/penetration-testing', icon: Target },
    { group: 'Security', label: 'Free Security Tools', path: '/tools', icon: ShieldAlert },
    { group: 'Commerce', label: 'Ecommerce Development', path: '/ecommerce-development', icon: ShoppingBag },
    { group: 'Commerce', label: 'Shopify Stores', path: '/shopify-stores', icon: Store },
    { group: 'Commerce', label: 'Marketplace', path: '/marketplace', icon: Tags },
  ]},
  { label: 'Work', path: '/portfolio', icon: Briefcase, sub: [
    { label: 'Portfolio', path: '/portfolio', icon: Briefcase, note: 'Sites and apps we built' },
    { label: 'Case Studies', path: '/case-studies', icon: FileText, note: 'How projects were delivered' },
    { label: 'Reviews', path: '/reviews', icon: Users, note: 'What clients say' },
  ]},
  { label: 'Growth', path: '/growth', icon: Gauge },
  { label: 'Pricing', path: '/pricing', icon: Tag, sub: [
    { label: 'Pricing', path: '/pricing', icon: Tag, note: 'Packages and service prices' },
    { label: 'Offers & Deals', path: '/offers', icon: Rocket, note: 'Current discounts' },
    { label: 'Cost Calculator', path: '/calculator', icon: Calculator, note: 'Instant project estimate' },
  ]},
  { label: 'Company', path: '/about', icon: Users, sub: [
    { label: 'About Us', path: '/about', icon: UserCheck },
    { label: 'Ecosystem', path: '/ecosystem', icon: Layers },
    { label: 'Blog', path: '/blog', icon: Newspaper },
    { label: 'Reports & Whitepapers', path: '/reports', icon: Lightbulb },
    { label: 'Careers', path: '/careers', icon: Briefcase },
    { label: 'Partners', path: '/partners', icon: Handshake },
  ]},
  { label: 'Contact', path: '/contact', icon: Mail },
];

const GROUPS = ['Technology', 'Marketing', 'Security', 'Commerce'];

// ============================================================
// 3. COMPONENT
// ============================================================
export default function Navbar() {
  const route = useRoute();
  const nav = useNavigate();
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState<string | null>(null);
  const isLight = theme === 'light';

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 10);
    fn();
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDropdown(null);
    setMobileOpen(null);
  }, [route.path]);

  const isActive = (path: string) => {
    if (path === '/') return route.path === '/';
    return route.path.startsWith(path);
  };

  return (
    <>
      {route.path === '/admin' || route.path === '/portal' ? null : (
        <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? isLight
              ? 'bg-white/75 backdrop-blur-xl shadow-[0_10px_30px_-18px_rgba(18,80,214,.45)] border-b border-white'
              : 'bg-navy-950/85 backdrop-blur-xl shadow-lg shadow-black/30 border-b border-white/10'
            : isLight
            ? 'bg-white/60 backdrop-blur-md'
            : 'bg-transparent'
        }`}>
          <div className="container-x flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            
            {/* Logo */}
            <button 
              onClick={() => nav('/')} 
              className="flex items-center gap-2.5 group shrink-0"
            >
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-black ring-1 ring-cyber-500/30 transition-transform group-hover:scale-105">
                <img src="/icon.webp" alt="BSX" className="h-7 w-7 rounded-md object-cover" />
              </span>
              <span className={`font-display text-xl font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
                <span className="hidden sm:inline">BITSECURE</span>
                <span className="sm:hidden">BS</span>
                <span className="text-cyber-500">X</span>
                <span className={`block text-[10px] font-medium tracking-widest ${isLight ? 'text-slate-500' : 'text-slate-400'}`} style={{ marginTop: '-4px' }}>TECH</span>
              </span>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden items-center gap-1 lg:flex">
              {navLinks.map((l) => {
                const hasSub = l.sub && l.sub.length > 0;
                const isDropdownOpen = dropdown === l.label;
                return (
                  <div key={l.path} className="relative">
                    <button
                      onClick={() => {
                        if (hasSub && !isDropdownOpen) setDropdown(l.label);
                        else if (!hasSub) nav(l.path);
                      }}
                      onMouseEnter={() => hasSub && setDropdown(l.label)}
                      onMouseLeave={() => setDropdown(null)}
                      className={`flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors ${isActive(l.path) || isDropdownOpen ? (isLight ? 'bg-cyber-50 ' : 'bg-white/10 ') : ''}${isActive(l.path) ? (isLight ? 'text-slate-900' : 'text-white') : (isLight ? 'text-slate-600 hover:text-slate-900' : 'text-slate-300 hover:text-white')}`}
                    >
                      {l.label}
                      {hasSub && <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />}
                    </button>

                    {hasSub && isDropdownOpen && (
                      <div
                        className={`absolute top-full z-10 pt-2 ${l.label === 'Services' ? 'left-1/2 -translate-x-[30%]' : 'left-0'}`}
                        onMouseEnter={() => setDropdown(l.label)}
                        onMouseLeave={() => setDropdown(null)}
                      >
                        <div className={`rounded-2xl border p-3 shadow-[0_30px_70px_-25px_rgba(18,80,214,.55)] backdrop-blur-xl ${isLight ? 'bg-white border-slate-100' : 'bg-navy-900 border-white/10'} ${l.label === 'Services' ? 'grid w-[860px] grid-cols-4 gap-2' : 'w-72'}`}>
                          {(l.label === 'Services' ? GROUPS : ['']).map((g) => (
                            <div key={g || l.label}>
                              {g && <p className={`px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{g}</p>}
                              {l.sub!.filter((x) => !g || x.group === g).map((subItem) => (
                                <button
                                  key={subItem.label}
                                  onClick={() => { nav(subItem.path); setDropdown(null); }}
                                  className={`group/item flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${isActive(subItem.path) ? 'bg-cyber-500/10 text-cyber-500' : isLight ? 'text-slate-700 hover:bg-cyber-50 hover:text-cyber-600' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}
                                >
                                  <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg transition-colors ${isLight ? 'bg-cyber-50 text-cyber-600 group-hover/item:bg-cyber-500 group-hover/item:text-white' : 'bg-white/5 text-cyber-400 group-hover/item:bg-cyber-500 group-hover/item:text-white'}`}><subItem.icon className="h-4 w-4" /></span>
                                  <span><span className="block font-medium">{subItem.label}</span>{subItem.note && <span className={`block text-xs ${isLight ? 'text-slate-500' : 'text-slate-400'}`}>{subItem.note}</span>}</span>
                                </button>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Right actions */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button 
                onClick={toggle} 
                className={`grid h-9 w-9 place-items-center rounded-lg border transition-colors ${isLight ? 'border-slate-200 text-slate-600 hover:border-cyber-500 hover:text-cyber-500' : 'border-white/10 text-slate-400 hover:border-cyber-400/50 hover:text-white'}`}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              <button 
                onClick={() => nav('/portal')} 
                className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors sm:hidden ${isLight ? 'border-slate-200 text-slate-700 hover:border-cyber-500' : 'border-white/10 text-slate-300 hover:border-cyber-400/50'}`}
                aria-label="Sign in"
              >
                <LogIn className="h-3.5 w-3.5" /> Sign In
              </button>

              <button 
                onClick={() => nav('/portal')} 
                className={`hidden sm:inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-2 text-sm font-medium transition-colors ${isLight ? 'border-slate-200 text-slate-700 hover:border-cyber-500 hover:text-cyber-500' : 'border-white/15 text-slate-300 hover:border-cyber-400/50 hover:text-white'}`}
                aria-label="Sign in"
              >
                <LogIn className="h-4 w-4" /> <span className="hidden xl:inline">Sign In</span>
              </button>

              <button 
                onClick={() => nav('/contact')} 
                className="hidden lg:inline-flex btn-primary whitespace-nowrap text-sm"
                aria-label="Get a Quote"
              >
                Get a Quote <span aria-hidden="true">→</span>
              </button>
              <button 
                className={`grid h-9 w-9 place-items-center rounded-lg border transition-colors lg:hidden ${isLight ? 'border-slate-200 text-slate-700' : 'border-white/10 text-white'}`} 
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? 'Close menu' : 'Open menu'}
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {open && (
            <div className={`border-t lg:hidden ${isLight ? 'bg-white border-slate-100' : 'bg-navy-950/95 backdrop-blur-xl border-white/10'}`}>
              <div className="flex flex-col gap-1 px-5 py-4 max-h-[70vh] overflow-y-auto">
                {navLinks.map((l) => {
                  const hasSub = l.sub && l.sub.length > 0;
                  return (
                    <div key={l.path} className="space-y-1">
                      <button 
                        onClick={() => { if (!hasSub) { nav(l.path); setOpen(false); } else setMobileOpen(mobileOpen === l.label ? null : l.label); }}
                        aria-expanded={hasSub ? mobileOpen === l.label : undefined} 
                        className={`flex items-center justify-between w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors ${isActive(l.path) ? 'bg-cyber-500/15 text-cyber-400' : isLight ? 'text-slate-700 hover:bg-slate-50' : 'text-slate-300 hover:bg-white/5'}`}
                      >
                        <span className="flex items-center gap-3">
                          <l.icon className={`h-4 w-4 shrink-0 ${isActive(l.path) ? 'text-cyber-400' : 'text-slate-400'}`} /> {l.label}
                        </span>
                        {hasSub && <ChevronDown className={`h-4 w-4 opacity-60 transition-transform ${mobileOpen === l.label ? 'rotate-180' : ''}`} />}
                      </button>
                      {hasSub && mobileOpen === l.label && (
                        <div className="ml-4 space-y-1 border-l-2 border-cyber-500/30 pl-3">
                          {l.sub!.map((subItem) => (
                            <button 
                              key={subItem.label} 
                              onClick={() => { nav(subItem.path); setOpen(false); }} 
                              className={`flex items-center gap-3 w-full rounded-lg px-4 py-2 text-left text-sm transition-colors ${isActive(subItem.path) ? 'bg-cyber-500/10 text-cyber-500' : isLight ? 'text-slate-600 hover:bg-cyber-50 hover:text-cyber-600' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}
                            >
                              <subItem.icon className="h-4 w-4 shrink-0 text-cyber-400" /> {subItem.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
                
                {/* Calculator inside Mobile Menu */}
                <button 
                  onClick={() => { nav('/calculator'); setOpen(false); }} 
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-medium ${isLight ? 'text-cyber-600 hover:bg-cyber-50' : 'text-cyber-400 hover:bg-cyber-500/10'}`}
                >
                  <Calculator className="h-4 w-4 shrink-0" /> Web Cost Calculator
                </button>

                {/* Sign In / Create Account at bottom */}
                <div className="mt-3 border-t pt-3" style={{ borderColor: isLight ? '#e2e8f0' : 'rgba(255,255,255,0.1)' }}>
                  <button 
                    onClick={() => { nav('/portal'); setOpen(false); }} 
                    className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${isLight ? 'bg-cyber-500 text-white hover:bg-cyber-600' : 'bg-cyber-500 text-white hover:bg-cyber-600'}`}
                    aria-label="Sign in or create account"
                  >
                    <LogIn className="h-4 w-4" /> Sign In / Create Account
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>
      )}
    </>
  );
}
