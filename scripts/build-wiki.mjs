#!/usr/bin/env node
/*
  scripts/build-wiki.mjs
  ----------------------
  Compiles all wiki/*.md files into static, SEO-indexable HTML pages under wiki/,
  generates wiki/_media/search-index.json, updates sitemap.xml, and validates
  every internal wiki link and #anchor target.

  Run via: npm run build:wiki
*/
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const wikiDir = join(root, 'wiki');

const deepboundJson = JSON.parse(readFileSync(join(root, 'data/deepbound.json'), 'utf8'));
const version = deepboundJson.version || '';

const wikiIndexRaw = JSON.parse(readFileSync(join(wikiDir, '_media/wiki-index.json'), 'utf8'));
const indexMetaByRoute = new Map(wikiIndexRaw.map((item) => [item.route, item]));

const sidebarMd = readFileSync(join(wikiDir, '_sidebar.md'), 'utf8');

const WIKI_FOLDER_META = {
  blocks: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Blocks', sectionHref: '/items?id=blocks' },
  walls: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Walls', sectionHref: '/items?id=walls' },
  tools: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Tools', sectionHref: '/items?id=tools' },
  weapons: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Weapons', sectionHref: '/items?id=weapons' },
  armor: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Armor', sectionHref: '/items?id=armor' },
  accessories: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Accessories', sectionHref: '/items?id=accessories' },
  consumables: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Consumables', sectionHref: '/items?id=consumables-and-potions' },
  materials: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Materials', sectionHref: '/items?id=materials-and-metals' },
  special: { tab: '/items', parentLabel: 'Items', parentHref: '/items', sectionLabel: 'Special Items', sectionHref: '/items?id=special-items' },
  enemies: { tab: '/mechanics', parentLabel: 'Mechanics', parentHref: '/mechanics', sectionLabel: 'Enemies', sectionHref: '/mechanics?id=enemies' },
  bosses: { tab: '/mechanics', parentLabel: 'Mechanics', parentHref: '/mechanics', sectionLabel: 'Bosses', sectionHref: '/mechanics?id=dracula' },
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function decodeBasicEntities(str) {
  return String(str)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripHtmlTags(str) {
  return String(str).replace(/<[^>]*>/g, '');
}

function slugify(rawHtmlOrText) {
  const plain = decodeBasicEntities(stripHtmlTags(rawHtmlOrText)).trim().toLowerCase();
  return plain
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function walkMarkdown(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name === '_media' || entry.name === 'node_modules') continue;
      out.push(...walkMarkdown(join(dir, entry.name)));
    } else if (entry.name.endsWith('.md')) {
      if (entry.name === '_coverpage.md' || entry.name === '_sidebar.md') continue;
      out.push(join(dir, entry.name));
    }
  }
  return out;
}

function fileToRoute(filePath) {
  const rel = relative(wikiDir, filePath).replace(/\\/g, '/');
  if (rel === 'README.md') return '/';
  return '/' + rel.replace(/\.md$/, '');
}

function routeToPrefixes(route) {
  if (route === '/') return { wikiRoot: '', siteRoot: '../', outFile: join(wikiDir, 'index.html') };
  const segments = route.replace(/^\//, '').split('/');
  const depth = segments.length;
  return {
    wikiRoot: '../'.repeat(depth),
    siteRoot: '../'.repeat(depth + 1),
    outFile: join(wikiDir, ...segments, 'index.html'),
  };
}

function resolveWikiHref(href, wikiRoot, siteRoot, currentRoute) {
  if (!href) return href;
  if (/^(https?:|mailto:|tel:|data:)/i.test(href)) return href;
  if (href.startsWith('#') && !href.startsWith('#/')) return href;

  if (href.startsWith('../')) {
    return siteRoot + href.slice(3);
  }
  if (href.startsWith('_media/')) {
    return wikiRoot + href;
  }

  // Internal wiki link: #/..., /..., or relative foo.md
  let normalized = href;
  if (normalized.startsWith('#/')) normalized = normalized.slice(1);
  if (!normalized.startsWith('/')) {
    // Relative .md or relative path
    const baseDir = currentRoute === '/' ? '/' : currentRoute.replace(/\/[^/]+$/, '/');
    normalized = baseDir + normalized;
  }

  const [rawPath, rawQuery] = normalized.split('?');
  let targetRoute = rawPath.replace(/\.md$/i, '');
  if (targetRoute !== '/' && targetRoute.endsWith('/')) {
    targetRoute = targetRoute.slice(0, -1);
  }

  let anchor = '';
  if (rawQuery) {
    const idMatch = rawQuery.match(/(?:^|&)id=([^&]+)/);
    if (idMatch) {
      let decoded = idMatch[1];
      try { decoded = decodeURIComponent(decoded); } catch {}
      anchor = '#' + decoded;
    }
  }

  const baseHref = targetRoute === '/'
    ? (wikiRoot || './')
    : `${wikiRoot}${targetRoute.replace(/^\//, '')}/`;

  return baseHref + anchor;
}

function rewriteHtmlAttributes(html, wikiRoot, siteRoot, currentRoute) {
  html = html.replace(/\bsrc="([^"]+)"/g, (m, src) => {
    if (src.startsWith('_media/')) return `src="${wikiRoot}${src}"`;
    if (src.startsWith('../')) return `src="${siteRoot}${src.slice(3)}"`;
    return m;
  });
  html = html.replace(/\bhref="([^"]+)"/g, (m, href) => {
    const nextHref = resolveWikiHref(href, wikiRoot, siteRoot, currentRoute);
    return `href="${escapeHtml(nextHref)}"`;
  });
  return html;
}

function renderSidebarHtml(currentRoute, wikiRoot) {
  const lines = sidebarMd.replace(/\r\n/g, '\n').split('\n');
  let html = '<ul>\n';
  let inGroup = false;

  for (const rawLine of lines) {
    const groupMatch = rawLine.match(/^- \*\*(.+?)\*\*\s*$/);
    if (groupMatch) {
      if (inGroup) html += '</ul></li>\n';
      html += `<li><p>${escapeHtml(groupMatch[1])}</p><ul>\n`;
      inGroup = true;
      continue;
    }
    const itemMatch = rawLine.match(/^\s*- \[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/);
    if (itemMatch) {
      const label = itemMatch[1];
      const target = itemMatch[2];
      const ignore = itemMatch[3] === ':ignore';
      if (ignore || /^https?:\/\//i.test(target)) {
        html += `<li><a href="${escapeHtml(target)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a></li>\n`;
      } else {
        const href = resolveWikiHref(target, wikiRoot, '../', currentRoute);
        const targetRoute = target.split('?')[0].replace(/\.md$/i, '') || '/';
        const isActive = targetRoute === currentRoute && !target.includes('?id=');
        html += `<li${isActive ? ' class="active"' : ''}><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>\n`;
      }
    }
  }
  if (inGroup) html += '</ul></li>\n';
  html += '</ul>';
  return html;
}

function extractDescription(rawMd, fallbackTitle) {
  const cleaned = rawMd
    .replace(/<div class="wiki-infobox">[\s\S]*?<\/div>\s*\n\s*\n?/m, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^#.*$/gm, '')
    .replace(/^>.*$/gm, '')
    .replace(/^\|.*$/gm, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return `${fallbackTitle} — Official Deepbound Wiki by KanKan Studios.`;
  return cleaned.length > 155 ? cleaned.slice(0, 152).replace(/\s+\S*$/, '') + '...' : cleaned;
}

function extractSearchExcerpt(rawMd) {
  return rawMd
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#*_`>|~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 600);
}

function buildNavboxHtml(wikiRoot, siteRoot, currentRoute) {
  const link = (r, label) => `<a href="${escapeHtml(resolveWikiHref(r, wikiRoot, siteRoot, currentRoute))}">${label}</a>`;
  return (
    `<div class="wiki-navbox">` +
      `<div class="wiki-navbox-header"><span>Deepbound Wiki Navigation</span><a href="#top">Top &uarr;</a></div>` +
      `<div class="wiki-navbox-row"><div class="wiki-navbox-label">Guides</div><div class="wiki-navbox-links">` +
        link('/', 'Main Page') +
        link('/getting-started', 'Getting Started') +
        link('/getting-started?id=controls', 'Controls') +
        link('/getting-started?id=first-steps-follow-the-guide', '14-Step Guide') +
      `</div></div>` +
      `<div class="wiki-navbox-row"><div class="wiki-navbox-label">World &amp; Combat</div><div class="wiki-navbox-links">` +
        link('/mechanics', 'Mechanics') +
        link('/mechanics?id=world-and-biomes', 'Biomes &amp; Ores') +
        link('/mechanics?id=enemies', 'Enemies &amp; Drops') +
        link('/bosses/dracula', 'Dracula &amp; Bosses') +
        link('/mechanics?id=fishing-and-fluids', 'Fishing &amp; Fluids') +
        link('/mechanics?id=achievements', 'Achievements') +
      `</div></div>` +
      `<div class="wiki-navbox-row"><div class="wiki-navbox-label">Crafting &amp; Items</div><div class="wiki-navbox-links">` +
        link('/crafting', 'All Recipes') +
        link('/items', 'Items Reference') +
        link('/items?id=weapons', 'Weapons &amp; Armor') +
        link('/items?id=accessories', 'Accessories &amp; Potions') +
      `</div></div>` +
      `<div class="wiki-navbox-row"><div class="wiki-navbox-label">KanKan Studios</div><div class="wiki-navbox-links">` +
        `<a href="${siteRoot}deepbound.html">Game Page</a>` +
        `<a href="${siteRoot}deepbound.html#updates">Patch Notes</a>` +
        `<a href="${siteRoot}index.html">Studio Home</a>` +
        `<a href="https://store.steampowered.com/app/4508390/Deepbound/" target="_blank" rel="noopener noreferrer">Steam Demo</a>` +
      `</div></div>` +
    `</div>`
  );
}

const LEGACY_HASH_REDIRECT_SCRIPT = `<script>
    (function () {
      var h = window.location.hash || '';
      if (h.indexOf('#/') !== 0) return;
      var raw = h.slice(1);
      var qIdx = raw.indexOf('?');
      var path = qIdx === -1 ? raw : raw.slice(0, qIdx);
      var query = qIdx === -1 ? '' : raw.slice(qIdx + 1);
      var idMatch = query.match(/(?:^|&)id=([^&]+)/);
      var anchor = idMatch ? '#' + idMatch[1] : '';
      var clean = path.replace(/^\\/+|\\/+$/g, '');
      var dest = clean ? clean + '/' + anchor : anchor;
      if (dest) window.location.replace(dest);
    })();
  </script>`;

const mdFiles = walkMarkdown(wikiDir).sort();
const pages = [];
const pageHeadingIds = new Map(); // route -> Set(ids)

for (const filePath of mdFiles) {
  const route = fileToRoute(filePath);
  const { wikiRoot, siteRoot, outFile } = routeToPrefixes(route);
  const rawMd = readFileSync(filePath, 'utf8').replace(/\{\{version\}\}/g, version);

  const headings = [];
  const seenIds = new Map();
  let pageTitle = '';

  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const innerHtml = this.parser.parseInline(tokens);
        const plainText = decodeBasicEntities(stripHtmlTags(innerHtml)).trim();
        if (depth === 1 && !pageTitle) {
          pageTitle = plainText;
        }
        let baseSlug = slugify(innerHtml) || `section-${headings.length + 1}`;
        const count = seenIds.get(baseSlug) || 0;
        seenIds.set(baseSlug, count + 1);
        const id = count === 0 ? baseSlug : `${baseSlug}-${count}`;

        if (depth === 2 || depth === 3) {
          headings.push({ depth, id, text: plainText });
        }
        return `<h${depth} id="${escapeHtml(id)}"><a class="anchor" href="#${escapeHtml(id)}"><span>${innerHtml}</span></a></h${depth}>\n`;
      },
    },
  });

  let articleHtml = marked.parse(rawMd);
  articleHtml = rewriteHtmlAttributes(articleHtml, wikiRoot, siteRoot, route);

  const isHome = route === '/';
  const folder = route.replace(/^\//, '').split('/')[0] || '';
  const folderMeta = WIKI_FOLDER_META[folder] || null;
  const activeTabPath = folderMeta ? folderMeta.tab : route;

  if (!pageTitle) {
    pageTitle = isHome ? 'Deepbound Wiki' : route.split('/').pop().replace(/_/g, ' ');
  }

  // Breadcrumbs & TOC (non-home)
  if (!isHome) {
    const homeHref = wikiRoot || './';
    const crumbsHtml = folderMeta
      ? `<div class="wiki-breadcrumbs"><a href="${escapeHtml(homeHref)}">Deepbound Wiki</a> &rsaquo; <a href="${escapeHtml(resolveWikiHref(folderMeta.parentHref, wikiRoot, siteRoot, route))}">${escapeHtml(folderMeta.parentLabel)}</a> &rsaquo; <a href="${escapeHtml(resolveWikiHref(folderMeta.sectionHref, wikiRoot, siteRoot, route))}">${escapeHtml(folderMeta.sectionLabel)}</a> &rsaquo; <span>${escapeHtml(pageTitle)}</span></div>`
      : `<div class="wiki-breadcrumbs"><a href="${escapeHtml(homeHref)}">Deepbound Wiki</a> &rsaquo; <span>${escapeHtml(pageTitle)}</span></div>`;

    if (/<h1\b[^>]*>/.test(articleHtml)) {
      articleHtml = articleHtml.replace(/<h1\b[^>]*>/, (m) => crumbsHtml + m);
    } else {
      articleHtml = crumbsHtml + articleHtml;
    }

    if (headings.length >= 2) {
      let h2Count = 0;
      let h3Count = 0;
      const tocItems = headings
        .map((hd) => {
          let numText = '';
          let cls = '';
          if (hd.depth === 2) {
            h2Count++;
            h3Count = 0;
            numText = String(h2Count);
          } else {
            h3Count++;
            numText = `${h2Count}.${h3Count}`;
            cls = ' class="toc-sub"';
          }
          return `<li${cls}><a href="#${escapeHtml(hd.id)}"><span class="wiki-toc-num">${numText}</span>${escapeHtml(hd.text)}</a></li>`;
        })
        .join('');

      const tocHtml =
        `<div class="wiki-toc" role="navigation" aria-label="Table of contents">` +
          `<div class="wiki-toc-header"><span>Contents</span><button type="button" class="wiki-toc-toggle">[hide]</button></div>` +
          `<ul class="wiki-toc-list">${tocItems}</ul>` +
        `</div>\n`;

      if (/<h2\b[^>]*>/.test(articleHtml)) {
        articleHtml = articleHtml.replace(/<h2\b[^>]*>/, (m) => tocHtml + m);
      }
    }
  }

  // Navbox
  articleHtml += '\n' + buildNavboxHtml(wikiRoot, siteRoot, route);

  // Collect all element IDs present in final articleHtml (for validation)
  const idSet = new Set();
  for (const m of articleHtml.matchAll(/\bid="([^"]+)"/g)) {
    idSet.add(m[1]);
  }
  pageHeadingIds.set(route, idSet);

  const fullTitle = isHome ? 'Deepbound Wiki | KanKan Studios' : `${pageTitle} — Deepbound Wiki | KanKan Studios`;
  const description = isHome
    ? 'Official Deepbound Wiki by KanKan Studios — controls, mechanics, biomes, crafting recipes, items, and boss guides.'
    : extractDescription(rawMd, pageTitle);
  const canonicalUrl = `https://kankangames.com/wiki${isHome ? '/' : route + '/'}`;

  const tabs = [
    { path: '/', label: 'Main Page', icon: '_media/sprites/ach-deepbound.png' },
    { path: '/getting-started', label: 'Getting Started', icon: '_media/sprites/guide-icon.png' },
    { path: '/mechanics', label: 'Mechanics', icon: '_media/sprites/torch.png' },
    { path: '/crafting', label: 'Crafting', icon: '_media/sprites/crafting.png' },
    { path: '/items', label: 'Items', icon: '_media/sprites/inventory.png' },
  ];
  const tabsHtml = tabs
    .map((t) => {
      const isActive = t.path === activeTabPath || (isHome && t.path === '/');
      const href = resolveWikiHref(t.path, wikiRoot, siteRoot, route);
      return `<a href="${escapeHtml(href)}"${isActive ? ' class="is-active"' : ''}><img src="${wikiRoot}${t.icon}" alt="" class="wiki-sprite" /><span>${t.label}</span></a>`;
    })
    .join('\n          ');

  const quickLinksHtml = [
    { to: '/bosses/dracula', label: 'Bosses' },
    { to: '/mechanics?id=world-and-biomes', label: 'Biomes' },
    { to: '/mechanics?id=achievements', label: 'Achievements' },
  ]
    .map((q) => `<a href="${escapeHtml(resolveWikiHref(q.to, wikiRoot, siteRoot, route))}">${q.label}</a>`)
    .join('\n        ');

  const sidebarHtml = renderSidebarHtml(route, wikiRoot);
  const homeLink = wikiRoot || './';

  const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, minimum-scale=1.0" />
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="icon" href="${siteRoot}images/icon.png" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="KanKan Studios" />
  <meta property="og:title" content="${escapeHtml(fullTitle)}" />
  <meta property="og:description" content="${escapeHtml(description)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:image" content="https://kankangames.com/images/og-cover.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(fullTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(description)}" />
  <meta name="twitter:image" content="https://kankangames.com/images/og-cover.jpg" />
  <link rel="stylesheet" href="${siteRoot}css/fonts.css" />
  <link rel="stylesheet" href="${wikiRoot}wiki.css" />
  ${isHome ? LEGACY_HASH_REDIRECT_SCRIPT : ''}
</head>
<body id="top" data-wiki-root="${escapeHtml(wikiRoot)}">
  <div class="wiki-utilbar">
    <div class="wiki-util-left">
      <a href="${siteRoot}index.html">&larr; KanKan Studios</a>
      <span class="wiki-util-sep wiki-util-hide-sm">&bull;</span>
      <a href="${siteRoot}deepbound.html" class="wiki-util-hide-sm">Game Page</a>
      <span class="wiki-util-sep wiki-util-hide-sm">&bull;</span>
      <a href="${siteRoot}deepbound.html#updates" class="wiki-util-hide-sm">Patch Notes</a>
    </div>
    <div class="wiki-util-right">
      <span id="wiki-topbar-version" class="wiki-util-ver">${version ? 'Demo v' + escapeHtml(version) : ''}</span>
      <a href="https://discord.com/invite/9TdPZskxCu" target="_blank" rel="noopener noreferrer" class="wiki-util-hide-sm">Discord</a>
      <a href="https://store.steampowered.com/app/4508390/Deepbound/" target="_blank" rel="noopener noreferrer" class="wiki-util-steam">Steam Demo &nearr;</a>
    </div>
  </div>

  <header class="wiki-shell-header">
    <div class="wiki-masthead">
      <a href="${escapeHtml(homeLink)}" class="wiki-masthead-brand">
        <img src="${siteRoot}images/deepbound-logo.png" alt="Deepbound" class="wiki-masthead-logo pixel-art" />
        <span class="wiki-masthead-badge">OFFICIAL WIKI</span>
      </a>
      <div id="wiki-banner-search" class="wiki-banner-search">
        <div class="search">
          <div class="input-wrap">
            <input type="search" aria-label="Search Deepbound Wiki" placeholder="Search Deepbound Wiki..." autocomplete="off" />
            <button type="button" class="clear-button" aria-label="Clear search">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="results-panel"></div>
        </div>
      </div>
    </div>

    <div class="wiki-navbar" role="navigation" aria-label="Wiki navigation">
      <div class="wiki-navbar-left">
        <button type="button" id="wiki-drawer-btn" class="wiki-drawer-btn" aria-label="Toggle wiki index">&#9776; Index</button>
        <div class="wiki-nav-tabs">
          ${tabsHtml}
        </div>
      </div>
      <div class="wiki-nav-quick">
        ${quickLinksHtml}
      </div>
    </div>
  </header>

  <div id="wiki-drawer-backdrop" class="wiki-drawer-backdrop"></div>
  <aside class="sidebar" aria-label="Wiki index">
    <div class="sidebar-nav">
      ${sidebarHtml}
    </div>
  </aside>

  <main>
    <section class="content">
      <article class="markdown-section">
        ${articleHtml}
      </article>
    </section>
  </main>

  <script src="${wikiRoot}wiki.js" defer></script>
</body>
</html>
`;

  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, fullHtml);

  const meta = indexMetaByRoute.get(route);
  const category = meta ? meta.category : (folderMeta ? folderMeta.sectionLabel : 'Guide');
  const icon = meta ? meta.icon : '';
  const fullOnly = meta ? !!meta.fullOnly : /🔒/.test(pageTitle);

  pages.push({
    route,
    outFile,
    articleHtml,
    fullHtml,
    searchEntry: {
      name: meta ? meta.name : pageTitle.replace(/\s*🔒\s*$/, ''),
      route,
      category,
      icon,
      fullOnly,
      headings: headings.map((h) => h.text),
      excerpt: extractSearchExcerpt(rawMd),
    },
  });
}

// Write search-index.json
const searchEntries = pages.map((p) => p.searchEntry).sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(join(wikiDir, '_media/search-index.json'), JSON.stringify(searchEntries));

// Update sitemap.xml
const rootUrls = [
  'https://kankangames.com/',
  'https://kankangames.com/deepbound.html',
  'https://kankangames.com/press.html',
  'https://kankangames.com/minigames.html',
  'https://kankangames.com/countrydle.html',
  'https://kankangames.com/wiki/',
  'https://kankangames.com/privacy-policy.html',
  'https://kankangames.com/deepbound-privacy.html',
  'https://kankangames.com/shadow-of-roles-privacy.html',
];
const wikiUrls = pages
  .filter((p) => p.route !== '/')
  .map((p) => `https://kankangames.com/wiki${p.route}/`)
  .sort();

const sitemapXml =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  [...rootUrls, ...wikiUrls].map((u) => `  <url>\n    <loc>${u}</loc>\n  </url>`).join('\n') +
  `\n</urlset>\n`;
writeFileSync(join(root, 'sitemap.xml'), sitemapXml);

// Built-in link, anchor, and image validator
const errors = [];
let linkCount = 0;

for (const page of pages) {
  const pageDir = dirname(page.outFile);

  // Check img src files exist on disk
  for (const m of page.fullHtml.matchAll(/\bsrc="([^"]+)"/g)) {
    const src = m[1];
    if (/^(https?:|data:)/i.test(src)) continue;
    const diskPath = join(pageDir, src);
    if (!existsSync(diskPath)) {
      errors.push(`${page.route}: missing asset src="${src}"`);
    }
  }

  // Check internal href links & #anchor targets
  for (const m of page.fullHtml.matchAll(/\bhref="([^"]+)"/g)) {
    const href = m[1];
    if (/^(https?:|mailto:|tel:)/i.test(href)) continue;
    linkCount++;

    if (href.startsWith('#')) {
      const anchor = href.slice(1);
      if (anchor === 'top') continue;
      const ids = pageHeadingIds.get(page.route);
      if (!ids || !ids.has(anchor)) {
        errors.push(`${page.route}: missing same-page anchor #${anchor}`);
      }
      continue;
    }

    const [pathPart, anchorPart] = href.split('#');
    const resolvedDisk = join(pageDir, pathPart);
    const targetFile = pathPart.endsWith('/') ? join(resolvedDisk, 'index.html') : resolvedDisk;
    if (!existsSync(targetFile)) {
      errors.push(`${page.route}: broken link href="${href}"`);
      continue;
    }

    // If it points to a wiki page with an anchor, verify the target anchor exists
    const relWiki = relative(wikiDir, targetFile).replace(/\\/g, '/');
    if (!relWiki.startsWith('..') && relWiki.endsWith('index.html') && anchorPart) {
      const targetRoute = relWiki === 'index.html' ? '/' : '/' + relWiki.replace(/\/index\.html$/, '');
      const targetIds = pageHeadingIds.get(targetRoute);
      if (anchorPart !== 'top' && (!targetIds || !targetIds.has(anchorPart))) {
        errors.push(`${page.route}: broken anchor href="${href}" (target ${targetRoute} has no #${anchorPart})`);
      }
    }
  }
}

if (errors.length) {
  console.error(`Wiki validation FAILED with ${errors.length} error(s):\n` + errors.slice(0, 30).join('\n'));
  process.exit(1);
}

console.log(`Built ${pages.length} static wiki pages, ${searchEntries.length} search entries, ${rootUrls.length + wikiUrls.length} sitemap URLs, validated ${linkCount} internal links (0 errors).`);
