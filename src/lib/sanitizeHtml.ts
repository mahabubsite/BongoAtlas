import DOMPurify from 'dompurify';

const ALLOWED_TAGS = [
  'div',
  'section',
  'article',
  'header',
  'h2',
  'h3',
  'h4',
  'h5',
  'p',
  'span',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'mark',
  'small',
  'sub',
  'sup',
  'br',
  'hr',
  'ul',
  'ol',
  'li',
  'dl',
  'dt',
  'dd',
  'blockquote',
  'pre',
  'code',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'figure',
  'figcaption',
  'img',
  'a',
  'details',
  'summary',
];

const ALLOWED_ATTR = [
  'class',
  'style',
  'href',
  'src',
  'alt',
  'title',
  'target',
  'rel',
  'colspan',
  'rowspan',
  'loading',
  'width',
  'height',
  'open',
];

let hooksRegistered = false;

function ensureHooks() {
  if (hooksRegistered || typeof window === 'undefined') return;
  hooksRegistered = true;

  DOMPurify.addHook('uponSanitizeAttribute', (_node, data) => {
    const attrName = data.attrName.toLowerCase();
    const val = String(data.attrValue || '');

    // Strip unsafe CSS patterns from inline style attributes
    if (attrName === 'style') {
      if (/expression\s*\(|javascript:|vbscript:|@import|behavior\s*:|-moz-binding|url\s*\(/i.test(val)) {
        data.keepAttr = false;
      }
      return;
    }

    // Only allow safe http/https/relative URLs for href and src
    if (attrName === 'href' || attrName === 'src') {
      const trimmed = val.trim().toLowerCase();
      const safe =
        trimmed.startsWith('/') ||
        trimmed.startsWith('#') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('http://') ||
        trimmed.startsWith('mailto:');
      if (!safe) {
        data.keepAttr = false;
      }
    }
  });

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    if (node.tagName === 'A' && node.getAttribute('target') === '_blank') {
      node.setAttribute('rel', 'noopener noreferrer');
    }
    if (node.tagName === 'IMG') {
      node.setAttribute('loading', 'lazy');
      node.setAttribute('referrerpolicy', 'no-referrer');
    }
  });
}

export function sanitizeAdminHtml(rawHtml: string): string {
  if (!rawHtml || !rawHtml.trim()) return '';
  ensureHooks();
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form', 'input', 'button', 'textarea', 'select', 'style', 'link', 'meta'],
    ALLOW_DATA_ATTR: false,
  });
}
