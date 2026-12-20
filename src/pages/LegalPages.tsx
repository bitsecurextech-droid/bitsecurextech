import { FileText, ShieldCheck } from 'lucide-react';
import { SEO } from '../components/SEO';

type Section = { title: string; body: (string | string[])[] };

const UPDATED = '20 December 2026';
const CONTACT_EMAIL = 'daniel@bitsecurextech.com';

const privacySections: Section[] = [
  {
    title: '1. Who we are',
    body: [
      'BitSecureX Tech ("we", "us", "our") provides web development, e-commerce, digital marketing, AI automation and cybersecurity services to businesses worldwide through bitsecurextech.com (the "Site").',
      `For any privacy question or request, contact us at ${CONTACT_EMAIL}.`,
    ],
  },
  {
    title: '2. Information we collect',
    body: [
      'Information you give us when you use our contact form, quote calculator, consultation booking, newsletter sign-up, review form, careers or disclosure forms, or client portal:',
      ['Name, email address, company name and phone number', 'Details of your project, budget, preferred consultation time and any message you send', 'Account details if you register for the client portal'],
      'Information collected automatically when you visit the Site:',
      ['Pages viewed, buttons and links clicked, forms started and submitted', 'Device, browser, approximate location (city/country) and referring website', 'Cookies and similar technologies described in section 5'],
    ],
  },
  {
    title: '3. How we use your information',
    body: [
      ['To reply to enquiries, prepare quotes and deliver the services you request', 'To manage client projects, invoices and support tickets in the client portal', 'To send newsletters you subscribed to (you can unsubscribe at any time)', 'To measure and improve the Site and our advertising', 'To keep the Site secure and prevent abuse'],
      'We process your information because it is necessary to respond to your request or perform a contract with you, because of our legitimate interest in running and improving our business, or with your consent where the law requires it.',
    ],
  },
  {
    title: '4. Who we share it with',
    body: [
      'We do not sell your personal information. We share it only with service providers that help us run the Site and our business:',
      ['Supabase: secure database and client-portal accounts', 'Vercel: website hosting, Vercel Analytics and Speed Insights', 'Google: Google Analytics, Google Tag Manager and Google Ads (advertising measurement)', 'Telegram: internal notifications to our team when a new enquiry arrives', 'WhatsApp / Meta: only if you choose to contact us on WhatsApp'],
      'We may also disclose information if required by law or to protect our rights and the safety of others.',
    ],
  },
  {
    title: '5. Cookies and tracking',
    body: [
      'We use cookies and similar technologies from Google Analytics, Google Tag Manager, Google Ads and Vercel to understand how visitors use the Site and to measure the results of our advertising. These tools may set cookies such as _ga and _gcl_au.',
      'You can block or delete cookies in your browser settings, and you can opt out of Google Analytics at tools.google.com/dlpage/gaoptout. Opting out does not stop the Site from working.',
    ],
  },
  {
    title: '6. How long we keep it',
    body: [
      'We keep enquiry and project information for as long as needed to provide our services and meet legal, tax and accounting obligations, typically up to 6 years after our last contact. Analytics data is kept in line with the retention settings of the tools listed above.',
    ],
  },
  {
    title: '7. International transfers',
    body: [
      'Our team and service providers work in several countries, so your information may be processed outside your own country. Where this happens we rely on the safeguards provided by our service providers, such as standard contractual clauses.',
    ],
  },
  {
    title: '8. Your rights',
    body: [
      'Depending on where you live (for example under the UK GDPR, EU GDPR, the Nigeria Data Protection Act or US state privacy laws), you may have the right to access, correct, delete or receive a copy of your information, to object to or restrict how we use it, and to withdraw consent at any time.',
      `To use any of these rights, email ${CONTACT_EMAIL}. We will reply within 30 days. You also have the right to complain to your local data protection authority.`,
    ],
  },
  {
    title: '9. Security',
    body: [
      'Security is our core business. We use encrypted connections (HTTPS), access controls and reputable infrastructure providers to protect your information. No method of transmission over the internet is completely secure, but we work hard to protect your data.',
    ],
  },
  {
    title: '10. Children',
    body: ['The Site and our services are intended for businesses and are not directed at children under 16. We do not knowingly collect information from children.'],
  },
  {
    title: '11. Changes to this policy',
    body: ['We may update this policy from time to time. The latest version will always be on this page with its "last updated" date.'],
  },
];

const termsSections: Section[] = [
  {
    title: '1. About these terms',
    body: [
      'These Terms of Service govern your use of bitsecurextech.com and the services provided by BitSecureX Tech ("we", "us", "our"). By using the Site or engaging our services you agree to these terms.',
    ],
  },
  {
    title: '2. Our services',
    body: [
      'We provide web and software development, e-commerce and Shopify stores, digital marketing and SEO, AI automation, cloud solutions and cybersecurity services. The exact scope, deliverables, timeline and price for each project are set out in the quote, proposal or agreement we send you, which forms part of these terms.',
    ],
  },
  {
    title: '3. Quotes and payment',
    body: [
      ['Quotes and calculator estimates on the Site are guides only; the final price is confirmed in writing before work starts', 'Projects may require a deposit before work begins, with the balance due on the milestones or dates stated in your quote', 'Late or missed payments may pause work on your project', 'Prices for third-party items (domains, hosting, apps, themes, ad spend) are paid separately unless stated otherwise'],
    ],
  },
  {
    title: '4. Your responsibilities',
    body: [
      ['Provide accurate information, content and access needed to complete the work', 'Make sure you have the rights to any content, logos or materials you give us', 'Review deliverables and give feedback within a reasonable time'],
    ],
  },
  {
    title: '5. Revisions and changes',
    body: [
      'Each project includes the revisions stated in your quote. Additional changes or new features outside the agreed scope may be quoted and charged separately.',
    ],
  },
  {
    title: '6. Ownership',
    body: [
      'Once you have paid in full, you own the final deliverables created specifically for you. We keep ownership of our pre-existing tools, code libraries and know-how, and grant you a licence to use them as part of your deliverables. Unless you ask us not to, we may show completed work in our portfolio.',
    ],
  },
  {
    title: '7. Security testing',
    body: [
      'We only carry out penetration testing, vulnerability scanning or other security testing on systems you own or are authorised to test, and only after written authorisation and an agreed scope. Findings are confidential and shared only with you.',
    ],
  },
  {
    title: '8. Third-party services',
    body: [
      'Our work may rely on third-party platforms such as Shopify, hosting providers, payment gateways and Google. We are not responsible for their availability, changes to their terms or prices, or their actions.',
    ],
  },
  {
    title: '9. Limitation of liability',
    body: [
      'We provide our services with reasonable skill and care. To the fullest extent allowed by law, we are not liable for indirect or consequential losses such as lost profits, revenue or data, and our total liability for any project is limited to the amount you paid us for that project. Nothing in these terms limits liability that cannot be limited by law.',
    ],
  },
  {
    title: '10. Cancellation',
    body: [
      'Either party may end a project by written notice. You pay for work completed up to that point; deposits cover work already scheduled and are non-refundable unless your quote says otherwise.',
    ],
  },
  {
    title: '11. Use of the Site',
    body: [
      'Do not misuse the Site, attempt to access it without authorisation, or interfere with its operation. Security researchers should follow our Vulnerability Disclosure policy.',
    ],
  },
  {
    title: '12. Changes and contact',
    body: [
      `We may update these terms from time to time; the latest version is always on this page. Questions? Email ${CONTACT_EMAIL}.`,
    ],
  },
];

function LegalLayout({ title, intro, sections, icon: Icon }: { title: string; intro: string; sections: Section[]; icon: typeof FileText }) {
  return (
    <section className="section-dark section-pad pt-32 lg:pt-40">
      <div className="container-x max-w-3xl px-5 sm:px-8">
        <span className="eyebrow"><Icon className="h-3.5 w-3.5" /> Legal</span>
        <h1 className="mt-5 font-display text-4xl font-bold text-white sm:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-slate-400">Last updated: {UPDATED}</p>
        <p className="mt-6 text-base leading-relaxed text-slate-300">{intro}</p>
        <div className="mt-10 space-y-8">
          {sections.map((s) => (
            <div key={s.title} className="rounded-2xl glass p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold text-white">{s.title}</h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-300">
                {s.body.map((b, i) =>
                  Array.isArray(b) ? (
                    <ul key={i} className="list-disc space-y-1.5 pl-5">
                      {b.map((li) => <li key={li}>{li}</li>)}
                    </ul>
                  ) : (
                    <p key={i}>{b}</p>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PrivacyPolicyPage() {
  return (
    <>
      <SEO
        title="Privacy Policy | BitSecureX Tech"
        description="How BitSecureX Tech collects, uses and protects your personal information, including cookies, analytics and your data rights."
        url="https://bitsecurextech.com/privacy-policy"
      />
      <LegalLayout
        title="Privacy Policy"
        icon={ShieldCheck}
        intro="This policy explains what information BitSecureX Tech collects when you visit our website or work with us, how we use it, and the choices and rights you have."
        sections={privacySections}
      />
    </>
  );
}

export function TermsPage() {
  return (
    <>
      <SEO
        title="Terms of Service | BitSecureX Tech"
        description="The terms that apply when you use bitsecurextech.com or hire BitSecureX Tech for web development, e-commerce, marketing or cybersecurity services."
        url="https://bitsecurextech.com/terms"
      />
      <LegalLayout
        title="Terms of Service"
        icon={FileText}
        intro="Please read these terms carefully. They explain how we work with clients and the rules for using our website."
        sections={termsSections}
      />
    </>
  );
}
