import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const manifest = JSON.parse(readFileSync(path.join(ROOT, 'docs/assets/img/manifest.json'), 'utf8'));

export const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const nbsp = ' ';
export const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, nbsp);
export const uah = (n) => `${fmt(n)}${nbsp}грн`;
export const initials = (name) => name.trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();

// Current page context (set per page by the builder)
export const ctx = { root: '', path: '' };
export const url = (p = '') => {
  if (/^(https?:|mailto:|tel:|#)/.test(p)) return p;
  if (!p) return ctx.root || './';
  return `${ctx.root}${p.replace(/^\//, '')}${p.includes('.') || p.includes('#') || p.endsWith('/') ? '' : '/'}`;
};
export const asset = (p) => `${ctx.root}assets/${p}`;

/** Responsive <img>. key = path inside assets/img without size suffix. */
export function img(key, { alt = '', sizes = '100vw', cls = '', eager = false, max, attrs = '' } = {}) {
  const m = manifest[key];
  if (!m) throw new Error(`Image not in manifest: ${key}`);
  let list = m.sizes;
  if (max) list = list.filter((w) => w <= max).length ? list.filter((w) => w <= max) : [list[0]];
  const largest = list[list.length - 1];
  const h = Math.round((m.h * largest) / m.w);
  const srcset = list.map((w) => `${asset(`img/${key}-${w}.webp`)} ${w}w`).join(', ');
  return `<img src="${asset(`img/${key}-${largest}.webp`)}"${list.length > 1 ? ` srcset="${srcset}" sizes="${sizes}"` : ''} width="${largest}" height="${h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"${attrs ? ' ' + attrs : ''}>`;
}
export const imgSrc = (key, w) => {
  const m = manifest[key];
  if (!m) throw new Error(`Image not in manifest: ${key}`);
  const size = w ? m.sizes.filter((s) => s <= w).pop() || m.sizes[0] : m.sizes[m.sizes.length - 1];
  return asset(`img/${key}-${size}.webp`);
};

// ---------------------------------------------------------------------------
// Icons (inline SVG, stroke-based, 24px grid)
// ---------------------------------------------------------------------------
const P = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  'check-circle': '<circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-5M12 8h.01"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
  camera: '<path d="M14.5 4h-5L7.5 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.5z"/><circle cx="12" cy="13" r="3.5"/>',
  steering: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2.5"/><path d="M12 14.5V22M9.6 11.3 2.3 9.5M14.4 11.3l7.3-1.8"/>',
  quote: '<path d="M10 7H6a2 2 0 0 0-2 2v4h6V7ZM20 7h-4a2 2 0 0 0-2 2v4h6V7ZM10 13c0 3-2 5-5 5M20 13c0 3-2 5-5 5"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  car: '<path d="M5 17h14M3 13l2-6a2 2 0 0 1 1.9-1.4h10.2A2 2 0 0 1 19 7l2 6v4a1 1 0 0 1-1 1h-1M3 13v4a1 1 0 0 0 1 1h1M3 13h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  moto: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 10h5l2.5 6.5M14 10l-1.5-4H10M15 7h3l.5 2.5"/>',
  play: '<path d="m7 4 13 8-13 8z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  images: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
  route: '<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  snow: '<path d="M12 2v20M4.9 4.9l14.2 14.2M2 12h20M4.9 19.1 19.1 4.9"/>',
};
const FILLED = {
  instagram: '<path d="M12 2.2c3.2 0 3.6 0 4.8.1 3.3.1 4.8 1.7 4.9 4.9.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 3.2-1.7 4.8-4.9 4.9-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-3.3-.1-4.8-1.7-4.9-4.9C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8C2.4 3.9 3.9 2.4 7.2 2.3 8.4 2.2 8.8 2.2 12 2.2ZM12 0C8.7 0 8.3 0 7.1.1 2.7.3.3 2.7.1 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.2 4.4 2.6 6.8 7 7C8.3 24 8.7 24 12 24s3.7 0 4.9-.1c4.4-.2 6.8-2.6 7-7 .1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.2-4.4-2.6-6.8-7-7C15.7 0 15.3 0 12 0Zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.8a1.4 1.4 0 1 0 0 2.9 1.4 1.4 0 0 0 0-2.9Z"/>',
  facebook: '<path d="M9.1 23.7V15.7H6.6V12h2.5V9.6c0-4.1 1.9-6 5.9-6 .8 0 2.1.2 2.6.3v3.3h-1.4c-2 0-2.7.7-2.7 2.7V12h4l-.7 3.7h-3.3v8C19.5 22.9 24 18 24 12 24 5.4 18.6 0 12 0S0 5.4 0 12c0 5.6 3.9 10.3 9.1 11.7Z"/>',
  tiktok: '<path d="M17.1 0h-4v16.3c0 1.9-1.6 3.5-3.5 3.5s-3.5-1.6-3.5-3.5 1.5-3.4 3.3-3.5V8.7C5.4 8.8 2.1 12.1 2.1 16.3 2.1 20.4 5.5 24 9.6 24s7.5-3.4 7.5-7.6V8.1c1.5 1.1 3.3 1.7 5.2 1.8V5.8c-2.9-.1-5.2-2.5-5.2-5.8Z"/>',
  youtube: '<path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/>',
  telegram: '<path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24Zm5.6 8.2-1.9 9c-.1.6-.5.8-1.1.5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3 5.5-5c.2-.2 0-.3-.4-.1l-6.8 4.3-2.9-.9c-.6-.2-.7-.6.1-.9l11.4-4.4c.5-.2 1 .1.9 1Z"/>',
  star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
};
export function icon(name, cls = 'ico') {
  if (FILLED[name]) return `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${FILLED[name]}</svg>`;
  if (name === 'cone')
    return `<svg class="${cls} cone-bullet" viewBox="0 0 20 24" aria-hidden="true" focusable="false"><path d="M8 2h4l6 18H2z" fill="#ff6000"/><path d="M6.4 9h7.2l1 3H5.4zM4.7 14.5h10.6l1 3H3.7z" fill="#fff"/><rect x="0" y="20" width="20" height="3" rx="1" fill="#1d2024"/></svg>`;
  const p = P[name];
  if (!p) throw new Error('icon ' + name);
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
}
export const arrow = () => icon('arrow', 'ico ico--arrow');
