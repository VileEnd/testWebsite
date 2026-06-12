/* Feinkost Höhn – main.js
   1) i18n (DE/EN)  2) News aus content/news/  3) Kleinkram (Nav, Jahr) */

const LANG_KEY = 'fh-lang';
let lang = localStorage.getItem(LANG_KEY) || 'de';
let dict = {};
let newsItems = [];

/* ---------- i18n ---------- */
async function loadLang(l) {
  try {
    const res = await fetch(`i18n/${l}.json`);
    dict = await res.json();
    lang = l;
    localStorage.setItem(LANG_KEY, l);
    document.documentElement.lang = l;
    applyDict();
    document.getElementById('langToggle').textContent = l === 'de' ? 'EN' : 'DE';
    renderNews(); // Karten neu rendern (Titel ggf. übersetzt)
  } catch (e) {
    console.warn('Sprachdatei konnte nicht geladen werden:', e);
  }
}

function applyDict() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    const val = key.split('.').reduce((o, k) => (o || {})[k], dict);
    if (typeof val === 'string') el.innerHTML = val;
  });
}

function t(key, fallback) {
  const val = key.split('.').reduce((o, k) => (o || {})[k], dict);
  return typeof val === 'string' ? val : fallback;
}

/* ---------- News ---------- */
const dateFmt = () => new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB',
  { day: 'numeric', month: 'long', year: 'numeric' });

async function loadNews() {
  const grid = document.getElementById('newsGrid');
  try {
    const res = await fetch('content/news/index.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(res.status);
    newsItems = await res.json();
    renderNews();
  } catch (e) {
    grid.innerHTML = `<p class="news-empty">${t('news.error',
      'Die Neuigkeiten konnten gerade nicht geladen werden – schauen Sie einfach im Laden vorbei!')}</p>`;
  }
}

function pickTitle(item) {
  return (lang === 'en' && item.title_en) ? item.title_en : item.title;
}
function pickExcerpt(item) {
  return (lang === 'en' && item.excerpt_en) ? item.excerpt_en : item.excerpt;
}

function renderNews() {
  const grid = document.getElementById('newsGrid');
  if (!grid || !Array.isArray(newsItems)) return;
  if (newsItems.length === 0) {
    grid.innerHTML = `<p class="news-empty">${t('news.empty', 'Gerade keine Neuigkeiten – im Laden gibt es trotzdem jeden Tag etwas Frisches.')}</p>`;
    return;
  }
  grid.innerHTML = '';
  newsItems.slice(0, 9).forEach(item => {
    const card = document.createElement('button');
    card.className = 'news-card';
    card.type = 'button';
    card.innerHTML = `
      <span class="tape" aria-hidden="true"></span>
      <p class="news-meta">${item.tag ? escapeHtml(item.tag) + ' · ' : ''}${dateFmt().format(new Date(item.date))}</p>
      <h3>${escapeHtml(pickTitle(item))}</h3>
      <p class="news-excerpt">${escapeHtml(pickExcerpt(item) || '')}</p>
      <span class="news-more">${t('news.more', 'Weiterlesen')}</span>`;
    card.addEventListener('click', () => openNews(item));
    grid.appendChild(card);
  });
}

async function openNews(item) {
  const modal = document.getElementById('newsModal');
  const body = document.getElementById('modalBody');
  document.getElementById('modalTitle').textContent = pickTitle(item);
  document.getElementById('modalMeta').textContent =
    `${item.tag ? item.tag + ' · ' : ''}${dateFmt().format(new Date(item.date))}`;
  body.innerHTML = '<p>…</p>';
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  try {
    const res = await fetch(`content/news/${item.file}`, { cache: 'no-cache' });
    const raw = await res.text();
    const { bodyDe, bodyEn } = splitPost(raw);
    const md = (lang === 'en' && bodyEn) ? bodyEn : bodyDe;
    body.innerHTML = marked.parse(md);
  } catch (e) {
    body.innerHTML = `<p>${t('news.error', 'Beitrag konnte nicht geladen werden.')}</p>`;
  }
}

/* Front-Matter abtrennen, optionalen EN-Teil splitten */
function splitPost(raw) {
  let text = raw;
  if (text.startsWith('---')) {
    const end = text.indexOf('\n---', 3);
    if (end !== -1) text = text.slice(end + 4);
  }
  const parts = text.split(/<!--\s*en\s*-->/i);
  return { bodyDe: parts[0].trim(), bodyEn: (parts[1] || '').trim() || null };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- Modal schließen ---------- */
document.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) {
    document.getElementById('newsModal').hidden = true;
    document.body.style.overflow = '';
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.getElementById('newsModal').hidden = true;
    document.body.style.overflow = '';
  }
});

/* ---------- Nav & Init ---------- */
document.getElementById('langToggle').addEventListener('click', () =>
  loadLang(lang === 'de' ? 'en' : 'de'));

const burger = document.getElementById('navBurger');
const nav = document.getElementById('mainNav');
burger.addEventListener('click', () => nav.classList.toggle('open'));
nav.addEventListener('click', e => { if (e.target.tagName === 'A') nav.classList.remove('open'); });

document.getElementById('year').textContent = new Date().getFullYear();

loadLang(lang).then(loadNews);
