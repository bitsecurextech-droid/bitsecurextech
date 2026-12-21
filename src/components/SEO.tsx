// src/components/SEO.tsx

import { useEffect } from 'react';
import { SEOProps, defaultSEO, generateMetaTags } from '../utils/seo';

const HOST = typeof window !== 'undefined' ? window.location.hostname : '';
const SITE = HOST.startsWith('deals.')
  ? 'https://deals.bitsecurextech.com'
  : HOST.startsWith('growth.')
    ? 'https://growth.bitsecurextech.com'
    : 'https://bitsecurextech.com';

function absolute(url: string) {
  return url.startsWith('http') ? url : `${SITE}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function SEO(props: SEOProps) {
  // Canonical address is always the real page on bitsecurextech.com
  const path = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') || '/' : '/';
  const canonical = `${SITE}${path === '/' ? '/' : path}`;
  const mergedProps = { ...defaultSEO, ...props, url: canonical, image: absolute(props.image || defaultSEO.image!) };

  useEffect(() => {
    // Update document title
    document.title = mergedProps.title;

    // Update meta tags
    const metaTags = generateMetaTags(mergedProps);
    
    // Remove existing meta tags that we're about to replace
    const selectors = [
      'meta[name="description"]',
      'meta[name="keywords"]',
      'meta[property="og:title"]',
      'meta[property="og:description"]',
      'meta[property="og:type"]',
      'meta[property="og:url"]',
      'meta[property="og:image"]',
      'meta[property="og:image:width"]',
      'meta[property="og:image:height"]',
      'meta[property="og:site_name"]',
      'meta[name="twitter:card"]',
      'meta[name="twitter:title"]',
      'meta[name="twitter:description"]',
      'meta[name="twitter:image"]',
      'meta[name="twitter:site"]',
      'meta[property="article:published_time"]',
      'meta[property="article:modified_time"]',
      'meta[property="article:author"]',
    ];

    selectors.forEach((selector) => {
      const el = document.querySelector(selector);
      if (el) el.remove();
    });

    // Insert new meta tags
    const container = document.head;
    const parser = new DOMParser();
    const html = parser.parseFromString(metaTags, 'text/html');
    const headElements = html.head.children;

    Array.from(headElements).forEach((el) => {
      container.appendChild(el);
    });

    // Canonical link
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;

    // Robots: keep private pages (portal, 404) out of Google
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = props.noindex ? 'noindex, follow' : 'index, follow';
  }, [mergedProps.title, mergedProps.description, canonical, props.noindex]);

  return null;
}