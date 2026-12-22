#!/usr/bin/env node
/**
 * Build-time Markdown twins for every static page (`dist/**\/index.html`).
 *
 * Writes `index.md` beside each `index.html`, with YAML frontmatter and the
 * page's `<main>` content converted to Markdown. There are no runtime
 * dependencies; the site edge rules (see docs/agent-readiness.md) rewrite
 * requests with `Accept: text/markdown` to these co-located files.
 *
 * Usage:
 *   node scripts/build-markdown-twins.mjs           # write twins under dist/
 *   node scripts/build-markdown-twins.mjs --check   # verify twins are current
 *   node scripts/build-markdown-twins.mjs --root /path/to/dist
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEFAULT_DIST = fileURLToPath(new URL('../dist', import.meta.url));

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
]);

// Tags whose inner HTML is not parsed as markup.
const RAW_TEXT_TAGS = new Set([
  'script', 'style', 'title', 'textarea', 'svg', 'template', 'noscript',
]);

// Tags that never contribute content to the Markdown twin.
const SKIP_TAGS = new Set([
  'script', 'style', 'noscript', 'template', 'svg', 'canvas', 'iframe',
  'object', 'embed', 'select', 'option', 'optgroup', 'input', 'textarea',
  'button', 'source', 'track', 'map', 'area', 'video', 'audio', 'link', 'meta',
]);

const BLOCK_CONTAINER_TAGS = new Set([
  'div', 'section', 'article', 'aside', 'header', 'footer', 'main', 'nav',
  'figure', 'form', 'fieldset', 'address', 'hgroup', 'center',
]);

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©',
  reg: '®', trade: '™', mdash: '—', ndash: '–', hellip: '…', middot: '·',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»',
  times: '×', divide: '÷', deg: '°', plusmn: '±', frac12: '½', frac14: '¼',
  frac34: '¾', rarr: '→', larr: '←', uarr: '↑', darr: '↓', harr: '↔',
  bull: '•', dagger: '†', sect: '§', para: '¶', euro: '€', pound: '£',
  yen: '¥', cent: '¢', iexcl: '¡', iquest: '¿', ordf: 'ª', ordm: 'º',
  shy: '', zwj: '', zwnj: '', thinsp: ' ', ensp: ' ', emsp: ' ',
};

export function decodeEntities(value) {
  return value.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]+);/g, (match, body) => {
    if (body[0] === '#') {
      const code = body[1] === 'x' || body[1] === 'X'
        ? Number.parseInt(body.slice(2), 16)
        : Number.parseInt(body.slice(1), 10);
      if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return match;
      try {
        return String.fromCodePoint(code);
      } catch {
        return match;
      }
    }
    const named = NAMED_ENTITIES[body];
    return named === undefined ? match : named;
  });
}

function parseAttributes(raw) {
  const attrs = {};
  let source = raw.trim();
  if (source.endsWith('/')) source = source.slice(0, -1);
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = re.exec(source)) !== null) {
    const name = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[name] = decodeEntities(value);
  }
  return attrs;
}

/**
 * Minimal HTML parser producing a tree of element/text nodes. Static Astro
 * output is well-formed; raw-text elements and entity decoding are handled
 * explicitly rather than relying on regexes over the whole document.
 */
export function parseHtml(html) {
  const root = { type: 'element', tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  const len = html.length;
  let i = 0;

  const current = () => stack[stack.length - 1];
  const pushText = (text) => {
    if (!text) return;
    current().children.push({ type: 'text', text: decodeEntities(text) });
  };

  while (i < len) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      pushText(html.slice(i));
      break;
    }
    if (lt > i) pushText(html.slice(i, lt));

    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt + 4);
      i = end === -1 ? len : end + 3;
      continue;
    }
    if (html.startsWith('<![CDATA[', lt)) {
      const end = html.indexOf(']]>', lt + 9);
      pushText(html.slice(lt + 9, end === -1 ? len : end));
      i = end === -1 ? len : end + 3;
      continue;
    }
    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const end = html.indexOf('>', lt + 2);
      i = end === -1 ? len : end + 1;
      continue;
    }

    const closeMatch = /^<\/([a-zA-Z][a-zA-Z0-9:-]*)\s*>/.exec(html.slice(lt, lt + 160));
    if (closeMatch) {
      const tag = closeMatch[1].toLowerCase();
      for (let s = stack.length - 1; s >= 1; s -= 1) {
        if (stack[s].tag === tag) {
          stack.length = s;
          break;
        }
      }
      i = lt + closeMatch[0].length;
      continue;
    }

    const openMatch = /^<([a-zA-Z][a-zA-Z0-9:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/.exec(html.slice(lt));
    if (!openMatch) {
      pushText('<');
      i = lt + 1;
      continue;
    }

    const tag = openMatch[1].toLowerCase();
    const rawAttrs = openMatch[2] ?? '';
    const selfClosing = /\/\s*$/.test(rawAttrs);
    const node = { type: 'element', tag, attrs: parseAttributes(rawAttrs), children: [] };
    current().children.push(node);
    i = lt + openMatch[0].length;

    if (RAW_TEXT_TAGS.has(tag) && !selfClosing) {
      const closeRe = new RegExp(`</${tag}\\s*>`, 'i');
      const rest = html.slice(i);
      const closeMatchRaw = closeRe.exec(rest);
      const raw = closeMatchRaw ? rest.slice(0, closeMatchRaw.index) : rest;
      node.children.push({ type: 'text', text: decodeEntities(raw) });
      i += closeMatchRaw ? closeMatchRaw.index + closeMatchRaw[0].length : rest.length;
      continue;
    }

    if (!VOID_TAGS.has(tag) && !selfClosing) stack.push(node);
  }

  return root;
}

function findAll(node, tag, results = []) {
  for (const child of node.children ?? []) {
    if (child.type !== 'element') continue;
    if (child.tag === tag) results.push(child);
    findAll(child, tag, results);
  }
  return results;
}

function findFirst(node, tag) {
  for (const child of node.children ?? []) {
    if (child.type !== 'element') continue;
    if (child.tag === tag) return child;
    const nested = findFirst(child, tag);
    if (nested) return nested;
  }
  return null;
}

function rawText(node) {
  if (node.type === 'text') return node.text;
  if (node.type !== 'element') return '';
  return (node.children ?? []).map(rawText).join('');
}

function isHidden(node) {
  const { attrs } = node;
  if (attrs.hidden !== undefined) return true;
  if (attrs['aria-hidden'] === 'true') return true;
  if (typeof attrs.style === 'string' && /display\s*:\s*none/i.test(attrs.style)) return true;
  return false;
}

function inlineText(node) {
  return renderChildren(node, { inline: true }).replace(/\s+/g, ' ');
}

function trimTrailing(value) {
  return value.replace(/[ \t]+$/g, '');
}

function renderNode(node, ctx) {
  if (node.type === 'text') {
    if (ctx.raw) return node.text;
    return node.text.replace(/[ \t\r\n\f]+/g, ' ');
  }
  if (node.type !== 'element') return '';

  const tag = node.tag;
  if (SKIP_TAGS.has(tag) || isHidden(node)) return '';

  const inner = () => renderChildren(node, ctx);
  const block = (content) => {
    const trimmed = content.trim();
    if (!trimmed) return '';
    return `\n\n${trimmed}\n\n`;
  };
  const inlineOrBlock = (content, fallback) => (
    ctx.inline ? content : block(content || fallback)
  );

  switch (tag) {
    case 'br':
      if (ctx.inline) return ctx.tableCell ? '<br>' : ' ';
      return '  \n';
    case 'wbr':
      return '';
    case 'img': {
      const alt = (node.attrs.alt ?? '').trim();
      const src = node.attrs.src ?? '';
      if (!src || !alt) return '';
      const title = node.attrs.title ? ` "${node.attrs.title.replace(/"/g, '\\"')}"` : '';
      return `![${alt}](${src}${title})`;
    }
    case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': {
      const content = inlineText(node).trim();
      if (!content) return '';
      if (ctx.inline) return content;
      if (ctx.listItem) return `\n\n**${content}**\n\n`;
      return `\n\n${'#'.repeat(Number(tag[1]))} ${content}\n\n`;
    }
    case 'p': {
      const content = ctx.inline ? inner().trim() : block(inner());
      if (!ctx.inline || !content) return content;
      return ctx.tableCell ? `${content} ` : `${content} `;
    }
    case 'strong': case 'b': {
      const content = inner().trim();
      return content ? `**${content}**` : '';
    }
    case 'em': case 'i': {
      const content = inner().trim();
      return content ? `*${content}*` : '';
    }
    case 'del': case 's': case 'strike': {
      const content = inner().trim();
      return content ? `~~${content}~~` : '';
    }
    case 'code': {
      if (ctx.inPre) return node.children.map(rawText).join('');
      const content = rawText(node).replace(/\s+/g, ' ').trim();
      if (!content) return '';
      const ticks = content.includes('`') ? '``' : '`';
      const pad = content.startsWith('`') || content.endsWith('`') ? ' ' : '';
      return `${ticks}${pad}${content}${pad}${ticks}`;
    }
    case 'pre': {
      let content = rawText(node);
      content = content.replace(/^\r?\n/, '').replace(/\r?\n$/, '');
      if (!content.trim()) return '';
      const codeChild = node.children.find((child) => child.type === 'element' && child.tag === 'code');
      const cls = `${codeChild?.attrs.class ?? ''} ${node.attrs.class ?? ''}`;
      const langMatch = /(?:^|\s)language-([\w+-]+)/i.exec(cls);
      const lang = langMatch ? langMatch[1] : '';
      let maxTicks = 0;
      for (const match of content.matchAll(/`+/g)) maxTicks = Math.max(maxTicks, match[0].length);
      const fence = '`'.repeat(Math.max(3, maxTicks + 1));
      // Use a fenced block so syntax highlighting/language hints survive.
      return `\n\n${fence}${lang}\n${content}\n${fence}\n\n`;
    }
    case 'blockquote': {
      const content = renderChildren(node, { ...ctx, inline: false }).trim();
      if (!content) return '';
      const quoted = content.split('\n').map((line) => (line ? `> ${line}` : '>')).join('\n');
      return ctx.inline ? quoted.replace(/\n/g, ' ') : `\n\n${quoted}\n\n`;
    }
    case 'hr':
      return ctx.inline ? '' : '\n\n---\n\n';
    case 'ul': case 'ol':
      return renderList(node, tag === 'ol', ctx);
    case 'li': {
      // Stray li outside a list container.
      const content = inner().trim();
      return content ? `\n\n- ${content.replace(/\n+/g, ' ')}\n\n` : '';
    }
    case 'dl':
      return renderDefinitionList(node, ctx);
    case 'dt': {
      const content = inlineText(node).trim();
      return content ? `\n\n**${content}**\n\n` : '';
    }
    case 'dd': {
      const content = renderChildren(node, ctx).trim();
      return content ? `\n\n${content}\n\n` : '';
    }
    case 'table':
      return renderTable(node, ctx);
    case 'caption': {
      const content = inlineText(node).trim();
      return content ? `\n\n*${content}*\n\n` : '';
    }
    case 'details': {
      const summaryNode = node.children.find((child) => child.type === 'element' && child.tag === 'summary');
      const summary = summaryNode ? inlineText(summaryNode).trim() : '';
      const rest = node.children.filter((child) => child !== summaryNode);
      const body = renderChildren({ type: 'element', tag: 'div', attrs: {}, children: rest }, ctx).trim();
      if (ctx.inline) return [summary, body].filter(Boolean).join(' — ');
      let out = '';
      if (summary) out += `\n\n**${summary}**\n\n`;
      if (body) out += `${body}\n\n`;
      return out;
    }
    case 'summary': {
      const content = inlineText(node).trim();
      return content ? `**${content}**` : '';
    }
    case 'figure': {
      const content = renderChildren(node, ctx).trim();
      return ctx.inline ? content.replace(/\n+/g, ' ') : block(content);
    }
    case 'figcaption': {
      const content = inlineText(node).trim();
      if (!content) return '';
      return ctx.inline ? content : `\n\n_${content}_\n\n`;
    }
    case 'abbr': {
      const content = inner();
      return content;
    }
    case 'a': {
      const href = node.attrs.href ?? '';
      const content = renderChildren(node, ctx).trim();
      if (!href) return content;
      if (ctx.inline || (!content.includes('\n') && !/^\s*\n/m.test(content))) {
        const label = content.replace(/\n+/g, ' ').trim() || href;
        return `[${label}](${href})`;
      }
      // Block-level link card (e.g. blog post cards): keep inner blocks and add the link.
      const label = (node.attrs['aria-label'] || node.attrs.title || 'Read more').trim();
      return `\n\n${content}\n\n[${label}](${href})\n\n`;
    }
    case 'span': case 'small': case 'time': case 'mark': case 'bdi': case 'bdo':
    case 'u': case 'ins': case 'q': case 'cite': case 'kbd': case 'samp':
    case 'var': case 'ruby': case 'rt': case 'rp': case 'label': case 'legend':
      return ctx.inline ? inner() : inner();
    case 'sup': case 'sub':
      return inner();
    case 'body': case 'html': case 'head':
      return inner();
    default:
      if (BLOCK_CONTAINER_TAGS.has(tag)) {
        const content = inner().trim();
        if (!content) return '';
        return ctx.inline ? `${content} ` : `\n\n${content}\n\n`;
      }
      return inner();
  }
}

function needsInlineSpace(previous, next) {
  if (!previous || !next) return false;
  if (/\s$/.test(previous) || /^\s/.test(next)) return false;
  if (previous.endsWith('\n') || next.startsWith('\n')) return false;
  // Do not separate words from following punctuation or opening brackets.
  if (/^[,.;:!?)\]}]/.test(next) || /%/.test(next[0]) || next.startsWith('/')) return false;
  if (/[([{/]$/.test(previous)) return false;
  return true;
}

function renderChildren(node, ctx) {
  let output = '';
  for (const child of node.children ?? []) {
    const rendered = renderNode(child, ctx);
    if (!rendered) continue;
    if (needsInlineSpace(output, rendered)) output += ' ';
    output += rendered;
  }
  return output;
}

function collectListItems(node) {
  const items = [];
  for (const child of node.children ?? []) {
    if (child.type !== 'element') continue;
    if (child.tag === 'li') items.push(child);
    else if (child.tag === 'ul' || child.tag === 'ol' || child.tag === 'div') {
      // Malformed lists occasionally wrap items; keep them discoverable.
      items.push(...collectListItems(child));
    }
  }
  return items;
}

function renderList(node, ordered, ctx) {
  const items = collectListItems(node);
  if (items.length === 0) return '';
  const lines = [];
  let index = 0;
  for (const li of items) {
    index += 1;
    const marker = ordered ? `${index}. ` : '- ';
    const nested = [];
    const contentNodes = [];
    for (const child of li.children ?? []) {
      if (child.type === 'element' && (child.tag === 'ul' || child.tag === 'ol')) nested.push(child);
      else contentNodes.push(child);
    }
    const content = renderChildren(
      { type: 'element', tag: 'div', attrs: {}, children: contentNodes },
      { ...ctx, listItem: true },
    ).trim();
    const contentLines = content ? content.split('\n') : [''];
    const first = trimTrailing(contentLines[0]);
    lines.push(`${marker}${first}`.trimEnd());
    const indent = ' '.repeat(marker.length);
    for (let i = 1; i < contentLines.length; i += 1) {
      const line = trimTrailing(contentLines[i]);
      lines.push(line ? `${indent}${line}` : '');
    }
    for (const child of nested) {
      const rendered = renderList(child, child.tag === 'ol', ctx).trim();
      for (const line of rendered.split('\n')) {
        lines.push(line ? `${indent}${line}` : '');
      }
    }
  }
  const joined = lines.join('\n');
  return ctx.inline ? joined.replace(/\s*\n\s*/g, '; ') : `\n\n${joined}\n\n`;
}

function renderDefinitionList(node, ctx) {
  const pairs = [];
  let pendingTerm = null;

  const visit = (container) => {
    for (const child of container.children ?? []) {
      if (child.type !== 'element') continue;
      if (child.tag === 'dt') {
        if (pendingTerm !== null) pairs.push({ term: pendingTerm, value: '' });
        pendingTerm = inlineText(child).trim();
      } else if (child.tag === 'dd') {
        const value = renderChildren(child, { ...ctx, inline: false }).trim();
        pairs.push({ term: pendingTerm, value });
        pendingTerm = null;
      } else if (child.tag === 'div' || child.tag === 'section' || child.tag === 'dl') {
        visit(child);
      } else if (child.tag === 'p') {
        const value = inlineText(child).trim();
        if (value) pairs.push({ term: pendingTerm, value });
        pendingTerm = null;
      }
    }
  };
  visit(node);
  if (pendingTerm !== null) pairs.push({ term: pendingTerm, value: '' });
  const usable = pairs.filter((pair) => pair.term || pair.value);
  if (usable.length === 0) return '';
  const lines = [];
  for (const { term, value } of usable) {
    const flatValue = value.replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
    if (term && flatValue) lines.push(`- **${term}**: ${flatValue}`);
    else if (term) lines.push(`- **${term}**`);
    else lines.push(`- ${flatValue}`);
  }
  const joined = lines.join('\n');
  return ctx.inline ? joined.replace(/\s*\n\s*/g, '; ') : `\n\n${joined}\n\n`;
}

function collectRows(node, rows = []) {
  for (const child of node.children ?? []) {
    if (child.type !== 'element') continue;
    if (child.tag === 'tr') rows.push(child);
    else if (child.tag === 'thead' || child.tag === 'tbody' || child.tag === 'tfoot' || child.tag === 'table') {
      collectRows(child, rows);
    }
  }
  return rows;
}

function renderTable(node, ctx) {
  const rows = collectRows(node);
  if (rows.length === 0) return '';
  const cellText = (cell) => {
    const rendered = renderChildren(cell, { ...ctx, inline: true, tableCell: true });
    return rendered
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\|/g, '\\|');
  };
  const matrix = rows.map((row) => (row.children ?? [])
    .filter((child) => child.type === 'element' && (child.tag === 'th' || child.tag === 'td'))
    .map(cellText));
  const columnCount = Math.max(1, ...matrix.map((row) => row.length));
  const padRow = (row) => {
    const copy = [...row];
    while (copy.length < columnCount) copy.push('');
    return copy;
  };
  const [header, ...body] = matrix;
  const headerLine = `| ${padRow(header).join(' | ')} |`;
  const separatorLine = `| ${Array.from({ length: columnCount }, () => '---').join(' | ')} |`;
  const bodyLines = body.map((row) => `| ${padRow(row).join(' | ')} |`);
  const captionNode = (node.children ?? []).find((child) => child.type === 'element' && child.tag === 'caption');
  const caption = captionNode ? `*${inlineText(captionNode).trim()}*\n\n` : '';
  const table = [headerLine, separatorLine, ...bodyLines].join('\n');
  if (ctx.inline) return matrix.flat().join(' ');
  return `\n\n${caption}${table}\n\n`;
}

function normalizeWhitespaceLines(markdown) {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const output = [];
  let fence = null;
  for (const rawLine of lines) {
    const trimmedStart = rawLine.trimStart();
    const fenceMatch = /^(`{3,}|~{3,})/.exec(trimmedStart);
    if (fence) {
      output.push(rawLine);
      if (fenceMatch && rawLine.trim() === fenceMatch[1] && fenceMatch[1].length >= fence.length) {
        fence = null;
      }
      continue;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      output.push(trimTrailing(rawLine));
      continue;
    }
    const line = trimTrailing(rawLine);
    if (line.trim() === '') {
      if (output.length === 0 || output[output.length - 1] === '') continue;
      output.push('');
    } else {
      output.push(line);
    }
  }
  while (output.length > 0 && output[output.length - 1] === '') output.pop();
  return `${output.join('\n')}\n`;
}

function yamlString(value) {
  return JSON.stringify(String(value));
}

/**
 * Convert one built HTML document to its Markdown twin.
 * @param {string} html
 * @returns {{ markdown: string, title: string, description: string }}
 */
export function htmlToMarkdown(html) {
  const root = parseHtml(html);
  const htmlEl = findFirst(root, 'html');
  const head = findFirst(root, 'head');
  const titleEl = head ? findFirst(head, 'title') : findFirst(root, 'title');
  const title = titleEl ? rawText(titleEl).replace(/\s+/g, ' ').trim() : '';

  const metas = head ? findAll(head, 'meta') : [];
  const metaBy = (attr, value) => metas.find((meta) => (meta.attrs[attr] ?? '').toLowerCase() === value);
  const description = (
    metaBy('name', 'description')?.attrs.content ??
    metaBy('property', 'og:description')?.attrs.content ??
    ''
  ).trim();
  const image = (metaBy('property', 'og:image')?.attrs.content ?? '').trim();
  const canonical = head
    ? findAll(head, 'link').find((link) => (link.attrs.rel ?? '').toLowerCase() === 'canonical')?.attrs.href ?? ''
    : '';
  const lang = (htmlEl?.attrs.lang ?? '').trim();

  const main = findFirst(root, 'main') ?? findFirst(root, 'body') ?? root;
  const body = normalizeWhitespaceLines(renderNode(main, { inline: false })).trim();

  const frontmatter = [];
  if (title) frontmatter.push(`title: ${yamlString(title)}`);
  if (description) frontmatter.push(`description: ${yamlString(description)}`);
  if (image) frontmatter.push(`image: ${yamlString(image)}`);
  if (canonical) frontmatter.push(`canonical: ${yamlString(canonical)}`);
  if (lang) frontmatter.push(`lang: ${yamlString(lang)}`);

  const header = frontmatter.length > 0 ? `---\n${frontmatter.join('\n')}\n---\n\n` : '';
  return { markdown: `${header}${body}\n`, title, description };
}

function listIndexHtml(dir, files = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) listIndexHtml(full, files);
    else if (entry.name === 'index.html') files.push(full);
  }
  return files.sort();
}

export function buildTwins({ distDir = DEFAULT_DIST, check = false } = {}) {
  const root = resolve(distDir);
  if (!existsSync(root)) throw new Error(`dist directory not found: ${root}`);
  const pages = listIndexHtml(root);
  const written = [];
  const stale = [];
  for (const htmlPath of pages) {
    const mdPath = join(htmlPath, '..', 'index.md');
    const html = readFileSync(htmlPath, 'utf8');
    const { markdown } = htmlToMarkdown(html);
    if (check) {
      const current = existsSync(mdPath) ? readFileSync(mdPath, 'utf8') : null;
      if (current !== markdown) stale.push(relative(root, mdPath));
    } else {
      writeFileSync(mdPath, markdown);
    }
    written.push(relative(root, mdPath));
  }
  return { count: pages.length, written, stale };
}

function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const rootFlag = args.indexOf('--root');
  const distDir = rootFlag !== -1 ? args[rootFlag + 1] : DEFAULT_DIST;
  const { count, stale } = buildTwins({ distDir, check });
  if (check) {
    if (stale.length > 0) {
      console.error(`FAIL: ${stale.length} of ${count} Markdown twins are missing or stale:`);
      for (const file of stale.slice(0, 20)) console.error(`  - ${file}`);
      console.error('Run: node scripts/build-markdown-twins.mjs');
      process.exit(1);
    }
    console.log(`PASS: ${count} Markdown twins match their built HTML pages`);
    return;
  }
  console.log(`Wrote ${count} Markdown twins (index.md beside index.html) under ${resolve(distDir)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
