import { site, courses, reviews, paths, faq } from '../data.mjs';
import { url, img, icon, esc, uah, imgSrc } from '../lib.mjs';
import { newsCards } from './other.mjs';
import { layout, btn, linkArrow, tagbar, sectionHead, courseCard, reviewCard, ctaBand, courseBySlug } from '../ui.mjs';

export function faqBlock(items = faq, { title = 'Часті питання', lead = 'Не знайшли відповіді? Зателефонуйте — адміністратор допоможе.' } = {}) {
  return `<section class="section" aria-labelledby="faq-title">
  <div class="container faq">
    <div class="reveal">
      ${sectionHead({ kicker: 'FAQ', title: `<span id="faq-title">${title}</span>`, lead })}
      <a class="btn btn--dark" href="${site.phones[0].href}">${icon('phone')}<span>${site.phones[0].label}</span></a>
    </div>
    <div class="faq__list reveal" data-delay="1">
      ${items.map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${esc(f.q)}<span class="faq__icon" aria-hidden="true"></span></summary><div class="faq__answer">${f.a}</div></details>`).join('')}
    </div>
  </div>
</section>`;
}

export const faqLd = (items = faq) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } })),
});

export function locationsBlock({ dark = false } = {}) {
  const g = site.grounds[0];
  const mapSrc = `https://www.google.com/maps?q=${g.lat},${g.lng}&z=15&output=embed`;
  return `<section class="section${dark ? ' section--dark' : ' section--soft'}" id="locations" aria-labelledby="loc-title">
  <div class="container loc">
    <div class="reveal">
      ${sectionHead({ kicker: 'Локації', title: `<span id="loc-title">Старт практики з <span class="accent">10 точок</span> Львова</span>`, lead: 'Обирайте точку, з якої зручно починати заняття, — а вправи відпрацьовуємо на двох власних закритих майданчиках.' })}
      <ul class="points">${site.startPoints.map((p) => `<li>${icon('pin')}${esc(p)}</li>`).join('')}</ul>
      <div class="grounds">
        ${site.grounds.map((gr, i) => `<div class="ground"><span class="ground__icon">${icon('steering')}</span><div><strong>${esc(gr.title)}</strong><span>${esc(gr.address)}</span></div><a href="https://www.google.com/maps/search/?api=1&query=${gr.lat},${gr.lng}" target="_blank" rel="noopener">Маршрут →</a></div>`).join('')}
      </div>
    </div>
    <div class="map reveal" data-delay="1" style="background-image:url('${imgSrc('photos/cones-arena', 1100)}')">
      <div class="map__facade">
        <div>
          ${icon('pin', 'ico')}
          <p><strong>Майданчик біля «Арени Львів»</strong><br>${esc(g.address)}</p>
          <button type="button" class="btn btn--white btn--sm" data-map="${mapSrc}"><span>Показати на карті</span></button>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

export function reviewsBlock({ dark = false, title = 'Що кажуть випускники' } = {}) {
  return `<section class="section${dark ? ' section--dark' : ''}" aria-labelledby="rev-title">
  <div class="container">
    <div class="flex-between reveal" style="margin-bottom:40px">
      <div class="stack-s" style="max-width:720px">${tagbar('Відгуки', true)}<h2 class="h2" id="rev-title">${title}</h2></div>
      <div class="scroller-nav" data-scroller="reviews-track"><button type="button" data-dir="prev" aria-label="Попередні відгуки">${icon('arrow-left')}</button><button type="button" data-dir="next" aria-label="Наступні відгуки">${icon('arrow')}</button></div>
    </div>
    <div class="reviews reveal" id="reviews-track" tabindex="0" aria-label="Відгуки студентів">${reviews.map((r) => reviewCard(r)).join('')}</div>
    <div class="flex-between" style="margin-top:28px;align-items:center">
      <p class="muted mb-0">Більше відгуків — на Google Maps і у Facebook.</p>
      <div style="display:flex;gap:20px;flex-wrap:wrap">${linkArrow('Відгуки на Google', site.reviewsUrl, 'target="_blank" rel="noopener"')}${linkArrow('Усі відгуки', url('reviews'))}</div>
    </div>
  </div>
</section>`;
}

export function home() {
  const promo = courseBySlug['start-level'].price.promo;
  const body = `
<section class="hero" data-mbar-after>
  <div class="hero__bg">${img('photos/drift', { alt: 'Автомобіль проходить вправу між конусами на тренувальному майданчику', sizes: '(min-width: 1024px) 74vw, 100vw', eager: true })}</div>
  <div class="container hero__inner">
    <div class="hero__content">
      <div class="hero__eyebrow">${tagbar(`${icon('steering', 'ico')} REGA · Drivers &amp; Bikers School`)}</div>
      <h1 class="hero__title">
        <span class="hero__kicker">Автошкола водійської майстерності у Львові</span>
        <span class="display">Безпека і&nbsp;впевненість <span class="accent">за кермом</span></span>
      </h1>
      <p class="lead hero__lead">Від перших уроків і категорії «B» — до контраварійної підготовки та мотошколи. На власних майданчиках, з командою призерів України з авторалі.</p>
      <div class="hero__ctas">
        ${btn('Пробний урок — безкоштовно', { book: 'free_lesson', bookTitle: 'Запис на безкоштовний пробний урок', cls: 'btn--lg' })}
        ${btn('Підібрати курс', { href: '#path', cls: 'btn--lg btn--outline-light', icon: 'chevron' })}
      </div>
      <p class="hero__call">${icon('phone', 'ico')}<span>Або телефонуйте: <a href="${site.phones[0].href}">${site.phones[0].label}</a></span></p>
    </div>
    <div class="hero__aside">
      <div class="hero__stamp"><strong>0&nbsp;грн</strong><span>пробний урок: визначимо рівень і&nbsp;складемо програму</span></div>
      <blockquote class="hero__quote">
        <p>«${esc(reviews[0].quote)}»</p>
        <footer>${icon('quote', 'ico')}<span><strong>${esc(reviews[0].name)}</strong> · ${esc(reviews[0].course)}</span></footer>
      </blockquote>
    </div>
  </div>
  <div class="hero__bar">
    <dl class="container hero__facts">
      <div class="hero__fact"><dt class="sr-only">Автоспорт</dt><dd><strong>з 2005</strong><span>команда — учасник чемпіонату України з авторалі</span></dd></div>
      <div class="hero__fact"><dt class="sr-only">Точки старту</dt><dd><strong>10</strong><span>точок старту практики по Львову</span></dd></div>
      <div class="hero__fact"><dt class="sr-only">Автопарк</dt><dd><strong>30</strong><span>авто й мотоциклів у навчальному парку</span></dd></div>
      <div class="hero__fact"><dt class="sr-only">Майданчики</dt><dd><strong>2</strong><span>власні закриті тренувальні майданчики</span></dd></div>
    </dl>
  </div>
</section>

<aside class="promo" data-promo data-until="${promo.until}" aria-label="Акція">
  <div class="container promo__inner">
    <div class="promo__title">Категорія «B»<br>−5&nbsp;000&nbsp;грн</div>
    <p class="promo__text mb-0">Теорія + 40 год практики: <s>44&nbsp;000</s> <strong>39&nbsp;000&nbsp;грн</strong>. Знижка діє при записі на повний курс до 13.12.2026.</p>
    <div class="promo__count" data-countdown="${promo.until}" aria-label="До кінця акції"><span data-u="d">00<small>днів</small></span><span data-u="h">00<small>год</small></span><span data-u="m">00<small>хв</small></span></div>
    ${btn('Забронювати', { book: 'start-level', bookTitle: 'Категорія «B» зі знижкою' })}
  </div>
</aside>

<section class="section" id="path" aria-labelledby="path-title">
  <div class="container">
    ${sectionHead({ kicker: 'Підбір курсу', title: '<span id="path-title">З чого почати?</span>', lead: 'Оберіть свою ситуацію — і побачите програми, які підходять саме вам. Сумніваєтеся? Прийдіть на безкоштовний пробний урок: інструктор визначить рівень і запропонує програму.', split: true, cls: 'reveal' })}
    <div class="picker reveal" data-picker>
      <div class="picker__tabs" role="tablist" aria-label="Ваша ситуація">
        ${paths.map((p, i) => `<button class="picker__tab" role="tab" id="tab-${p.id}" aria-controls="panel-${p.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="num">0${i + 1}</span>${esc(p.label)}</button>`).join('')}
      </div>
      ${paths.map((p, i) => `<div class="picker__panel${i === 0 ? ' is-in' : ''}" role="tabpanel" id="panel-${p.id}" aria-labelledby="tab-${p.id}"${i === 0 ? '' : ' hidden'}>
        <div class="picker__intro"><h3 class="h3">${esc(p.title)}</h3><p>${esc(p.text)}</p>${btn('Допоможіть обрати', { book: 'consult', bookTitle: 'Допоможемо обрати курс', cls: 'btn--dark btn--sm' })}</div>
        <div class="picker__cards">${p.courses.map((s) => courseCard(s)).join('')}</div>
      </div>`).join('')}
    </div>
    <p class="center" style="margin-top:36px">${linkArrow('Всі курси та ціни', url('prices'))}</p>
  </div>
</section>

<section class="section section--dark" aria-labelledby="why-title">
  <div class="container why">
    <div class="why__media reveal">
      ${img('photos/cones-arena', { alt: 'Тренувальний майданчик REGA з конусами біля стадіону «Арена Львів»', sizes: '(min-width: 1024px) 45vw, 100vw', max: 1100 })}
      ${img('photos/instructor', { alt: 'Тренер REGA пояснює вправу на майданчику', cls: 'why__inset', sizes: '25vw', max: 640 })}
    </div>
    <div class="reveal" data-delay="1">
      ${sectionHead({ kicker: 'Чому REGA', title: '<span id="why-title">Не просто скласти іспит — а&nbsp;<span class="accent">справді вміти</span> водити</span>' })}
      <ol class="why__list">
        <li class="why__item"><div><h3>Досвід автоспорту</h3><p>З 2005 року команда Тараса Реги — учасник чемпіонату України з авторалі та призер змагань. Цей досвід — в основі нашої методики.</p></div></li>
        <li class="why__item"><div><h3>Багаторівнева авторська система</h3><p>Від початківця до водія-професіонала: вправи й завдання підбираємо під ваші навички, здібності та досвід.</p></div></li>
        <li class="why__item"><div><h3>Власні закриті майданчики</h3><p>Спершу — безпечні умови для відпрацювання вправ, далі — місто за розробленими маршрутами.</p></div></li>
        <li class="why__item"><div><h3>Гнучкий графік і трансфер</h3><p>Заняття в будь-яку пору року. За потреби — доїзд з інструктором на вашому авто до майданчика.</p></div></li>
        <li class="why__item"><div><h3>Інструктор відповідає за результат</h3><p>Кожен інструктор регулярно підвищує кваліфікацію та несе відповідальність за результат кожного випускника.</p></div></li>
      </ol>
      <div style="margin-top:32px">${linkArrow('Більше про школу', url('about'))}</div>
    </div>
  </div>
</section>

<section class="section section--soft" aria-labelledby="steps-title">
  <div class="container">
    ${sectionHead({ kicker: 'Категорія «B»', title: '<span id="steps-title">Шлях до посвідчення водія — у 4 кроки</span>', lead: 'Програма «Start level» враховує всі вимоги та нормативи МВС. Автомат чи механіка — ціна однакова, пальне вже у вартості.', split: true, cls: 'reveal' })}
    <ol class="track reveal" style="--steps:4">
      <li class="track__step"><span class="track__num">1</span><h3>Заявка</h3><p>Залиште заявку або надішліть фото документів у месенджер чи на e-mail. Знадобиться медична довідка 083/о.</p></li>
      <li class="track__step"><span class="track__num">2</span><h3>Теорія</h3><p>У групі або онлайн за цікавими відеоуроками — у зручний для вас час.</p></li>
      <li class="track__step"><span class="track__num">3</span><h3>40 год практики</h3><p>Майданчик і місто з досвідченим інструктором. Відпрацьовуєте весь чек-лист і екзаменаційні маршрути.</p></li>
      <li class="track__step"><span class="track__num">4</span><h3>Іспит</h3><p>Знаєте всі «підводні камені» практичного іспиту в сервісному центрі МВС — щоб скласти з першої спроби.</p></li>
    </ol>
    <div class="flex-between reveal" style="margin-top:48px;align-items:center;padding-top:32px;border-top:1px solid var(--line)">
      <div><span class="muted small">Теорія + 40 год практики</span><div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap" data-until="${promo.until}" class="price"><s style="display:inline">${uah(44000)}</s><strong class="is-sale" style="font-size:2.4rem">${uah(39000)}</strong></div></div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">${btn('Детальніше про курс', { href: url('start-level'), cls: 'btn--outline', icon: null })}${btn('Записатися', { book: 'start-level', bookTitle: 'Запис: категорія «B»' })}</div>
    </div>
  </div>
</section>

${reviewsBlock()}

<section class="section section--tight" aria-labelledby="grad-title" style="padding-top:0">
  <div class="container">
    <div class="flex-between" style="margin-bottom:20px;align-items:center"><h2 class="h3" id="grad-title">Наші випускники</h2>${linkArrow('Фото та відео', url('photo_and_video'))}</div>
    <div class="gallery-row reveal" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">
      ${['photos/graduate', 'photos/graduate-2', 'photos/graduate-3', 'photos/safety-car'].map((k) => img(k, { alt: k.includes('graduate') ? 'Випускниця REGA з посвідченням водія' : 'Навчальний автомобіль REGA safety driving', sizes: '(min-width: 900px) 25vw, 50vw', max: 640 })).join('')}
    </div>
  </div>
</section>

${locationsBlock({ dark: false })}

<section class="section" aria-label="Подарункові сертифікати та корпоративне навчання">
  <div class="container duo">
    <a class="tile reveal" href="${site.giftUrl}" target="_blank" rel="noopener">
      ${img('banners/junior', { alt: '', sizes: '(min-width: 900px) 50vw, 100vw' })}
      ${tagbar(`${icon('gift', 'ico')} Подарунок`)}
      <h3 class="h2">Подаруйте водійську майстерність</h3>
      <p>Іменний подарунковий абонемент на будь-який курс — для близьких, дітей чи колег.</p>
      <span class="link-arrow" style="color:#fff">Замовити сертифікат${icon('arrow-up-right')}</span>
    </a>
    <a class="tile reveal" data-delay="1" href="${url('corporate')}">
      ${img('banners/corporate', { alt: '', sizes: '(min-width: 900px) 50vw, 100vw' })}
      ${tagbar(`${icon('building', 'ico')} Компаніям`)}
      <h3 class="h2">Defensive driving для бізнесу</h3>
      <p>Знижуємо аварійність і витрати на автопарк. Також — тестування кандидатів у водії перед прийомом на роботу.</p>
      <span class="link-arrow" style="color:#fff">Програма для компаній${icon('arrow')}</span>
    </a>
  </div>
</section>

<section class="section section--soft" aria-labelledby="news-title">
  <div class="container">
    <div class="flex-between reveal" style="margin-bottom:36px"><div class="stack-s">${tagbar('Новини', true)}<h2 class="h2" id="news-title">Життя школи</h2></div>${linkArrow('Усі новини', url('news'))}</div>
    <div class="news-grid">${newsCards(3)}</div>
  </div>
</section>

${faqBlock()}

${ctaBand()}
`;
  return layout({
    title: 'Автошкола REGA у Львові — школа водійської майстерності | Категорія B, мотошкола',
    desc: 'Автошкола REGA у Львові: категорія B (теорія + 40 год практики), курси для водіїв з правами, контраварійна підготовка, мотошкола. Власні майданчики, 10 точок старту. Безкоштовний пробний урок — 098 444 12 40.',
    canonical: '',
    body,
    preload: [`<link rel="preload" as="image" href="${imgSrc('photos/drift', 1800)}" type="image/webp">`],
    jsonld: [schoolLd(), faqLd()],
  });
}

export function schoolLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'DrivingSchool',
    name: 'REGA — Автошкола Водійської Майстерності Тараса Реги',
    alternateName: 'REGA. Drivers & Bikers School',
    url: site.url + '/',
    logo: `${site.url}/assets/img/brand/logo-96.png`,
    image: `${site.url}/assets/img/brand/og.jpg`,
    telephone: ['+380984441240', '+380979568617'],
    email: site.email,
    address: { '@type': 'PostalAddress', streetAddress: 'вул. Стрийська, 199', addressLocality: 'Львів', postalCode: '79031', addressCountry: 'UA' },
    geo: { '@type': 'GeoCoordinates', latitude: site.grounds[0].lat, longitude: site.grounds[0].lng },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:30', closes: '18:30' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:30', closes: '14:00' },
    ],
    sameAs: site.socials.map((s) => s.href),
    founder: { '@type': 'Person', name: 'Тарас Рега' },
    areaServed: 'Львів',
  };
}
