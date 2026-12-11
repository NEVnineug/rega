import { site, courses, services } from './data.mjs';
import { ctx, url, asset, img, icon, arrow, esc, uah, fmt, nbsp, initials } from './lib.mjs';

export const courseBySlug = Object.fromEntries(courses.map((c) => [c.slug, c]));

// Pseudo-courses for business services (used in picker & selects)
export const extraCards = {
  corporate: { slug: 'corporate', title: 'Корпоративне навчання', kicker: 'Для компаній', short: 'Програма «Defensive driving»: зниження аварійності, витрат на автопарк і пального. Можливий формат тимбілдингу.', banner: 'banners/corporate', dur: 'Програма під компанію', priceText: 'індивідуально' },
  drivers_test: { slug: 'drivers_test', title: 'Тестування кандидатів у водії', kicker: 'Для HR', short: 'Компетентний висновок про теоретичну й практичну підготовку кандидата та його навички безпечного водіння.', banner: 'content/drivers-test1', dur: 'Детальний висновок за запитом', priceText: 'за запитом' },
  free_lesson: { slug: 'free_lesson', title: 'Безкоштовний пробний урок', kicker: 'Почніть звідси', short: 'Визначимо ваш рівень, сильні й слабкі сторони та запропонуємо індивідуальну програму.', banner: 'banners/free-lesson', dur: 'На майданчику школи', priceText: '0 грн' },
};

export const groups = {
  licence: 'Отримати права',
  confidence: 'Впевненість за кермом',
  pro: 'Майстерність',
  moto: 'Мотошкола',
};

export function minPrice(c) {
  const nums = (c.price?.rows || []).map((r) => r.price).filter((n) => typeof n === 'number');
  return nums.length ? Math.min(...nums) : null;
}
export function duration(c) {
  const f = (c.facts || []).find(([k]) => /Тривалість|Заняття|Формат|Структура|Розклад/.test(k));
  return f ? f[1] : '';
}

/* ---------------- primitives ---------------- */
export const btn = (label, { href, book, bookTitle, cls = '', icon: ic = 'arrow', attrs = '' } = {}) => {
  const inner = `<span>${label}</span>${ic ? (ic === 'arrow' ? arrow() : icon(ic)) : ''}`;
  if (book !== undefined) return `<button type="button" class="btn ${cls}" data-book="${esc(book)}"${bookTitle ? ` data-book-title="${esc(bookTitle)}"` : ''} ${attrs}>${inner}</button>`;
  return `<a class="btn ${cls}" href="${esc(href)}" ${attrs}>${inner}</a>`;
};
export const linkArrow = (label, href, attrs = '') => `<a class="link-arrow" href="${esc(href)}" ${attrs}>${label}${arrow()}</a>`;
export const tagbar = (t, ghost = false) => `<span class="tagbar${ghost ? ' tagbar--ghost' : ''}">${t}</span>`;

export function sectionHead({ kicker, title, lead, split = false, h = 'h2', cls = '' }) {
  const head = `${kicker ? `<span class="tagbar tagbar--ghost">${kicker}</span>` : ''}<${h} class="h2">${title}</${h}>`;
  if (split) return `<div class="section-head section-head--split ${cls}"><div class="stack-s">${head}</div>${lead ? `<p class="lead">${lead}</p>` : ''}</div>`;
  return `<div class="section-head ${cls}">${head}${lead ? `<p class="lead">${lead}</p>` : ''}</div>`;
}

export function crumbs(items) {
  return `<nav aria-label="Навігаційний ланцюжок"><ol class="crumbs">${items
    .map((it, i) => (i === items.length - 1 ? `<li><span aria-current="page">${esc(it[0])}</span></li>` : `<li><a href="${url(it[1])}">${esc(it[0])}</a></li>`))
    .join('')}</ol></nav>`;
}

/* ---------------- course card ---------------- */
export function courseCard(slug, { sizes = '(min-width: 1100px) 33vw, (min-width: 700px) 50vw, 100vw' } = {}) {
  const c = courseBySlug[slug] || extraCards[slug];
  if (!c) throw new Error('card ' + slug);
  const p = c.price ? minPrice(c) : null;
  const dur = c.dur || duration(c);
  const pr = p !== null ? c.price.rows.find((r) => r.price === p) : null;
  const priceHtml = p !== null
    ? `<small>${(c.price.rows.length > 1 || c.price.extra) ? 'від' : 'вартість'}</small>${pr.old ? `<span data-until="${untilFor(c)}"><s>${fmt(pr.old)}</s><strong class="is-sale">${uah(p)}</strong></span>` : `<strong>${uah(p)}</strong>`}`
    : `<small>вартість</small><strong>${c.priceText || c.price?.rows?.[0]?.priceText || 'уточнюйте'}</strong>`;
  return `<article class="course-card">
  <div class="course-card__media">${img(c.banner, { alt: '', sizes, max: 640 })}<span class="course-card__kicker">${esc(c.kicker)}</span></div>
  <span class="course-card__arrow">${icon('arrow-up-right')}</span>
  <div class="course-card__body">
    <h3 class="course-card__title"><a href="${url(c.slug)}">${esc(c.title.replace(/ — .*$/, ''))}</a></h3>
    <p class="course-card__text">${esc(c.short)}</p>
    <div class="course-card__meta"><span class="course-card__dur">${esc(dur)}</span><span class="course-card__price">${priceHtml}</span></div>
  </div>
</article>`;
}

/* ---------------- lead form ---------------- */
export function courseOptions(selected = 'free_lesson') {
  const o = (v, t) => `<option value="${v}"${v === selected ? ' selected' : ''}>${esc(t)}</option>`;
  const auto = courses.filter((c) => c.group === 'auto');
  const moto = courses.filter((c) => c.group === 'moto');
  return [
    o('free_lesson', 'Безкоштовний пробний урок'),
    o('consult', 'Потрібна консультація — допоможіть обрати'),
    `<optgroup label="Автошкола">${auto.map((c) => o(c.slug, c.nav)).join('')}</optgroup>`,
    `<optgroup label="Мотошкола">${moto.map((c) => o(c.slug, c.nav)).join('')}</optgroup>`,
    `<optgroup label="Інше">${o('corporate', 'Корпоративне навчання')}${o('drivers_test', 'Тестування кандидатів у водії')}${o('gift', 'Подарунковий сертифікат')}${o('hot', 'Гарячі заняття (зі знижкою)')}</optgroup>`,
  ].join('');
}

let formSeq = 0;
export function leadForm({ id, title = 'Запис на навчання', sub = 'Залиште контакти — адміністратор передзвонить, відповість на питання та підбере зручний час.', course = 'free_lesson', message = false, messageLabel = 'Коментар (необов’язково)', submit = 'Записатися', cls = '' } = {}) {
  const n = id || `f${++formSeq}`;
  return `<div class="form-card ${cls}">
  <h3 class="form-card__title" data-default="${esc(title)}">${title}</h3>
  <p class="form-card__sub">${sub}</p>
  <form class="form" data-lead novalidate>
    <div class="field"><label for="${n}-name">Ваше ім’я</label><input id="${n}-name" name="name" type="text" autocomplete="name" required placeholder="Як до вас звертатися?"><span class="field__error">Вкажіть, будь ласка, ім’я</span></div>
    <div class="field"><label for="${n}-phone">Телефон</label><input id="${n}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+380 __ ___ __ __"><span class="field__error">Перевірте номер: +380 і 9 цифр</span></div>
    <div class="field"><label for="${n}-course">Що вас цікавить</label><select id="${n}-course" name="course">${courseOptions(course)}</select></div>
    ${message ? `<div class="field"><label for="${n}-msg">${messageLabel}</label><textarea id="${n}-msg" name="message" rows="3"></textarea></div>` : ''}
    <input type="text" name="website" tabindex="-1" autocomplete="off" class="sr-only" aria-hidden="true">
    <button type="submit" class="btn btn--lg btn--block"><span>${submit}</span>${arrow()}</button>
    <p class="form__note">Натискаючи кнопку, ви погоджуєтеся на обробку персональних даних для зв’язку з вами.</p>
    <div class="form__alt">${icon('phone')}<span>Або телефонуйте: <a href="${site.phones[0].href}">${site.phones[0].label}</a></span></div>
  </form>
  <div class="form__success" role="status" aria-live="polite">
    ${icon('check-circle')}
    <h3>Заявку надіслано!</h3>
    <p data-fallback="Ми відкрили ваш поштовий застосунок із готовою заявкою — залишилось її надіслати. Швидше — зателефонувати: &lt;a href=&quot;${site.phones[0].href}&quot;&gt;${site.phones[0].label}&lt;/a&gt;.">Адміністратор зв’яжеться з вами найближчим часом. Графік адміністрації: пн–пт 9:30–18:30, сб 9:30–14:00.</p>
  </div>
</div>`;
}

/* ---------------- CTA band ---------------- */
export function ctaBand({ title = 'Запишіться на <span class="accent">безкоштовний</span> пробний урок', lead = 'Фахівці за допомогою кількох нескладних вправ визначать ваш рівень керування, сильні та слабкі сторони — і запропонують індивідуальну програму.', points = ['Визначимо ваш рівень водіння', 'Покажемо сильні та слабкі сторони', 'Запропонуємо програму під вас'], course = 'free_lesson', formTitle = 'Запис на пробний урок', bg = 'photos/cones-arena', submit = 'Записатися' } = {}) {
  return `<section class="cta-band" id="zapys" aria-labelledby="cta-title">
  <div class="cta-band__bg">${img(bg, { alt: '', sizes: '100vw', max: 1100 })}</div>
  <div class="container cta-band__grid">
    <div class="reveal">
      <span class="tagbar">Без зобов’язань</span>
      <h2 class="h2" id="cta-title" style="margin:20px 0 18px">${title}</h2>
      <p class="lead">${lead}</p>
      <ul class="cta-list">${points.map((p) => `<li>${icon('check')}<span>${p}</span></li>`).join('')}</ul>
      <div class="cta-band__contacts">
        ${site.phones.map((p) => `<a href="${p.href}"><span>${p.main ? 'Основний номер' : 'Додатковий'}</span><strong>${p.label}</strong></a>`).join('')}
        <a href="mailto:${site.email}"><span>E-mail</span><strong style="font-size:1.1rem">${site.email}</strong></a>
      </div>
    </div>
    <div class="reveal" data-delay="1">${leadForm({ title: formTitle, course, submit })}</div>
  </div>
</section>`;
}

/* ---------------- price box ---------------- */
export function priceRow(r, until) {
  const hint = r.hint ? `<span class="price-row__hint">${esc(r.hint)}</span>` : '';
  let price;
  if (r.priceText) price = `<span class="price price--text"><strong>${esc(r.priceText)}</strong></span>`;
  else if (r.old) price = `<span class="price"${until ? ` data-until="${until}"` : ''}><s>${uah(r.old)}</s><strong class="is-sale">${uah(r.price)}</strong></span>`;
  else price = `<span class="price"><strong>${uah(r.price)}</strong></span>`;
  return `<li class="price-row"><span class="price-row__label">${esc(r.label)}${hint}</span>${price}</li>`;
}
export function untilFor(c) {
  return c.price?.promo?.until || '2026-12-31';
}
export function priceBox(c) {
  const until = untilFor(c);
  const promo = c.price.promo;
  const rows = [...c.price.rows, ...(c.price.extra || [])];
  return `<div class="pricebox" id="price">
  <div class="pricebox__head"><small>Вартість навчання</small><strong>${esc(c.nav)}</strong></div>
  <div class="pricebox__body">
    <ul class="price-rows">${rows.map((r) => priceRow(r, until)).join('')}</ul>
    ${promo ? `<div class="promo-note" data-promo data-until="${promo.until}">${icon('percent')}<span>${esc(promo.text)}</span></div>` : ''}
    ${c.price.notes?.length ? `<ul class="price-notes">${c.price.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : '<div style="height:20px"></div>'}
    ${btn('Записатися на курс', { book: c.slug, bookTitle: `Запис: ${c.nav}`, cls: 'btn--block btn--lg' })}
    ${btn('Безкоштовний пробний урок', { book: 'free_lesson', cls: 'btn--outline btn--block', icon: null })}
  </div>
  <div class="pricebox__foot">${icon('phone')}<span>Питання? <a href="${site.phones[0].href}">${site.phones[0].label}</a></span></div>
</div>`;
}

/* ---------------- review card ---------------- */
export function reviewCard(r, { full = false } = {}) {
  return `<article class="review${full ? ' is-expanded' : ''}">
  <p class="review__quote">«${esc(r.quote)}»</p>
  <p class="review__text">${esc(r.text)}</p>
  ${full ? '' : '<button type="button" class="review__more" aria-expanded="false">Читати повністю</button>'}
  <footer><span class="avatar" aria-hidden="true">${esc(initials(r.name))}</span><div><strong>${esc(r.name)}</strong><span>${esc(r.course)} · ${esc(r.date)}</span></div></footer>
</article>`;
}

/* ===================================================================
   Layout
   =================================================================== */
const navAuto = [
  ['licence', ['start-level', 'teenage_course']],
  ['confidence', ['initial_course', 'main_course', 'training-parking-and-maneures', 'carpathian-ring']],
  ['pro', ['professional_courses', 'winter_course', 'individual_trainings']],
];
const navMoto = ['start_motokurse', 'motorcycles_learning', 'professional-motorcycle-course', 'motosektsiya'];
const dropLink = (slug, sub) => {
  const c = courseBySlug[slug];
  return `<a class="drop__link" href="${url(slug)}"><strong>${esc(c ? c.nav : sub[0])}</strong><span>${esc(c ? c.kicker : sub[1])}</span></a>`;
};
const simpleDrop = (items) => items.map(([t, href, s, accent]) => `<a class="drop__link${accent ? ' drop__link--accent' : ''}" href="${href.startsWith('http') ? href : url(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><strong>${t}</strong>${s ? `<span>${s}</span>` : ''}</a>`).join('');

const menuPrices = [
  ['Ціни на всі курси', 'prices', 'Зведена таблиця вартості'],
  ['Знижки та акції', 'sales', '−10%, «50 на 50», гарячі заняття'],
  ['Подарункові сертифікати', site.giftUrl, 'Подаруйте водійську майстерність'],
  ['Безкоштовний пробний урок', 'free_lesson', 'Визначимо ваш рівень', true],
];
const menuBiz = [
  ['Корпоративне навчання', 'corporate', 'Програма «Defensive driving»'],
  ['Тестування кандидатів у водії', 'drivers_test', 'Висновок перед прийомом на роботу'],
];
const menuAbout = [
  ['Про школу', 'about', 'Історія, методика, результати'],
  ['Автопарк', 'cars', '19 авто та 11 мотоциклів'],
  ['Відгуки', 'reviews', 'Що кажуть випускники'],
  ['Фото та відео', 'photo_and_video', 'Тренування та випускники'],
  ['Новини', 'news', 'Події школи'],
];

function isActive(keys) {
  return keys.some((k) => ctx.path === k || ctx.path.startsWith(k + '/'));
}

function header() {
  const autoSlugs = navAuto.flatMap(([, s]) => s);
  const navItem = (label, drop, keys, mega = false) => `<li class="nav__item${isActive(keys) ? ' is-active' : ''}" data-drop>
    <button class="nav__link" type="button" aria-expanded="false" aria-haspopup="true">${label}${icon('chevron')}</button>
    <div class="nav__drop${mega ? ' nav__drop--mega' : ''}">${drop}</div></li>`;
  const mega = navAuto.map(([g, slugs]) => `<div><div class="drop__group-title">${groups[g]}</div>${slugs.map((s) => dropLink(s)).join('')}</div>`).join('')
    + `<div class="drop__foot"><span>Не знаєте, що обрати? Почніть з <a href="${url('free_lesson')}" class="text-orange"><strong>безкоштовного пробного уроку</strong></a></span>${linkArrow('Всі курси', url('courses'))}</div>`;
  return `<div class="topbar"><div class="container">
  <div class="topbar__left">
    <span class="topbar__item">${icon('pin')}Майданчики: вул. Стрийська, 199 (Арена Львів) · вул. Єрошенка, 28</span>
    <span class="topbar__item">${icon('clock')}Пн–Пт 9:30–18:30 · Сб 9:30–14:00</span>
  </div>
  <div class="topbar__right">
    <a class="topbar__item" href="${site.giftUrl}" target="_blank" rel="noopener">${icon('gift')}Подарунковий сертифікат</a>
    <div class="topbar__socials">${site.socials.slice(0, 4).map((s) => `<a href="${s.href}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id)}</a>`).join('')}</div>
  </div>
</div></div>
<header class="header">
  <div class="container header__inner">
    <a class="logo" href="${url('')}" aria-label="REGA — школа водійської майстерності, на головну">
      <picture><source srcset="${asset('img/brand/logo-48.webp')} 1x, ${asset('img/brand/logo-96.webp')} 2x" type="image/webp"><img src="${asset('img/brand/logo-96.png')}" width="104" height="48" alt="REGA — школа водійської майстерності"></picture>
    </a>
    <nav class="nav" aria-label="Головне меню">
      <ul class="nav__list">
        ${navItem('Автокурси', mega, [...autoSlugs, 'courses'], true)}
        ${navItem('Мотокурси', navMoto.map((s) => dropLink(s)).join(''), navMoto)}
        ${navItem('Ціни', simpleDrop(menuPrices), ['prices', 'sales', 'free_lesson'])}
        ${navItem('Компаніям', simpleDrop(menuBiz), ['corporate', 'drivers_test'])}
        ${navItem('Про школу', simpleDrop(menuAbout), ['about', 'cars', 'reviews', 'photo_and_video', 'news'])}
        <li class="nav__item${isActive(['contacts']) ? ' is-active' : ''}"><a class="nav__link" href="${url('contacts')}"${ctx.path === 'contacts' ? ' aria-current="page"' : ''}>Контакти</a></li>
      </ul>
    </nav>
    <div class="header__actions">
      <a class="header__phone" href="${site.phones[0].href}"><strong>${site.phones[0].label}</strong><span>пн–сб, адміністрація</span></a>
      ${btn('Записатися', { book: 'free_lesson', cls: 'btn--sm', icon: null })}
    </div>
    <a class="header-call" href="${site.phones[0].href}" aria-label="Зателефонувати ${site.phones[0].label}">${icon('phone')}</a>
    <button class="burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="drawer"><span></span></button>
  </div>
</header>`;
}

function drawer() {
  const sub = (items) => items.map(([t, href]) => `<li><a href="${href.startsWith('http') ? href : url(href)}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t}</a></li>`).join('');
  const autoSub = navAuto.map(([g, slugs]) => `<li class="drawer__group">${groups[g]}</li>` + slugs.map((s) => `<li><a href="${url(s)}">${courseBySlug[s].nav}</a></li>`).join('')).join('') + `<li><a href="${url('courses')}"><strong>Всі курси →</strong></a></li>`;
  const det = (label, inner) => `<details><summary>${label}${icon('chevron')}</summary><ul class="drawer__sub">${inner}</ul></details>`;
  return `<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer__backdrop" data-drawer-close></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
    <div class="drawer__head"><img src="${asset('img/brand/logo-96.webp')}" width="87" height="40" alt="REGA"><button class="drawer__close" type="button" data-drawer-close aria-label="Закрити меню">${icon('close')}</button></div>
    <div class="drawer__body">
      ${det('Автокурси', autoSub)}
      ${det('Мотокурси', navMoto.map((s) => `<li><a href="${url(s)}">${courseBySlug[s].nav}</a></li>`).join(''))}
      ${det('Ціни та знижки', sub(menuPrices))}
      ${det('Компаніям', sub(menuBiz))}
      ${det('Про школу', sub(menuAbout))}
      <a class="drawer__link" href="${url('contacts')}">Контакти</a>
    </div>
    <div class="drawer__foot">
      ${btn('Записатися на пробний урок', { book: 'free_lesson', cls: 'btn--block' })}
      <div class="drawer__phones">${site.phones.map((p) => `<a href="${p.href}">${p.label}</a>`).join('')}</div>
    </div>
  </div>
</div>`;
}

function footer() {
  const col = (title, items) => `<div><h2>${title}</h2><ul>${items.map(([t, h]) => `<li><a href="${h.startsWith('http') ? h : url(h)}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${t}</a></li>`).join('')}</ul></div>`;
  return `<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <img src="${asset('img/brand/logo-96.webp')}" width="121" height="56" alt="REGA — школа водійської майстерності" loading="lazy">
        <p>${site.fullName}. ${site.slogan}</p>
        <div class="socials" style="margin-top:20px">${site.socials.map((s) => `<a href="${s.href}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id)}</a>`).join('')}</div>
      </div>
      ${col('Автошкола', [['Категорія «B»', 'start-level'], ['Junior driving', 'teenage_course'], ['Початковий курс', 'initial_course'], ['Основний курс', 'main_course'], ['Професійний курс', 'professional_courses'], ['Зимовий курс', 'winter_course'], ['Тренінг «Парковка»', 'training-parking-and-maneures'], ['Спортивні тренування', 'individual_trainings'], ['Карпатське кільце', 'carpathian-ring']])}
      <div>
        ${col('Мотошкола', [['Початковий мотокурс', 'start_motokurse'], ['Moto city', 'motorcycles_learning'], ['Професійний мото', 'professional-motorcycle-course'], ['Мотосекція', 'motosektsiya']])}
        <div style="height:28px"></div>
        ${col('Школа', [['Про школу', 'about'], ['Автопарк', 'cars'], ['Відгуки', 'reviews'], ['Фото та відео', 'photo_and_video'], ['Новини', 'news'], ['Ціни', 'prices'], ['Знижки', 'sales'], ['Компаніям', 'corporate']])}
      </div>
      <div>
        <h2>Контакти</h2>
        <ul class="footer__phones">${site.phones.map((p) => `<li><a href="${p.href}">${p.label}</a></li>`).join('')}</ul>
        <ul style="margin-top:14px">
          <li><a href="mailto:${site.email}">${site.email}</a></li>
          <li>${site.grounds[0].address}<br><span class="small">(${site.grounds[0].note})</span></li>
          <li>${site.grounds[1].address}</li>
          <li class="small">Адміністрація: пн–пт 9:30–18:30, сб 9:30–14:00</li>
        </ul>
        <div style="margin-top:22px">${btn('Записатися', { book: 'free_lesson', cls: 'btn--sm' })}</div>
      </div>
    </div>
    <div class="footer__bottom">
      <span>© <span data-year>2026</span> ${site.fullName} · ${site.company} Всі права захищено.</span>
      <span><a href="${site.giftUrl}" target="_blank" rel="noopener">Подарункові абонементи</a> · <a href="${url('polls_archive')}">Опитування</a> · <a href="${url('contacts')}#feedback">Зворотний зв’язок</a></span>
    </div>
    <div class="footer__word" aria-hidden="true">REGA</div>
  </div>
</footer>`;
}

function modal() {
  return `<div class="modal" id="book-modal" aria-hidden="true">
  <div class="modal__backdrop" data-modal-close></div>
  <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <button class="modal__close" type="button" data-modal-close aria-label="Закрити">${icon('close')}</button>
    ${leadForm({ id: 'm', title: 'Запис на навчання' }).replace('class="form-card__title"', 'class="form-card__title" id="modal-title"')}
  </div>
</div>`;
}

function lightbox() {
  return `<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Перегляд фото">
  <img src="" alt="">
  <button class="lightbox__close" type="button" aria-label="Закрити">${icon('close')}</button>
  <button class="lightbox__prev" type="button" aria-label="Попереднє фото">${icon('arrow-left')}</button>
  <button class="lightbox__next" type="button" aria-label="Наступне фото">${icon('arrow')}</button>
  <span class="lightbox__count"></span>
</div>`;
}

function mbar(m) {
  if (m === false) return '';
  const info = m?.info ? `<div class="mbar__info"><small>${m.info[0]}</small><strong>${m.info[1]}</strong></div>` : '';
  return `<div class="mbar" aria-label="Швидкий запис">
  <a class="btn btn--outline-light mbar__call" href="${site.phones[0].href}" aria-label="Зателефонувати">${icon('phone')}</a>
  ${info}
  ${btn(m?.label || 'Записатися', { book: m?.book || 'free_lesson', bookTitle: m?.bookTitle, icon: null })}
</div>`;
}

function analytics() {
  const { ga4, metaPixel } = site.analytics;
  let s = '';
  if (ga4) s += `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga4}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga4}');</script>`;
  if (metaPixel) s += `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');</script>`;
  return s;
}

export function layout({ title, desc, body, canonical, jsonld = [], ogImage, mbar: mb, preload = [], noindex = false }) {
  const canon = `${site.url}/${canonical ?? ctx.path}${(canonical ?? ctx.path) ? '/' : ''}`.replace(/\/+$/, '/').replace(/([^:]\/)\/+/g, '$1');
  const og = ogImage ? ogImage : `${site.url}/assets/img/brand/og.jpg`;
  return `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${canon}">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="REGA — школа водійської майстерності">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1d2024">
<link rel="icon" href="${asset('img/brand/favicon.svg')}" type="image/svg+xml">
<link rel="apple-touch-icon" href="${asset('img/brand/apple-touch-icon.png')}">
<link rel="preload" href="${asset('fonts/fira-xc-800-cyrillic.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('fonts/onest-400-700-cyrillic.woff2')}" as="font" type="font/woff2" crossorigin>
${preload.join('\n')}
<link rel="stylesheet" href="${asset('css/main.css')}?v=${ctx.version}">
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j)}</script>`).join('\n')}
<script>window.REGA=${JSON.stringify({ leadEndpoint: site.leadEndpoint, email: site.email })};</script>
${analytics()}
</head>
<body>
<a class="skip-link" href="#main">Перейти до змісту</a>
${header()}
<main id="main">
${body}
</main>
${footer()}
${drawer()}
${modal()}
${lightbox()}
${mbar(mb)}
<script src="${asset('js/main.js')}?v=${ctx.version}" defer></script>
</body>
</html>`;
}

/* ---------------- page hero (inner pages) ---------------- */
export function pageHero({ crumbs: cr, kicker, title, lead, media, facts, ctas = '', simple = false }) {
  return `<section class="phero${simple ? ' phero--simple' : ''}" data-mbar-after>
  <div class="container phero__grid">
    <div>
      ${crumbs(cr)}
      ${kicker ? tagbar(kicker) : ''}
      <h1 class="h1">${title}</h1>
      ${lead ? `<p class="lead">${lead}</p>` : ''}
      ${ctas ? `<div class="phero__ctas">${ctas}</div>` : ''}
      ${facts ? `<dl class="phero__facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    </div>
    ${media ? `<div class="phero__media"><span class="hero__stripe" aria-hidden="true"></span>${img(media, { alt: '', sizes: '(min-width: 1024px) 45vw, 100vw', eager: true })}</div>` : ''}
  </div>
</section>`;
}

export const breadcrumbLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${site.url}/${p ? p + '/' : ''}` })),
});

export { site, courses, services, nbsp, fmt };
