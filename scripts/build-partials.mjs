#!/usr/bin/env node
/*
  scripts/build-partials.mjs
  --------------------------
  Bakes partials/navbar.html and partials/footer.html directly into every
  top-level page, so the header/footer are in the HTML from the first byte
  (no layout jump, visible to crawlers, works without JS).

  It also resolves every  data-link="path.in.links.json"  href at build time,
  so buttons like "Play Demo" point at Steam even before js/common.js runs.

  Usage (after editing a partial or data/links.json):
      node scripts/build-partials.mjs

  The script is idempotent. Injected blocks are wrapped in markers:
      <!-- @partial navbar -->  ...  <!-- @end navbar -->
  Do not hand-edit inside the markers; edit partials/*.html and re-run.
*/
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const links = JSON.parse(readFileSync(join(root, 'data/links.json'), 'utf8'));
const PARTIALS = ['navbar', 'footer'];

function resolvePath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

function escapeAttr(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

// Rewrite href="..." on any opening tag that carries data-link="...".
function resolveDataLinks(html) {
  return html.replace(/<a\b[^>]*\bdata-link="([^"]+)"[^>]*>/g, (tag, path) => {
    const value = resolvePath(links, path);
    if (typeof value !== 'string' || !value) return tag;
    return /\bhref="[^"]*"/.test(tag)
      ? tag.replace(/\bhref="[^"]*"/, `href="${escapeAttr(value)}"`)
      : tag.replace(/^<a\b/, `<a href="${escapeAttr(value)}"`);
  });
}

const partialHtml = Object.fromEntries(
  PARTIALS.map((name) => [name, readFileSync(join(root, 'partials', `${name}.html`), 'utf8').replace(/\r\n/g, '\n').trim()])
);

const pages = readdirSync(root).filter((f) => f.endsWith('.html'));
let changed = 0;

for (const file of pages) {
  const path = join(root, file);
  const original = readFileSync(path, 'utf8');
  const eol = original.includes('\r\n') ? '\r\n' : '\n';
  let html = original.replace(/\r\n/g, '\n');

  for (const name of PARTIALS) {
    const block = `<!-- @partial ${name} -->\n${partialHtml[name]}\n<!-- @end ${name} -->`;
    const marked = new RegExp(`<!-- @partial ${name} -->[\\s\\S]*?<!-- @end ${name} -->`);
    const placeholder = new RegExp(`<div id="${name}-placeholder"></div>`);
    if (marked.test(html)) html = html.replace(marked, () => block);
    else if (placeholder.test(html)) html = html.replace(placeholder, () => block);
  }

  html = resolveDataLinks(html).replace(/\n/g, eol);
  if (html !== original) {
    writeFileSync(path, html);
    changed++;
    console.log(`updated ${file}`);
  }
}

console.log(changed ? `Done: ${changed} page(s) updated.` : 'Done: everything already up to date.');
