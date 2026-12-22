function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Converts plain text (paragraphs separated by blank lines, single newlines to <br>)
 * into clean semantic HTML paragraphs.
 */
export function plainTextToHtml(text: string): string {
  const normalized = (text || '').replace(/\r\n?/g, '\n');
  if (!normalized.trim()) return '';

  const paragraphs = normalized.split(/\n{2,}/);
  return paragraphs
    .map((para) => {
      const trimmed = para.trim();
      if (trimmed === '***' || trimmed === '---') {
        return '<hr>';
      }
      const lines = para.split('\n').map(escapeHtml).join('<br>');
      return `<p>${lines || '<br>'}</p>`;
    })
    .join('');
}

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'blockquote',
  'hr',
  'ul',
  'ol',
  'li',
]);

function sanitizeNode(node: Node, doc: Document): Node | null {
  if (node.nodeType === Node.TEXT_NODE) {
    return doc.createTextNode(node.textContent || '');
  }

  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as HTMLElement;
  let tag = el.tagName.toLowerCase();

  // Drop scripts, styles, Word XML metadata, and comments
  if (
    tag === 'script' ||
    tag === 'style' ||
    tag === 'meta' ||
    tag === 'link' ||
    tag === 'xml' ||
    tag.startsWith('o:') ||
    tag.startsWith('w:')
  ) {
    return null;
  }

  // Normalize deprecated or heading tags
  if (tag === 'b') tag = 'strong';
  if (tag === 'i') tag = 'em';
  if (tag === 'strike' || tag === 'del') tag = 's';
  if (tag === 'div' || tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4') {
    tag = 'p';
  }

  const fragment = doc.createDocumentFragment();
  for (const child of Array.from(el.childNodes)) {
    const cleanChild = sanitizeNode(child, doc);
    if (cleanChild) fragment.appendChild(cleanChild);
  }

  // Map MS Word / Google Docs inline styles on span/p/font into semantic wrappers
  const styleAttr = (el.getAttribute('style') || '').toLowerCase();
  const isBoldStyle = /font-weight\s*:\s*(bold|[6-9]00)/.test(styleAttr);
  const isItalicStyle = /font-style\s*:\s*italic/.test(styleAttr);
  const isUnderlineStyle = /text-decoration[^;]*underline/.test(styleAttr);
  const isStrikeStyle = /text-decoration[^;]*line-through/.test(styleAttr);

  let wrapped: Node = fragment;
  if (isStrikeStyle && tag !== 's') {
    const sEl = doc.createElement('s');
    sEl.appendChild(wrapped);
    wrapped = sEl;
  }
  if (isUnderlineStyle && tag !== 'u') {
    const uEl = doc.createElement('u');
    uEl.appendChild(wrapped);
    wrapped = uEl;
  }
  if (isItalicStyle && tag !== 'em') {
    const emEl = doc.createElement('em');
    emEl.appendChild(wrapped);
    wrapped = emEl;
  }
  if (isBoldStyle && tag !== 'strong') {
    const strongEl = doc.createElement('strong');
    strongEl.appendChild(wrapped);
    wrapped = strongEl;
  }

  if (tag === 'br' || tag === 'hr') {
    return doc.createElement(tag);
  }

  if (ALLOWED_TAGS.has(tag)) {
    const out = doc.createElement(tag);
    out.appendChild(wrapped);
    return out;
  }

  return wrapped;
}

/**
 * Sanitizes pasted or edited HTML into clean semantic markup compatible with both light and dark themes.
 */
export function sanitizeRichHtml(dirtyHtml: string): string {
  if (!dirtyHtml || !dirtyHtml.trim()) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return dirtyHtml;
  }

  const parser = new DOMParser();
  const parsed = parser.parseFromString(dirtyHtml, 'text/html');
  const container = parsed.createElement('div');

  for (const child of Array.from(parsed.body.childNodes)) {
    const clean = sanitizeNode(child, parsed);
    if (clean) container.appendChild(clean);
  }

  return container.innerHTML;
}

function walkPlainText(node: Node, out: string[]): void {
  if (node.nodeType === Node.TEXT_NODE) {
    out.push((node.textContent || '').replace(/\u00a0/g, ' '));
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;

  const tag = (node as HTMLElement).tagName.toLowerCase();
  if (tag === 'br') {
    out.push('\n');
    return;
  }
  if (tag === 'hr') {
    out.push('\n\n***\n\n');
    return;
  }

  const isBlock =
    tag === 'p' || tag === 'div' || tag === 'blockquote' || tag === 'li';
  if (isBlock && out.length > 0 && !out[out.length - 1].endsWith('\n')) {
    out.push('\n\n');
  }

  for (const child of Array.from(node.childNodes)) {
    walkPlainText(child, out);
  }

  if (isBlock && !out[out.length - 1]?.endsWith('\n')) {
    out.push('\n\n');
  }
}

/**
 * Extracts clean plain text from rich HTML for word counts, search, excerpts, and .txt export.
 */
export function htmlToPlainText(html: string): string {
  if (!html || !html.trim()) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|blockquote|li)>/gi, '\n\n')
      .replace(/<hr\s*\/?>/gi, '\n\n***\n\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const out: string[] = [];
  for (const child of Array.from(doc.body.childNodes)) {
    walkPlainText(child, out);
  }
  return out
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function walkMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return (node.textContent || '').replace(/\u00a0/g, ' ');
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  const inner = Array.from(el.childNodes).map(walkMarkdown).join('');

  switch (tag) {
    case 'br':
      return '\n';
    case 'hr':
      return '\n\n---\n\n';
    case 'strong':
    case 'b':
      return inner.trim() ? `**${inner}**` : inner;
    case 'em':
    case 'i':
      return inner.trim() ? `*${inner}*` : inner;
    case 'u':
      return inner.trim() ? `<u>${inner}</u>` : inner;
    case 's':
    case 'strike':
    case 'del':
      return inner.trim() ? `~~${inner}~~` : inner;
    case 'blockquote':
      return `\n\n> ${inner.trim().replace(/\n/g, '\n> ')}\n\n`;
    case 'li':
      return `- ${inner.trim()}\n`;
    case 'ul':
    case 'ol':
      return `\n\n${inner}\n`;
    case 'p':
    case 'div':
      return `${inner.trim()}\n\n`;
    default:
      return inner;
  }
}

/**
 * Converts rich HTML into Markdown for .md chapter/novel exports.
 */
export function htmlToMarkdown(html: string): string {
  if (!html || !html.trim()) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return htmlToPlainText(html);
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  return Array.from(doc.body.childNodes)
    .map(walkMarkdown)
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
