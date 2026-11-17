import type { RouteSeoMetadata } from './seoProjection.ts';

const JSONLD_SCRIPT_ID = 'smc-recipe-jsonld';

function upsertMetaTag(
  doc: Document,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string,
): void {
  let el = doc.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = doc.createElement('meta');
    el.setAttribute(attrName, attrValue);
    doc.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(doc: Document, href: string): void {
  let link = doc.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = doc.createElement('link');
    link.setAttribute('rel', 'canonical');
    doc.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Applies resolved SEO metadata and optional Recipe JSON-LD to `document.head`.
 */
export function applySeoToDocument(doc: Document, seo: RouteSeoMetadata): void {
  doc.title = seo.title;
  upsertMetaTag(doc, 'name', 'description', seo.description);
  upsertMetaTag(doc, 'name', 'robots', seo.robots);
  upsertMetaTag(doc, 'property', 'og:title', seo.title);
  upsertMetaTag(doc, 'property', 'og:description', seo.description);
  upsertMetaTag(doc, 'property', 'og:type', seo.ogType);
  upsertMetaTag(doc, 'property', 'og:url', seo.canonicalUrl);
  upsertMetaTag(doc, 'property', 'og:locale', 'vi_VN');
  upsertCanonicalLink(doc, seo.canonicalUrl);

  const existingScript = doc.getElementById(JSONLD_SCRIPT_ID);
  if (seo.jsonLd) {
    const script = existingScript ?? doc.createElement('script');
    script.id = JSONLD_SCRIPT_ID;
    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(seo.jsonLd);
    if (!existingScript) {
      doc.head.appendChild(script);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
}
