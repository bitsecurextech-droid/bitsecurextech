import { useState } from 'react';
import { Reveal } from '../components/Reveal';
import { SEO } from '../components/SEO';
import { useNavigate } from '../lib/router';
import { trackEvent } from '../lib/analytics';
import {
  ArrowRight, CheckCircle2, Phone, Mail, X, PlayCircle, GraduationCap, Users, Globe, Layout, Filter,
  CreditCard, Repeat, Mic, Gift, ClipboardCheck, Palette, BarChart3, Bot, Smartphone, Plug, Truck,
  Target, Brain, Cpu, Rocket, TrendingUp, Lock, Zap, Award, BookOpen, Dumbbell, Briefcase, Heart,
  Camera, Music, ChefHat, Building2, Lightbulb,
} from 'lucide-react';

const WHATSAPP_LINK = `https://wa.me/447453402487?text=${encodeURIComponent('Hi BitSecureX, I want a free Kajabi consultation')}`;

type TabKey = 'create' | 'market' | 'sell' | 'engage' | 'grow';

const tabData: Record<TabKey, { label: string; title: string; subtitle: string; features: string[] }> = {
  create: {
    label: 'Create',
    title: 'Turn what you know into products',
    subtitle: 'We build your courses, coaching programs and memberships so they look premium and are easy to follow.',
    features: ['Online Courses', 'Mini-Courses & Challenges', 'Coaching Programs', 'Memberships', 'Communities', 'Podcasts', 'Downloads & Workbooks', 'Drip Content Schedules', 'Quizzes & Assessments', 'Certificates of Completion'],
  },
  market: {
    label: 'Market',
    title: 'Bring the right students in',
    subtitle: 'Funnels, landing pages and email campaigns that turn followers into buyers.',
    features: ['Kajabi Websites', 'Landing Pages', 'Funnels (Pipelines)', 'Lead Magnets & Opt-Ins', 'Email Broadcasts', 'Email Sequences', 'Webinar & Event Funnels', 'Blog & SEO Setup', 'Forms & Surveys', 'Meta & Google Ads Tracking'],
  },
  sell: {
    label: 'Sell',
    title: 'Get paid without friction',
    subtitle: 'Checkouts, offers and payment plans set up so every sale is smooth and tracked.',
    features: ['Offers & Checkout Pages', 'Kajabi Payments & Stripe', 'PayPal Checkout', 'Payment Plans', 'Subscriptions', 'Order Bumps & Upsells', 'Coupons & Promotions', 'Bundles', 'Free Trials', 'Tax & Invoice Settings'],
  },
  engage: {
    label: 'Engage',
    title: 'Keep students active and happy',
    subtitle: 'Communities, coaching and automations that raise completion rates and renewals.',
    features: ['Community Setup', 'Live Calls & Events', 'Challenges', 'Member Onboarding', 'Automated Welcome Emails', 'Progress Reminders', 'Comments & Discussions', 'Branded Mobile App', 'Gamification & Rewards', 'Help Centre & FAQs'],
  },
  grow: {
    label: 'Grow',
    title: 'Scale your creator business',
    subtitle: 'Affiliates, analytics and integrations that help you grow on autopilot.',
    features: ['Affiliate Program', 'Analytics & Reports', 'Conversion Tracking', 'Zapier Integrations', 'CRM & Contact Tags', 'Automations & Events', 'Re-Engagement Campaigns', 'Launch Campaigns', 'Evergreen Funnels', 'Ongoing Optimisation'],
  },
};

const services = [
  { icon: Globe, title: 'Kajabi Website Setup', description: 'A branded Kajabi website with home, about, store and blog pages, built to turn visitors into students.', features: ['Custom design', 'Mobile responsive', 'SEO ready', 'Fast loading', 'Lead capture built in'] },
  { icon: PlayCircle, title: 'Online Course Build', description: 'Your course structured into modules and lessons, with videos, downloads and quizzes uploaded and organised.', features: ['Module and lesson structure', 'Video and file upload', 'Drip schedule', 'Quizzes', 'Completion certificates'] },
  { icon: GraduationCap, title: 'Coaching Program Setup', description: 'One-to-one and group coaching with booking, session notes and client resources in one place.', features: ['Session booking', 'Client portal', 'Group cohorts', 'Resources and notes', 'Automated reminders'] },
  { icon: Users, title: 'Community & Membership', description: 'A paid community or membership with channels, live events and member onboarding.', features: ['Channels and topics', 'Live events', 'Challenges', 'Member onboarding', 'Recurring billing'] },
  { icon: Filter, title: 'Funnels (Pipelines)', description: 'Kajabi pipelines for lead magnets, webinars, launches and product sales, tested end to end.', features: ['Opt-in funnels', 'Webinar funnels', 'Sales funnels', 'Upsell paths', 'Conversion tracking'] },
  { icon: Layout, title: 'Landing Pages', description: 'Conversion-focused landing and sales pages for each offer, written and designed to sell.', features: ['Sales page design', 'Copy structure', 'Testimonials blocks', 'Countdown timers', 'Mobile optimised'] },
  { icon: Mail, title: 'Email Marketing & Automations', description: 'Welcome sequences, launch emails and automations triggered by purchases, tags and form sign-ups.', features: ['Welcome sequences', 'Launch campaigns', 'Broadcasts', 'Tag-based automations', 'Abandoned checkout emails'] },
  { icon: CreditCard, title: 'Offers, Checkout & Payments', description: 'Offers, prices, payment plans, coupons and order bumps set up with Kajabi Payments, Stripe or PayPal.', features: ['One-time and recurring', 'Payment plans', 'Order bumps', 'Coupons', 'Upsells'] },
  { icon: Truck, title: 'Migration to Kajabi', description: 'We move your courses, students and content from Teachable, Thinkific, Podia, Kartra, WordPress or others.', features: ['Course content', 'Student import', 'Redirects', 'Payment set-up', 'No lost access'] },
  { icon: Mic, title: 'Podcast Setup', description: 'Public or private podcasts hosted on Kajabi, as a lead magnet or a paid product.', features: ['Private feeds', 'Episode upload', 'Show pages', 'Paid access', 'Distribution'] },
  { icon: Gift, title: 'Affiliate Program', description: 'An affiliate program so students and partners earn commission for every sale they refer.', features: ['Commission rules', 'Affiliate links', 'Payout tracking', 'Affiliate onboarding', 'Promo assets'] },
  { icon: ClipboardCheck, title: 'Quizzes, Forms & Assessments', description: 'Graded quizzes, surveys and assessments that segment leads and test student progress.', features: ['Graded quizzes', 'Lead surveys', 'Segmentation tags', 'Result emails', 'Progress checks'] },
  { icon: Palette, title: 'Branding & Theme Customisation', description: 'Your colours, fonts and style applied across the website, course player and emails.', features: ['Theme styling', 'Custom CSS', 'Branded course player', 'Email templates', 'Brand kit'] },
  { icon: Bot, title: 'Kajabi AI & Content Setup', description: 'We use Kajabi AI tools to speed up outlines, emails and sales copy, then edit it to sound like you.', features: ['Course outlines', 'Email drafts', 'Sales copy', 'Lesson summaries', 'Human editing'] },
  { icon: Smartphone, title: 'Branded Mobile App', description: 'Your courses and community in a mobile app experience your students can use on the go.', features: ['App setup', 'Push notifications', 'Community on mobile', 'Course access', 'Store listing support'] },
  { icon: Plug, title: 'Integrations & Tracking', description: 'Zapier, Google Analytics, Meta Pixel and your other tools connected, so every sale is tracked.', features: ['Zapier', 'Meta Pixel', 'Google Analytics', 'CRM sync', 'Webhooks'] },
  { icon: BarChart3, title: 'Analytics & Optimisation', description: 'Monthly review of sales, opt-ins and completion rates, with changes that lift results.', features: ['Sales reports', 'Funnel conversion', 'Completion rates', 'A/B tests', 'Monthly review'] },
];

const benefits = [
  { icon: Rocket, title: 'Everything in one place', description: 'Website, courses, community, email, payments and funnels in one platform, so you stop paying for five tools.' },
  { icon: Zap, title: 'Sell while you sleep', description: 'Evergreen funnels and automations deliver your product and follow up with every lead automatically.' },
  { icon: Lock, title: 'You own your audience', description: 'Your students, email list and content stay in your account, not on a marketplace that takes a cut.' },
  { icon: Award, title: 'Premium student experience', description: 'A branded course player, community and app that make your program feel worth the price.' },
  { icon: TrendingUp, title: 'Recurring revenue', description: 'Memberships, subscriptions and payment plans turn one-off sales into steady monthly income.' },
  { icon: Brain, title: 'Done for you', description: 'We handle the setup, tech and testing, so you can focus on creating and teaching.' },
];

const processSteps = [
  { icon: Target, title: 'Discovery Call', description: 'We learn about your audience, offers and goals, and review any platform you use today.' },
  { icon: Lightbulb, title: 'Plan & Structure', description: 'We map your products, funnels, pricing and emails into a clear build plan.' },
  { icon: Cpu, title: 'Build & Migrate', description: 'We set up your Kajabi site, products, funnels and payments, and move existing content.' },
  { icon: Rocket, title: 'Test & Launch', description: 'We test every checkout, email and login, then launch and watch the first sales come in.' },
  { icon: TrendingUp, title: 'Grow & Support', description: 'We stay on to improve conversion, run launches and keep everything working.' },
];

const niches = [
  { icon: Briefcase, name: 'Coaches & Consultants' },
  { icon: Dumbbell, name: 'Fitness & Wellness' },
  { icon: Heart, name: 'Health & Nutrition' },
  { icon: TrendingUp, name: 'Business & Finance' },
  { icon: BookOpen, name: 'Education & Tutoring' },
  { icon: Camera, name: 'Photography & Creative' },
  { icon: Music, name: 'Music & Arts' },
  { icon: ChefHat, name: 'Food & Cooking' },
  { icon: Building2, name: 'Real Estate Training' },
  { icon: Brain, name: 'Personal Development' },
  { icon: Repeat, name: 'Membership Sites' },
  { icon: Users, name: 'Online Communities' },
];

const faqs = [
  { q: 'What is Kajabi?', a: 'Kajabi is an all-in-one platform for creators and coaches. It lets you sell online courses, coaching, memberships, communities and podcasts, with your website, email marketing, funnels and payments built in.' },
  { q: 'Can you move my courses from another platform?', a: 'Yes. We migrate courses, students and content from Teachable, Thinkific, Podia, Kartra, WordPress and other platforms, and set up redirects so nobody loses access.' },
  { q: 'How long does a Kajabi setup take?', a: 'A website with one product and funnel usually takes 1–2 weeks. A full build with several products, a community, automations and migration takes 3–5 weeks. You get a timeline after the discovery call.' },
  { q: 'Do I need a Kajabi account first?', a: 'We can work in your existing account or help you create one. The account, content and students always stay yours.' },
  { q: 'Can you write my sales pages and emails?', a: 'Yes. We structure and write sales pages, welcome sequences and launch emails, or polish copy you already have.' },
  { q: 'Do you offer support after launch?', a: 'Yes. We offer monthly support and optimisation: fixing issues, building new funnels, running launches and reviewing your numbers.' },
];

const stats = [
  { value: '17', label: 'Kajabi services' },
  { value: 'A–Z', label: 'Setup, migration and launch' },
  { value: '1–5 wks', label: 'Typical build time' },
  { value: '24/7', label: 'Automations selling for you' },
];

function CoursePlayerMock() {
  const lessons = [
    { t: 'Welcome & how to use this course', done: true },
    { t: 'Module 1: Find your first clients', done: true },
    { t: 'Module 2: Build your offer', done: true },
    { t: 'Module 3: Launch in 14 days', done: false, current: true },
    { t: 'Bonus: Templates & scripts', done: false },
  ];
  return (
    <div className="relative">
      <div className="glass overflow-hidden rounded-2xl">
        <div className="relative aspect-video bg-gradient-to-br from-cyber-600 via-cyber-500 to-cyber-400">
          <div className="absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-cyber-600 shadow-2xl transition-transform hover:scale-110"><PlayCircle className="h-9 w-9" /></span>
          </div>
          <span className="absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-white backdrop-blur">Lesson 4 of 5</span>
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between text-xs text-slate-400"><span>Your progress</span><span className="font-semibold text-cyber-400">60%</span></div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[60%] rounded-full bg-gradient-to-r from-cyber-400 to-cyber-600 shadow-[0_0_12px_rgba(47,123,255,.7)]" /></div>
          <ul className="mt-4 space-y-2">
            {lessons.map((l) => (
              <li key={l.t} className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${l.current ? 'bg-cyber-500/15 font-semibold text-cyber-400' : 'text-slate-400'}`}>
                {l.done ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" /> : <PlayCircle className={`h-4 w-4 shrink-0 ${l.current ? 'text-cyber-400' : 'text-slate-500'}`} />}
                {l.t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="glass absolute -bottom-5 -right-4 rounded-xl px-4 py-3 shadow-2xl">
        <p className="text-[10px] uppercase tracking-widest text-slate-400">New enrolment</p>
        <p className="text-sm font-bold text-white">Course sold · checkout complete</p>
      </div>
    </div>
  );
}

export function KajabiPage() {
  const nav = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('create');
  const currentTab = tabData[activeTab];
  const consult = (where: string) => { trackEvent('cta_click', { link_text: `Kajabi: ${where}` }); nav('/contact'); };

  return (
    <>
      <SEO
        title="Kajabi Setup & Expert Services | Courses, Funnels, Memberships | BitSecureX Tech"
        description="BitSecureX Tech builds and manages Kajabi for coaches and creators: websites, online courses, coaching, communities, funnels, email automation, payments, migration and more."
        keywords="Kajabi expert, Kajabi setup, Kajabi website, Kajabi course, Kajabi funnel, Kajabi pipeline, Kajabi migration, Kajabi email automation, Kajabi membership, Kajabi community"
        url="https://bitsecurextech.com/kajabi"
        type="website"
      />

      <div className="pt-28">
        {/* HERO */}
        <section className="section-pad pb-10 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid opacity-20" />
          <div className="absolute -top-20 left-1/2 h-96 w-[800px] -translate-x-1/2 rounded-full bg-radial-glow blur-2xl" />
          <div className="container-x relative">
            <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
              <div>
                <Reveal><span className="eyebrow">Kajabi Experts</span></Reveal>
                <Reveal delay={80}>
                  <h1 className="mt-5 font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                    Kajabi <span className="gradient-text">Setup & Growth Services</span>
                  </h1>
                </Reveal>
                <Reveal delay={160}>
                  <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-400">
                    We build your Kajabi website, courses, coaching programs, communities, funnels and email automations, then help you launch and grow. You create. We handle the tech.
                  </p>
                </Reveal>
                <Reveal delay={240}>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button onClick={() => consult('Hero consultation')} className="btn-primary">Get Free Kajabi Consultation <ArrowRight className="h-4 w-4" /></button>
                    <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('whatsapp_click', { link_text: 'Kajabi hero' })} className="btn-ghost"><Phone className="h-4 w-4" /> Chat on WhatsApp</a>
                  </div>
                </Reveal>
                <Reveal delay={300}>
                  <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
                    {['Courses', 'Coaching', 'Memberships', 'Communities', 'Funnels', 'Migration'].map((t) => (
                      <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="h-4 w-4 text-cyber-400" />{t}</li>
                    ))}
                  </ul>
                </Reveal>
              </div>
              <Reveal delay={200}><CoursePlayerMock /></Reveal>
            </div>
          </div>
        </section>

        {/* STATS */}
        <section className="section-pad py-8">
          <div className="container-x grid grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 60}>
                <div className="glass card-hover rounded-2xl p-5 text-center">
                  <p className="font-display text-3xl font-bold gradient-text sm:text-4xl">{stat.value}</p>
                  <p className="mt-1 text-xs text-slate-400 sm:text-sm">{stat.label}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ALL-IN-ONE TABS */}
        <section className="section-pad py-12 bg-navy-800/50">
          <div className="container-x">
            <div className="mx-auto max-w-3xl text-center">
              <Reveal>
                <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  Everything your knowledge business needs, <span className="gradient-text">set up for you</span>
                </h2>
              </Reveal>
              <Reveal delay={80}><p className="mt-4 text-lg text-slate-400">Pick a stage to see what we build inside Kajabi.</p></Reveal>
            </div>
            <Reveal delay={120}>
              <div className="mt-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Kajabi stages">
                {(Object.keys(tabData) as TabKey[]).map((key) => (
                  <button key={key} role="tab" aria-selected={activeTab === key} onClick={() => setActiveTab(key)}
                    className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${activeTab === key ? 'btn-primary !px-6 !py-2.5' : 'glass text-slate-300 hover:text-white'}`}>
                    {tabData[key].label}
                  </button>
                ))}
              </div>
            </Reveal>
            <Reveal delay={160}>
              <div className="glass mt-10 rounded-3xl p-8 lg:p-12">
                <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
                  <div>
                    <h3 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">{currentTab.title}</h3>
                    <p className="mt-3 text-base leading-relaxed text-slate-400">{currentTab.subtitle}</p>
                    <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                      {currentTab.features.map((f) => (
                        <li key={f} className="flex items-start gap-2 text-sm text-slate-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyber-400" />{f}</li>
                      ))}
                    </ul>
                    <button onClick={() => consult(`Tab ${currentTab.label}`)} className="btn-primary mt-8">Plan my Kajabi setup <ArrowRight className="h-4 w-4" /></button>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {currentTab.features.slice(0, 4).map((f, i) => (
                      <div key={f} className="glass card-hover rounded-2xl p-5">
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-b from-cyber-400 to-cyber-600 text-white shadow-[0_8px_22px_-8px_rgba(47,123,255,.9)]">
                          {[<BookOpen key="a" className="h-5 w-5" />, <Users key="b" className="h-5 w-5" />, <CreditCard key="c" className="h-5 w-5" />, <BarChart3 key="d" className="h-5 w-5" />][i]}
                        </span>
                        <p className="mt-3 text-sm font-semibold text-white">{f}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* WHY KAJABI */}
        <section className="section-pad py-10">
          <div className="container-x">
            <div className="text-center">
              <Reveal><span className="eyebrow">Why Kajabi</span></Reveal>
              <Reveal delay={80}><h2 className="mt-4 font-display text-3xl font-bold text-white">One platform to <span className="gradient-text">create, sell and grow</span></h2></Reveal>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {benefits.map((b, i) => (
                <Reveal key={b.title} delay={i * 60}>
                  <div className="glass card-hover h-full rounded-2xl p-6">
                    <b.icon className="h-8 w-8 text-cyber-400" />
                    <h3 className="mt-4 font-display text-lg font-semibold text-white">{b.title}</h3>
                    <p className="mt-2 text-sm text-slate-400">{b.description}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section className="section-pad py-10 bg-navy-800/50">
          <div className="container-x">
            <div className="text-center">
              <Reveal><span className="eyebrow">Our Kajabi Services</span></Reveal>
              <Reveal delay={80}><h2 className="mt-4 font-display text-3xl font-bold text-white">Complete <span className="gradient-text">Kajabi Setup</span></h2></Reveal>
              <Reveal delay={120}><p className="mx-auto mt-3 max-w-2xl text-slate-400">Pick one service or let us handle the whole build, from website to launch.</p></Reveal>
            </div>
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((s, i) => (
                <Reveal key={s.title} delay={(i % 6) * 40}>
                  <div className="glass card-hover flex h-full flex-col rounded-2xl p-6">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-b from-cyber-400 to-cyber-600 text-white shadow-[0_8px_22px_-8px_rgba(47,123,255,.9)]"><s.icon className="h-5 w-5" /></span>
                    <h3 className="mt-4 font-display text-lg font-semibold text-white">{s.title}</h3>
                    <p className="mt-2 flex-1 text-sm text-slate-400">{s.description}</p>
                    <ul className="mt-4 space-y-1.5">
                      {s.features.map((f) => (
                        <li key={f} className="flex items-center gap-2 text-xs text-slate-300"><CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-cyber-400" />{f}</li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* NICHES */}
        <section className="section-pad py-10">
          <div className="container-x">
            <div className="text-center">
              <Reveal><span className="eyebrow">Who We Help</span></Reveal>
              <Reveal delay={80}><h2 className="mt-4 font-display text-3xl font-bold text-white">Kajabi for <span className="gradient-text">every creator</span></h2></Reveal>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {niches.map((n, i) => (
                <Reveal key={n.name} delay={i * 40}>
                  <div className="glass card-hover rounded-2xl p-5 text-center">
                    <n.icon className="mx-auto h-7 w-7 text-cyber-400" />
                    <p className="mt-3 text-sm font-medium text-white">{n.name}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* PROCESS */}
        <section className="section-pad py-10 bg-navy-800/50">
          <div className="container-x">
            <div className="text-center">
              <Reveal><span className="eyebrow">Our Process</span></Reveal>
              <Reveal delay={80}><h2 className="mt-4 font-display text-3xl font-bold text-white">From idea to <span className="gradient-text">first sale</span></h2></Reveal>
            </div>
            <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
              {processSteps.map((step, i) => (
                <Reveal key={step.title} delay={i * 80}>
                  <li className="glass card-hover h-full rounded-2xl p-6 text-center">
                    <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-cyber-500/15 ring-1 ring-cyber-500/30"><step.icon className="h-7 w-7 text-cyber-400" /></div>
                    <h3 className="mt-4 font-display text-base font-semibold text-white">{step.title}</h3>
                    <p className="mt-2 text-xs text-slate-400">{step.description}</p>
                    <span className="mt-3 inline-block text-xs font-medium text-cyber-400">Step {i + 1} of 5</span>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* FAQ */}
        <section className="section-pad py-10">
          <div className="container-x mx-auto max-w-3xl">
            <div className="text-center">
              <Reveal><span className="eyebrow">FAQ</span></Reveal>
              <Reveal delay={80}><h2 className="mt-4 font-display text-3xl font-bold text-white">Frequently asked <span className="gradient-text">questions</span></h2></Reveal>
            </div>
            <div className="mt-10 space-y-4">
              {faqs.map((faq, i) => (
                <Reveal key={faq.q} delay={i * 60}>
                  <details className="glass group rounded-2xl p-6">
                    <summary className="flex cursor-pointer list-none items-center justify-between">
                      <h3 className="font-display text-base font-semibold text-white">{faq.q}</h3>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-cyber-500/15 text-cyber-400 transition-transform group-open:rotate-45"><X className="h-4 w-4 rotate-45" /></span>
                    </summary>
                    <p className="mt-4 text-sm text-slate-400">{faq.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-pad py-10">
          <div className="container-x">
            <Reveal>
              <div className="glass-strong relative overflow-hidden rounded-3xl p-10 text-center lg:p-16">
                <div className="absolute -top-20 left-1/2 h-60 w-[600px] -translate-x-1/2 rounded-full bg-radial-glow blur-2xl" />
                <div className="relative">
                  <h2 className="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">Ready to launch on <span className="gradient-text">Kajabi?</span></h2>
                  <p className="mx-auto mt-4 max-w-xl text-slate-400">Book a free consultation. We'll review your idea or current platform and send you a clear Kajabi plan and price.</p>
                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button onClick={() => consult('Closing consultation')} className="btn-primary">Get Free Kajabi Consultation <ArrowRight className="h-4 w-4" /></button>
                    <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('whatsapp_click', { link_text: 'Kajabi closing' })} className="btn-ghost"><Phone className="h-4 w-4" /> Chat on WhatsApp</a>
                    <a href="mailto:daniel@bitsecurextech.com?subject=Kajabi%20Inquiry" className="btn-ghost"><Mail className="h-4 w-4" /> Send Email</a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </div>
    </>
  );
}

export default KajabiPage;
