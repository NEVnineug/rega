import { site } from '../data.mjs';
import { url, img, icon, esc, uah } from '../lib.mjs';
import { layout, btn, linkArrow, sectionHead, courseCard, ctaBand, pageHero, priceBox, priceRow, untilFor, breadcrumbLd, minPrice, groups } from '../ui.mjs';

const checks = (items, two = false, bullet = 'cone') => `<ul class="checks${two ? ' checks--2' : ''}">${items.map((t) => `<li>${icon(bullet)}<span>${esc(t)}</span></li>`).join('')}</ul>`;

function levelBlock(l, untilDate) {
  return `<article class="level reveal" id="${l.id || ''}">
  <div class="level__head"><span class="level__name">${l.name.replace(/(\d+)$/, '<em>$1</em>')}</span><span class="badge badge--orange">${esc(l.duration)}</span></div>
  <div class="level__body">
    <div>
      <p class="level__lead">${esc(l.lead)}</p>
      ${l.items[0] && Array.isArray(l.items[0])
        ? `<dl>${l.items.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl>`
        : checks(l.items)}
    </div>
    <div class="level__price">
      ${l.img ? img(l.img, { alt: '', sizes: '(min-width: 900px) 30vw, 100vw' }) : ''}
      <ul class="price-rows">${l.rows.map((r) => priceRow(r, untilDate)).join('')}</ul>
      <p class="small muted" style="margin:14px 0 16px">${esc(l.note)}</p>
      ${btn(`Записатися на ${l.name}`, { book: 'professional_courses', bookTitle: `Запис: ${l.name}`, cls: 'btn--block btn--sm' })}
    </div>
  </div>
</article>`;
}

export function coursePage(c) {
  const groupName = c.group === 'moto' ? 'Мотошкола' : 'Автошкола';
  const cr = [['Головна', ''], ['Курси', 'courses'], [c.nav, c.slug]];
  const p = minPrice(c);
  const until = untilFor(c);

  const main = [];
  main.push(`<div class="intro-text reveal">${c.intro.map((t) => `<p>${esc(t)}</p>`).join('')}</div>`);
  main.push(`<div class="for-whom reveal">${icon('user')}<div><strong>Для кого</strong><p>${esc(c.forWhom)}</p></div></div>`);

  if (c.steps) {
    main.push(`<div class="reveal"><h2 class="h3" style="margin-bottom:32px">Як проходить навчання</h2><ol class="track" style="--steps:${c.steps.length}">${c.steps.map((s, i) => `<li class="track__step"><span class="track__num">${i + 1}</span><h3>${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}</ol></div>`);
  }
  if (c.outcomes) main.push(`<div class="reveal"><h2 class="h3" style="margin-bottom:18px">${esc(c.outcomes.h)}</h2>${checks(c.outcomes.items, true, 'check')}</div>`);

  (c.blocks || []).forEach((b, i) => {
    main.push(`<div class="block${i % 2 ? ' block--rev' : ''} reveal">
      <div><h2 class="h3">${esc(b.h)}</h2>${b.p.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
      <div class="block__media">${img(b.img, { alt: b.h, sizes: '(min-width: 1100px) 360px, (min-width: 760px) 45vw, 100vw' })}</div>
    </div>`);
  });

  if (c.program) main.push(`<div class="program reveal"><h2 class="h3">${esc(c.program.h)}</h2>${checks(c.program.items, c.program.items.length > 6)}</div>`);
  if (c.twoCols) main.push(`<div class="program reveal"><h2 class="h3">У програмі</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:8px">${c.twoCols.map((col) => `<div><h3 class="h4" style="margin-bottom:8px">${esc(col.h)}</h3>${checks(col.items)}</div>`).join('')}</div></div>`);

  if (c.levels) {
    main.push(`<div><h2 class="h2 reveal" style="margin-bottom:28px">Два рівні програми</h2><div class="levels">${c.levels.map((l) => levelBlock(l, until)).join('')}</div></div>`);
  }
  if (c.winterPro) {
    const w = c.winterPro;
    main.push(`<div class="levels">${levelBlock({ ...w, name: 'Зимовий PRO', id: 'winter-pro' }, until)}</div>`);
  }
  if (c.story) {
    main.push(`<div class="program reveal"><h2 class="h3">${esc(c.story.h)}</h2><ol class="route">${c.story.route.map((r) => `<li>${esc(r)}</li>`).join('')}</ol><p class="muted">${esc(c.story.p)}</p>${linkArrow('Читати історію випускниці', url(c.story.link))}</div>`);
  }
  if (c.callout) main.push(`<div class="callout reveal"><div><h3 class="h3">${esc(c.callout.h)}</h3><p>${esc(c.callout.p)}</p></div>${btn('Замовити сертифікат', { href: site.giftUrl, attrs: 'target="_blank" rel="noopener"', icon: 'arrow-up-right' })}</div>`);
  if (c.guarantee) main.push(`<div class="for-whom reveal">${icon('shield')}<div><strong>Наша гарантія</strong><p>${esc(c.guarantee)}</p></div></div>`);
  if (c.gallery?.length) main.push(`<div class="gallery-row reveal">${c.gallery.map((g) => img(g, { alt: '', sizes: '(min-width: 1100px) 260px, 50vw' })).join('')}</div>`);

  const body = `
${pageHero({
    crumbs: cr,
    kicker: `${groupName} · ${groups[c.level] || ''}`,
    title: esc(c.title),
    lead: esc(c.short),
    media: c.banner,
    facts: c.facts,
    ctas: `${btn('Записатися на курс', { book: c.slug, bookTitle: `Запис: ${c.nav}`, cls: 'btn--lg' })}${btn(p ? `Ціна від ${uah(p)}` : 'Вартість', { href: '#price', cls: 'btn--lg btn--outline-light', icon: null })}`,
  })}
<section class="section">
  <div class="container course">
    <div class="course__main">${main.join('\n')}</div>
    <aside class="course__aside" aria-label="Вартість та запис">${priceBox(c)}</aside>
  </div>
</section>
<section class="section section--soft" aria-labelledby="rel-title">
  <div class="container">
    <div class="flex-between" style="margin-bottom:36px"><h2 class="h2" id="rel-title">Вам також може підійти</h2>${linkArrow('Всі курси', url('courses'))}</div>
    <div class="picker__cards" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">${c.related.map((s) => courseCard(s)).join('')}</div>
  </div>
</section>
${ctaBand({
    title: `Запишіться на <span class="accent">${esc(c.nav)}</span>`,
    lead: 'Залиште контакти — адміністратор підбере зручний час та інструктора і відповість на всі питання. Через завантаженість інструкторів можлива черга орієнтовно тиждень–півтора, тож краще записатися заздалегідь.',
    points: ['Безкоштовна консультація', 'Підбір інструктора та графіка', 'АКПП або МКПП — на ваш вибір'].filter((x) => c.group !== 'moto' || !x.includes('АКПП')).concat(c.group === 'moto' ? ['Екіпірування школи — у вартості'] : []),
    course: c.slug,
    formTitle: 'Запис на курс',
    bg: c.banner,
  })}
`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: c.title,
    description: c.seoDesc,
    provider: { '@type': 'DrivingSchool', name: 'REGA — школа водійської майстерності', sameAs: site.url },
    inLanguage: 'uk',
    ...(p ? { offers: { '@type': 'Offer', price: p, priceCurrency: 'UAH', category: 'Paid' } } : {}),
  };
  return layout({
    title: c.seoTitle,
    desc: c.seoDesc,
    body,
    jsonld: [ld, breadcrumbLd(cr)],
    mbar: { book: c.slug, bookTitle: `Запис: ${c.nav}`, info: p ? ['від', uah(p)] : null, label: 'Записатися' },
  });
}
