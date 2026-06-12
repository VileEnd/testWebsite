#!/usr/bin/env node
/**
 * build-news.js – erzeugt content/news/index.json aus allen Markdown-Dateien.
 * Läuft automatisch per GitHub Action bei jedem Push, kann aber auch lokal
 * gestartet werden:  node scripts/build-news.js
 * Keine Abhängigkeiten – nur Node (>=18).
 */
const fs = require('fs');
const path = require('path');

const NEWS_DIR = path.join(__dirname, '..', 'content', 'news');
const OUT_FILE = path.join(NEWS_DIR, 'index.json');

function parseFrontMatter(raw) {
  const meta = {};
  let body = raw;
  if (raw.startsWith('---')) {
    const end = raw.indexOf('\n---', 3);
    if (end !== -1) {
      const fm = raw.slice(3, end).trim();
      body = raw.slice(end + 4);
      for (const line of fm.split('\n')) {
        const idx = line.indexOf(':');
        if (idx === -1) continue;
        const key = line.slice(0, idx).trim();
        let val = line.slice(idx + 1).trim();
        val = val.replace(/^["']|["']$/g, '');
        meta[key] = val;
      }
    }
  }
  return { meta, body };
}

function makeExcerpt(mdBody, max = 160) {
  const text = mdBody
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')   // Bilder raus
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // Links → Text
    .replace(/^\s*[-*]\s+/gm, '')            // Listenpunkte raus
    .replace(/[#>*_`~]/g, '')                // Markdown-Zeichen raus
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? text.slice(0, max).replace(/\s\S*$/, '') + ' …' : text;
}

const files = fs.readdirSync(NEWS_DIR).filter(f => f.endsWith('.md'));
const items = [];

for (const file of files) {
  const raw = fs.readFileSync(path.join(NEWS_DIR, file), 'utf8');
  const { meta, body } = parseFrontMatter(raw);
  if (!meta.title || !meta.date) {
    console.warn(`⚠ Überspringe ${file}: title oder date fehlt im Front Matter.`);
    continue;
  }
  const [bodyDe, bodyEn] = body.split(/<!--\s*en\s*-->/i);
  items.push({
    file,
    title: meta.title,
    title_en: meta.title_en || null,
    date: meta.date,
    tag: meta.tag || null,
    excerpt: makeExcerpt(bodyDe || ''),
    excerpt_en: bodyEn ? makeExcerpt(bodyEn) : null
  });
}

items.sort((a, b) => new Date(b.date) - new Date(a.date));
fs.writeFileSync(OUT_FILE, JSON.stringify(items, null, 2) + '\n');
console.log(`✔ ${items.length} Beiträge → ${path.relative(process.cwd(), OUT_FILE)}`);
