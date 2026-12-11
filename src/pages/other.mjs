import { readFileSync } from 'node:fs';
import { site, courses, reviews, discounts, fleet, faq } from '../data.mjs';
import { url, img, imgSrc, icon, esc, uah, manifest, ctx } from '../lib.mjs';
import { layout, btn, linkArrow, tagbar, sectionHead, courseCard, reviewCard, ctaBand, pageHero, priceRow, untilFor, breadcrumbLd, leadForm, groups, courseBySlug, minPrice, duration } from '../ui.mjs';
import { faqBlock, faqLd, locationsBlock, reviewsBlock } from './home.mjs';

export const news = JSON.parse(readFileSync(new URL('../news.json', import.meta.url), 'utf8'))
  .map((n) => ({ ...n, iso: n.date.split('/').reverse().join('-') }))
  .sort((a, b) => (a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : 0));
const plain = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&mdash;/g, '—').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»').replace(/&rsquo;/g, '’').replace(/&ndash;/g, '–').replace(/&deg;/g, '°').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const excerpt = (n, len = 150) => { let t = plain(n.body); if (t.startsWith(n.title.trim())) t = t.slice(n.title.trim().length).trim(); return t.length > len ? t.slice(0, len).replace(/\s\S*$/, '') + '…' : t; };
const dateUa = (iso) => { const [y, m, d] = iso.split('-'); return `${d}.${m}.${y}`; };

/* ---------------- Courses hub ---------------- */
export function coursesPage() {
  const cr = [['Головна', ''], ['Курси', 'courses']];
  const filters = [['all', 'Усі'], ['licence', 'Отримати права'], ['confidence', 'Впевненість'], ['pro', 'Майстерність'], ['moto', 'Мотошкола'], ['business', 'Компаніям']];
  const list = [...courses.map((c) => [c.slug, c.level]), ['corporate', 'business'], ['drivers_test', 'business']];
  const body = `${pageHero({ crumbs: cr, kicker: 'Автошкола · Мотошкола', title: 'Курси водіння <span class="accent">для всіх рівнів</span>', lead: 'Від першого уроку й категорії «B» до контраварійної підготовки, мотокурсів і корпоративних програм. Оберіть напрям або прийдіть на безкоштовний пробний урок — допоможемо визначитися.', simple: true, ctas: btn('Допоможіть обрати', { book: 'consult', bookTitle: 'Допоможемо обрати курс', cls: 'btn--lg' }) + btn('Таблиця цін', { href: url('prices'), cls: 'btn--lg btn--outline-light', icon: null }) })}
<section class="section">
  <div class="container">
    <div class="filters" data-filter-group="course-list" role="group" aria-label="Фільтр курсів">${filters.map(([k, t], i) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="${i === 0}">${t}<span class="count">${k === 'all' ? list.length : list.filter((x) => x[1] === k).length}</span></button>`).join('')}</div>
    <div class="picker__cards" id="course-list" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr))">${list.map(([s, lvl]) => `<div data-tags="${lvl}">${courseCard(s)}</div>`).join('')}</div>
  </div>
</section>
${ctaBand()}`;
  return layout({ title: 'Курси автошколи та мотошколи REGA у Львові — програми та ціни', desc: 'Усі програми REGA: категорія B, Junior driving, початковий і основний курси, паркування, контраварійна підготовка, зимовий курс, мотошкола, корпоративне навчання.', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- Prices ---------------- */
export function pricesPage() {
  const cr = [['Головна', ''], ['Ціни', 'prices']];
  const table = (title, list) => `<div class="ptable-wrap reveal" style="margin-bottom:28px"><table class="ptable">
    <caption>${title}</caption>
    <thead><tr><th scope="col">Курс</th><th scope="col">Варіант</th><th scope="col" style="text-align:right">Вартість</th><th scope="col"><span class="sr-only">Запис</span></th></tr></thead>
    ${list.map((c) => {
      const rows = [...c.price.rows, ...(c.price.extra || [])];
      const until = untilFor(c);
      return rows.map((r, i) => {
        let price;
        if (r.priceText) price = `<strong style="font:600 .95rem/1.3 var(--f-body)">${esc(r.priceText)}</strong>`;
        else if (r.old) price = `<span data-until="${until}"><s>${uah(r.old)}</s><strong class="is-sale">${uah(r.price)}</strong></span>`;
        else price = `<strong>${uah(r.price)}</strong>`;
        return `<tr>${i === 0 ? `<th scope="row" class="course-name" rowspan="${rows.length}"><a href="${url(c.slug)}">${esc(c.nav)}</a><span>${esc(duration(c))}</span></th>` : ''}<td>${esc(r.label)}</td><td class="num">${price}</td>${i === 0 ? `<td class="act" rowspan="${rows.length}">${btn('Записатися', { book: c.slug, bookTitle: `Запис: ${c.nav}`, cls: 'btn--sm btn--outline', icon: null })}</td>` : ''}</tr>`;
      }).join('');
    }).map((rows) => `<tbody>${rows}</tbody>`).join('')}</table></div>`;
  const auto = courses.filter((c) => c.group === 'auto');
  const body = `${pageHero({ crumbs: cr, kicker: `Актуально до ${site.pricesValidUntil}`, title: 'Ціни на <span class="accent">навчання</span>', lead: 'Вартість усіх програм автошколи та мотошколи в одній таблиці. На більшості курсів можна навчатися як на автомобілі школи (пальне включене), так і на власному авто — за нижчою ціною.', simple: true, ctas: btn('Безкоштовний пробний урок', { book: 'free_lesson', cls: 'btn--lg' }) + btn('Знижки', { href: url('sales'), cls: 'btn--lg btn--outline-light', icon: null }) })}
<section class="section">
  <div class="container">
    ${table('Отримати права', auto.filter((c) => c.level === 'licence'))}
    ${table('Впевненість за кермом', auto.filter((c) => c.level === 'confidence'))}
    ${table('Майстерність і контраварійна підготовка', auto.filter((c) => c.level === 'pro'))}
    ${table('Мотошкола', courses.filter((c) => c.group === 'moto'))}
    <div class="grid reveal" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr));margin-top:40px">
      <div class="disc"><span class="disc__tag">${icon('building', 'ico')}</span><h3>Корпоративне навчання</h3><p>Вартість розраховується індивідуально — залежно від програми та місця проведення тренінгу.</p>${linkArrow('Детальніше', url('corporate'))}</div>
      <div class="disc"><span class="disc__tag">${icon('percent', 'ico')}</span><h3>Знижки до −10% і «50 на 50»</h3><p>Постійним клієнтам, працівникам корпоративних клієнтів, навчання удвох за ціною одного та «гарячі заняття».</p>${linkArrow('Усі знижки', url('sales'))}</div>
      <div class="disc"><span class="disc__tag">${icon('gift', 'ico')}</span><h3>Подарунковий сертифікат</h3><p>Іменний абонемент на будь-який курс — доставимо у зручне для вас місце.</p>${linkArrow('Замовити', site.giftUrl, 'target="_blank" rel="noopener"')}</div>
    </div>
    <p class="small muted" style="margin-top:28px">Ціни з закресленою вартістю — знижка при записі на повний курс до 31.12.2026 (категорія «B» — до 13.12.2026). Після завершення акції на сайті автоматично відображається базова ціна.</p>
  </div>
</section>
${faqBlock(faq.filter((f) => /пальне|власному|оплачувати|Автомат/.test(f.q)), { title: 'Питання про оплату' })}
${ctaBand()}`;
  return layout({ title: 'Ціни на навчання в автошколі REGA у Львові — категорія B, курси, мотошкола', desc: 'Вартість навчання в REGA: категорія B — 39 000 грн (теорія + 40 год), початковий курс — від 11 200 грн, основний — від 7 500 грн, мотокурс — від 5 500 грн. Пальне включене.', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- Sales ---------------- */
export function salesPage() {
  const cr = [['Головна', ''], ['Знижки', 'sales']];
  const body = `${pageHero({ crumbs: cr, kicker: 'Знижки та акції', title: 'Як навчатися <span class="accent">вигідніше</span>', lead: 'П’ять способів отримати знижку на навчання в REGA. Уточнюйте умови в адміністратора — допоможемо обрати найвигідніший варіант.', media: 'banners/sales', ctas: btn('Дізнатися про знижку', { book: 'hot', bookTitle: 'Консультація щодо знижок', cls: 'btn--lg' }) })}
<section class="section">
  <div class="container">
    <div class="disc-grid">${discounts.map((d, i) => `<article class="disc reveal" data-delay="${i % 3}"><span class="disc__tag">${esc(d.tag)}</span><h3>${esc(d.t)}</h3><p>${esc(d.d)}</p>${d.note ? `<small>${esc(d.note)}</small>` : ''}</article>`).join('')}</div>
    <div class="callout reveal" style="margin-top:40px"><div><h3 class="h3">Безкоштовний пробний урок — для кожного</h3><p>Відвідайте пробне заняття у зручний час і переконайтеся в ефективності методики REGA на власному досвіді.</p></div>${btn('Записатися', { book: 'free_lesson' })}</div>
  </div>
</section>
${ctaBand({ title: 'Запитайте про <span class="accent">знижку</span>', course: 'hot', formTitle: 'Консультація щодо знижок', lead: 'Залиште номер — адміністратор розповість про актуальні знижки та «гарячі заняття», коли в тренерів з’являться вільні вікна.' })}`;
  return layout({ title: 'Знижки в автошколі REGA — −10%, навчання «50 на 50», гарячі заняття', desc: 'Знижки REGA: гарячі заняття, −10% постійним клієнтам і працівникам корпоративних клієнтів, навчання «50 на 50», компенсація при купівлі Ford у «Велет Авто».', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- Free lesson ---------------- */
export function freeLessonPage() {
  const cr = [['Головна', ''], ['Пробний урок', 'free_lesson']];
  const body = `${pageHero({ crumbs: cr, kicker: '0 грн · за попереднім записом', title: 'Безкоштовний <span class="accent">пробний урок</span>', lead: 'Оцініть методику та якість навчання на практиці — на спеціально обладнаному майданчику, у зручний для вас час.', media: 'banners/free-lesson', ctas: btn('Записатися на пробний урок', { book: 'free_lesson', cls: 'btn--lg' }) + btn(site.phones[0].label, { href: site.phones[0].href, cls: 'btn--lg btn--outline-light', icon: 'phone' }) })}
<section class="section">
  <div class="container course">
    <div class="course__main">
      <div class="intro-text reveal"><p>Пробне заняття дасть вичерпну інформацію про рівень і методи викладання, атмосферу на заняттях і можливості, які відкриваються перед вами.</p><p>Фахівці автошколи за допомогою кількох нескладних вправ допоможуть визначити ваш рівень керування, сильні та слабкі сторони — і запропонують індивідуальну програму, яка відповідатиме вашим навичкам.</p></div>
      <div class="reveal"><h2 class="h3" style="margin-bottom:32px">Як проходить пробний урок</h2>
        <ol class="track" style="--steps:3">
          <li class="track__step"><span class="track__num">1</span><h3>Запис</h3><p>Залиште заявку чи зателефонуйте — узгодимо зручний час.</p></li>
          <li class="track__step"><span class="track__num">2</span><h3>Вправи</h3><p>На майданчику ви виконаєте кілька нескладних вправ під наглядом фахівця.</p></li>
          <li class="track__step"><span class="track__num">3</span><h3>Програма</h3><p>Отримаєте оцінку рівня та рекомендацію — яка програма підійде саме вам.</p></li>
        </ol>
      </div>
      <div class="block reveal"><div><h2 class="h3">Важливо знати</h2><p><strong>Пробний урок відбувається тільки за попереднім записом.</strong> Автошкола працює з понеділка по суботу.</p><p>Запис діє як на пробний урок, так і на навчання. Через завантаженість інструкторів можливий час очікування (орієнтовно тиждень–півтора), тому запрошуємо на заняття згідно з чергою.</p></div><div class="block__media">${img('content/article-free-try-lesson-1-b', { alt: 'Пробний урок в автошколі REGA', sizes: '(min-width: 760px) 360px, 100vw' })}</div></div>
    </div>
    <aside class="course__aside">${leadForm({ title: 'Запис на пробний урок', course: 'free_lesson', sub: 'Залиште контакти — адміністратор передзвонить і запропонує час.' })}</aside>
  </div>
</section>
${reviewsBlock({ dark: true })}
${locationsBlock()}`;
  return layout({ title: 'Безкоштовний пробний урок водіння у Львові | Автошкола REGA', desc: 'Пробний урок в REGA безкоштовно: визначимо ваш рівень керування, сильні та слабкі сторони та запропонуємо індивідуальну програму. Запис: 098 444 12 40.', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- Corporate ---------------- */
export function corporatePage() {
  const cr = [['Головна', ''], ['Компаніям', 'corporate']];
  const body = `${pageHero({ crumbs: cr, kicker: 'Для компаній · Safety driving', title: 'Корпоративне навчання <span class="accent">Defensive driving</span>', lead: 'Для компаній, які хочуть знизити аварійність і витрати на утримання автопарку. Навчання за концепцією безпечного («захисного») водіння.', media: 'banners/corporate', ctas: btn('Отримати пропозицію', { book: 'corporate', bookTitle: 'Корпоративне навчання', cls: 'btn--lg' }) + btn(site.phones[0].label, { href: site.phones[0].href, cls: 'btn--lg btn--outline-light', icon: 'phone' }) })}
<section class="section">
  <div class="container course">
    <div class="course__main">
      <div class="intro-text reveal"><p>Сьогодні автомобіль — не лише засіб пересування, а для багатьох — інструмент якісного виконання посадових обов’язків.</p><p>Програму «Defensive driving» розробила Національна рада безпеки США в 1964 році. Відтоді її широко застосовують державні та приватні організації в усьому світі.</p></div>
      <div class="block reveal"><div><h2 class="h3">Що таке захисне водіння</h2><p>Це навчання безпечного керування, що знижує ризик аварії: водій передбачає розвиток небезпечної ситуації, а якщо вона все ж виникла — нівелює її можливі наслідки, попри несприятливі умови чи помилки інших людей.</p><p>Адже аварії трапляються не лише з вашої вини. Захисне водіння виходить за рамки звичайних ПДР і основ техніки водіння.</p></div><div class="block__media">${img('content/01article-corporative-programm', { alt: 'Корпоративне навчання REGA', sizes: '(min-width: 760px) 360px, 100vw' })}</div></div>
      <div class="program reveal"><h2 class="h3">Ключові правила, які ми формуємо</h2>${`<ul class="checks">${['Прогнозування аварійно-небезпечних ситуацій на дорозі', 'Вибір положення на дорозі, яке дозволяє обійти всі проблемні ділянки', 'Створення власними діями зони безпеки навколо авто, де ризики некоректних дій інших водіїв мінімальні'].map((t) => `<li>${icon('cone')}<span>${t}</span></li>`).join('')}</ul>`}</div>
      <div class="reveal"><h2 class="h3" style="margin-bottom:18px">Що отримає компанія</h2><ul class="checks checks--2">${['Зниження аварійності на підприємстві', 'Зменшення витрат на утримання автопарку', 'Економію споживання пального', 'Навчання у форматі тимбілдингу — командний дух і навички командної роботи', 'Можливість тестування потенційних працівників перед прийомом на роботу'].map((t) => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul></div>
      <div class="gallery-row reveal">${['content/02article-corporative-programm', 'content/03article-corporative-programm', 'content/04article-corporative-programm'].map((k) => img(k, { alt: '', sizes: '(min-width: 1100px) 260px, 50vw' })).join('')}</div>
      <div class="callout reveal"><div><h3 class="h3">Тестування кандидатів у водії</h3><p>Компетентний висновок про рівень підготовки кандидата та його навички безпечного водіння — перед прийомом на роботу.</p></div>${btn('Детальніше', { href: url('drivers_test') })}</div>
    </div>
    <aside class="course__aside"><div class="pricebox"><div class="pricebox__head"><small>Вартість</small><strong>Індивідуально</strong></div><div class="pricebox__body"><p class="muted" style="margin:16px 0 20px">Вартість залежить від обраної програми та місця проведення тренінгу. Працівники компаній-клієнтів отримують знижку 10% на курси REGA.</p>${btn('Отримати пропозицію', { book: 'corporate', bookTitle: 'Корпоративне навчання', cls: 'btn--block btn--lg' })}</div><div class="pricebox__foot">${icon('phone')}<span>Інфо: <a href="${site.phones[0].href}">${site.phones[0].label}</a></span></div></div></aside>
  </div>
</section>
${ctaBand({ title: 'Обговоримо програму для <span class="accent">вашої команди</span>', lead: 'Розкажіть про автопарк і задачі — підготуємо пропозицію: програму, формат і місце проведення.', points: ['Програма під задачі компанії', 'Формат тимбілдингу — за бажанням', 'Тестування кандидатів у водії'], course: 'corporate', formTitle: 'Запит для компанії', bg: 'banners/corporate', submit: 'Надіслати запит' })}`;
  return layout({ title: 'Корпоративне навчання водіїв Defensive driving у Львові | REGA', desc: 'Корпоративні тренінги безпечного водіння «Defensive driving»: зниження аварійності, витрат на автопарк і пальне, формат тимбілдингу, тестування кандидатів у водії.', body, jsonld: [breadcrumbLd(cr)], mbar: { book: 'corporate', label: 'Отримати пропозицію' } });
}

export function driversTestPage() {
  const cr = [['Головна', ''], ['Компаніям', 'corporate'], ['Тестування кандидатів', 'drivers_test']];
  const body = `${pageHero({ crumbs: cr, kicker: 'Для HR та керівників автопарків', title: 'Тестування <span class="accent">кандидатів у водії</span>', lead: 'Школа водійської майстерності REGA — експерт у галузі безпечного водіння — оцінить кандидата перед прийомом на роботу.', media: 'content/drivers-test1', ctas: btn('Замовити тестування', { book: 'drivers_test', bookTitle: 'Тестування кандидатів у водії', cls: 'btn--lg' }) })}
<section class="section">
  <div class="container course">
    <div class="course__main">
      <div class="intro-text reveal"><p>Тестування дає компетентний висновок про рівень теоретичної та практичної підготовки кандидата, його навички безпечного водіння та здатність оперативно виявляти й уникати небезпечних ситуацій.</p></div>
      <div class="reveal"><h2 class="h3" style="margin-bottom:18px">Що ви отримаєте</h2><ul class="checks">${['Оцінку теоретичної підготовки кандидата', 'Оцінку практичних навичок керування', 'Висновок про навички безпечного водіння та здатність уникати небезпечних ситуацій', 'За бажанням — детальний висновок з описом стилю водіння, сильних і слабких сторін'].map((t) => `<li>${icon('check')}<span>${t}</span></li>`).join('')}</ul></div>
      <div class="gallery-row reveal">${img('content/drivers-test2', { alt: 'Тестування водія на майданчику REGA', sizes: '(min-width: 1100px) 600px, 100vw', max: 1100 })}</div>
    </div>
    <aside class="course__aside">${leadForm({ title: 'Замовити тестування', course: 'drivers_test', sub: `Інфо: ${site.phones[0].label}, ${site.landline.label}`, submit: 'Надіслати запит', message: true, messageLabel: 'Компанія, кількість кандидатів (необов’язково)' })}</aside>
  </div>
</section>`;
  return layout({ title: 'Тестування кандидатів у водії перед прийомом на роботу | REGA Львів', desc: 'Оцінка теоретичної та практичної підготовки кандидатів у водії, навичок безпечного водіння. Детальний висновок зі стилем водіння, сильними та слабкими сторонами.', body, jsonld: [breadcrumbLd(cr)], mbar: { book: 'drivers_test', label: 'Замовити тестування' } });
}

/* ---------------- About ---------------- */
export function aboutPage() {
  const cr = [['Головна', ''], ['Про школу', 'about']];
  const body = `${pageHero({ crumbs: cr, kicker: 'Про школу', title: 'Автошкола водійської майстерності <span class="accent">Тараса Реги</span>', lead: 'Школа водійської майстерності REGA професійно проводить курси з підвищення рівня водійської майстерності та розвитку контраварійних навичок.', media: 'banners/about', ctas: btn('Безкоштовний пробний урок', { book: 'free_lesson', cls: 'btn--lg' }) + btn('Обрати курс', { href: url('courses'), cls: 'btn--lg btn--outline-light', icon: null }) })}
<section class="section">
  <div class="container founder">
    <div class="founder__media reveal">${img('photos/pro-track', { alt: 'Тренування з контраварійного водіння на майданчику REGA', sizes: '(min-width: 960px) 45vw, 100vw', max: 1100 })}</div>
    <div class="reveal" data-delay="1">
      ${sectionHead({ kicker: 'Історія', title: 'Досвід автоспорту — у кожному занятті' })}
      <p class="lead">Ми — призери України з авторалі й готові ділитися досвідом. Наші фахівці розробили багаторівневу систему навчання — від початкового рівня до рівня водія-професіонала.</p>
      <ul class="timeline">
        <li><strong>2002</strong><p>Тарас Рега здобуває ступінь магістра олімпійського та професійного спорту у Львівському державному інституті фізичної культури — і створює Автошколу Водійської Майстерності.</p></li>
        <li><strong>з 2005</strong><p>Команда Тараса Реги — учасник чемпіонату України з авторалі. Досягає високих результатів на змаганнях, працюючи з кращими тренерами автоспорту.</p></li>
        <li><strong>Сьогодні</strong><p>Власна навчальна база й методика, авто- та мотошкола, курси від початківця до професіонала.</p></li>
      </ul>
    </div>
  </div>
</section>
<section class="section section--dark">
  <div class="container">
    <p class="quote-big reveal">Водійська майстерність — <span class="accent">запорука вашої безпеки</span> та впевненості за кермом.</p>
    <div class="grid reveal" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:56px">
      <div><h3 class="h3" style="margin-bottom:10px">Для початківців</h3><p style="color:var(--on-dark-muted)">Наші заняття корисні всім — кожен обов’язково знайде щось нове. Початківці отримують правильну базу й упевненість у місті.</p></div>
      <div><h3 class="h3" style="margin-bottom:10px">Для досвідчених</h3><p style="color:var(--on-dark-muted)">Досвідчені водії покращують реакцію на перешкоди, вдосконалюють навички екстремального водіння й отримують дозу адреналіну.</p></div>
      <div><h3 class="h3" style="margin-bottom:10px">У будь-який сезон</h3><p style="color:var(--on-dark-muted)">Практичні заняття в будь-який час доби й незалежно від пори року — щоб упевнено почуватися на засніжених і слизьких ділянках.</p></div>
    </div>
  </div>
</section>
<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Як ми навчаємо', title: 'Методика REGA', split: true, lead: 'Навчання в REGA допоможе почуватися впевнено в будь-якій дорожній ситуації — у щільному міському потоці й за його межами.', cls: 'reveal' })}
    <div class="block reveal"><div><h3 class="h3" style="margin-bottom:14px">Майданчик + місто</h3><p>Заняття відбуваються на закритому, спеціально обладнаному майданчику та дорогами міста — за попередньо розробленим маршрутом.</p><p>Ми шукаємо індивідуальний підхід до кожного учня — це дає змогу ефективно навчатися та мати гнучкий графік. За потреби забезпечуємо трансфер (доїзд з інструктором на вашому авто) на тренувальний майданчик.</p></div><div class="block__media">${img('content/article-about-01', { alt: 'Заняття на майданчику REGA', sizes: '(min-width: 760px) 45vw, 100vw' })}</div></div>
    <div class="block block--rev reveal" style="margin-top:56px"><div><h3 class="h3" style="margin-bottom:14px">Особлива програма</h3><p>Маючи власну навчальну базу, методику, велику тренерську практику й досвід в автоспорті, ми пропонуємо програму, яка дозволяє заощадити час і досягти максимального результату за коротший термін.</p><p>Кількарівнева система дає змогу найточніше підбирати вправи й завдання під індивідуальні потреби кожного студента — його навички, здібності та досвід.</p></div><div class="block__media">${img('content/article-about-02', { alt: 'Навчальний автомобіль REGA', sizes: '(min-width: 760px) 45vw, 100vw' })}</div></div>
  </div>
</section>
<section class="section section--soft" id="results">
  <div class="container">
    ${sectionHead({ kicker: 'Результати', title: 'Високий рівень майстерності кожного випускника', lead: 'Це основне завдання, яке ставить перед собою колектив школи. Завдяки вашій довірі й рекомендаціям ми багато років залишаємося лідерами в галузі підвищення водійської майстерності.', split: true, cls: 'reveal' })}
    <div class="grid reveal" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr))">
      <div class="disc"><span class="disc__tag">01</span><h3>Авторська програма</h3><p>Студенти навчаються в комфортних умовах на спеціально обладнаних майданчиках за програмою, розробленою засновником і директором школи — Тарасом Регою.</p></div>
      <div class="disc"><span class="disc__tag">02</span><h3>Сильний автопарк</h3><p>Парк навчальних автомобілів — широкий ряд моделей з АКПП і МКПП, а також мотоцикли різних класів.</p>${linkArrow('Автопарк', url('cars'))}</div>
      <div class="disc"><span class="disc__tag">03</span><h3>Інструктори</h3><p>Кожен інструктор регулярно підвищує кваліфікацію, відповідає високим стандартам школи та несе відповідальність за результат кожного випускника.</p></div>
    </div>
    <div class="gallery-row reveal" style="margin-top:32px">${['content/article-achiewments-01', 'content/article-achiewments-02'].map((k) => img(k, { alt: '', sizes: '(min-width: 900px) 50vw, 100vw' })).join('')}</div>
  </div>
</section>
${reviewsBlock()}
${ctaBand()}`;
  return layout({ title: 'Про автошколу REGA — школа водійської майстерності Тараса Реги, Львів', desc: 'Історія REGA: з 2005 року — учасник чемпіонату України з авторалі. Багаторівнева авторська методика, власні майданчики, індивідуальний підхід і гнучкий графік.', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- Fleet ---------------- */
export function carsPage() {
  const cr = [['Головна', ''], ['Автопарк', 'cars']];
  const akpp = fleet.cars.filter((c) => c[2] === 'АКПП').length;
  const items = [
    ...fleet.cars.map(([n, d, t]) => `<li class="vehicle" data-tags="car ${t === 'АКПП' ? 'akpp' : 'mkpp'}"><div class="vehicle__top">${icon('car', 'vehicle__icon')}<span class="badge${t === 'АКПП' ? ' badge--orange' : ''}">${t}</span></div><strong>${esc(n)}</strong><span>${esc(d)}</span></li>`),
    ...fleet.motos.map(([n, d]) => `<li class="vehicle" data-tags="moto"><div class="vehicle__top">${icon('moto', 'vehicle__icon')}<span class="badge">MOTO</span></div><strong>${esc(n)}</strong><span>${esc(d)}</span></li>`),
  ];
  const total = fleet.cars.length + fleet.motos.length;
  const f = [['all', 'Усі', total], ['car', 'Автомобілі', fleet.cars.length], ['akpp', 'АКПП', akpp], ['mkpp', 'МКПП', fleet.cars.length - akpp], ['moto', 'Мотоцикли', fleet.motos.length]];
  const body = `${pageHero({ crumbs: cr, kicker: 'Команда і авто', title: 'Наш <span class="accent">авто-мото</span> парк', lead: `${fleet.cars.length} навчальних автомобілів з АКПП і МКПП та ${fleet.motos.length} мотоциклів — від компактних 125-кубових до KTM 390 Duke. Підберемо техніку під ваш рівень.`, media: 'banners/cars', ctas: btn('Записатися на заняття', { book: 'free_lesson', cls: 'btn--lg' }) })}
<section class="section">
  <div class="container">
    <div class="filters" data-filter-group="fleet" role="group" aria-label="Фільтр автопарку">${f.map(([k, t, n], i) => `<button type="button" class="chip" data-filter="${k}" aria-pressed="${i === 0}">${t}<span class="count">${n}</span></button>`).join('')}</div>
    <ul class="fleet" id="fleet">${items.join('')}</ul>
  </div>
</section>
<section class="section section--soft">
  <div class="container duo">
    <div class="reveal">${img('photos/safety-car', { alt: 'Навчальний автомобіль REGA safety driving на майданчику', sizes: '(min-width: 900px) 50vw, 100vw', max: 1100 })}</div>
    <div class="reveal" data-delay="1" style="align-self:center">
      ${sectionHead({ kicker: 'Категорія «B»', title: 'Автомат чи механіка — за однаковою ціною' })}
      <p class="lead">На курсі «Категорія B» можна обрати авто як з АКПП, так і з МКПП — на вартість навчання це не впливає. У вартість навчання на автомобілі школи входить пальне.</p>
      ${btn('Про курс категорії «B»', { href: url('start-level') })}
    </div>
  </div>
</section>
<section class="section">
  <div class="container duo">
    <div class="reveal" style="align-self:center">
      ${sectionHead({ kicker: 'Мотошкола', title: 'Екіпірування — у вартості навчання' })}
      <p class="lead">Навчаючись на мотоциклі школи, ви отримаєте комплект якісного захисного екіпірування та підберете комфортний шолом. За потреби мотоцикли доукомплектовують допоміжними колесами.</p>
      ${btn('Початковий мотокурс', { href: url('start_motokurse') })}
    </div>
    <div class="reveal" data-delay="1">${img('photos/moto-fleet', { alt: 'Навчальні мотоцикли мотошколи REGA', sizes: '(min-width: 900px) 50vw, 100vw', max: 1100 })}</div>
  </div>
</section>
${ctaBand()}`;
  return layout({ title: 'Автопарк автошколи REGA — 19 авто з АКПП і МКПП та 11 мотоциклів', desc: 'Навчальні авто REGA: Hyundai, Suzuki, Ford, Seat, Skoda з АКПП і МКПП. Мотоцикли Honda, Yamaha, Suzuki, KTM. Екіпірування для мотошколи — у вартості.', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- Reviews ---------------- */
export function reviewsPage() {
  const cr = [['Головна', ''], ['Відгуки', 'reviews']];
  const body = `${pageHero({ crumbs: cr, kicker: 'Відгуки', title: 'Що кажуть <span class="accent">наші студенти</span>', lead: 'Відгуки студентів автошколи — без редагування. Більше відгуків — на Google Maps і у Facebook.', media: 'banners/reviews', ctas: btn('Відгуки на Google', { href: site.reviewsUrl, attrs: 'target="_blank" rel="noopener"', cls: 'btn--lg', icon: 'arrow-up-right' }) + btn('Facebook', { href: site.socials[1].href, attrs: 'target="_blank" rel="noopener"', cls: 'btn--lg btn--outline-light', icon: 'facebook' }) })}
<section class="section">
  <div class="container">
    <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">${reviews.map((r, i) => `<div class="reveal" data-delay="${i % 3}">${reviewCard(r, { full: true })}</div>`).join('')}</div>
  </div>
</section>
<section class="section section--soft" id="feedback">
  <div class="container duo">
    <div class="reveal" style="align-self:center">${sectionHead({ kicker: 'Зворотний зв’язок', title: 'Залиште відгук або запитання', lead: 'Навчалися в REGA? Нам важлива ваша думка. Маєте запитання — адміністратор зв’яжеться з вами.' })}</div>
    <div class="reveal" data-delay="1">${leadForm({ title: 'Ваш відгук', course: 'consult', message: true, messageLabel: 'Відгук або запитання', submit: 'Надіслати', sub: 'Ім’я та телефон потрібні, щоб ми могли відповісти.' })}</div>
  </div>
</section>
${ctaBand()}`;
  return layout({ title: 'Відгуки про автошколу REGA у Львові', desc: 'Відгуки студентів автошколи REGA: категорія B, основний курс, тренінг з паркування. Інструктори Ігор Мігулка, Юрій, Олег Дмитрук.', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- Photo & video ---------------- */
const albums = [
  ['2492', 'Мотошкола REGA — тренування для мотоциклістів', 'Досвідчені байкери у Львові розпочинають сезон з вдосконалення навичок. Справжня майстерність — це вміння їхати не швидко, а безпечно.'],
  ['2489', 'Драйвова субота в автошколі REGA', 'Наш майданчик став місцем зустрічі тих, хто живе драйвом: професіонали та фанати швидкості прокачали навички.'],
  ['2363', 'Тренування для PRO-байкерів', 'Мотошкола REGA у Львові.'],
  ['2362', 'Подарункові сертифікати в авто- та мотошколу', 'Вручення подарункових сертифікатів REGA.'],
  ['2361', 'Тренування в дощ', 'Мотошкола REGA у Львові.'],
  ['2076', 'Тренінг «Парковка і маневрування»', 'Групове заняття на власних авто студентів.'],
  ['1674', 'Випускники 2023 року', 'Фото наших клієнтів, що навчалися у 2023 році.'],
  ['1497', 'Безпека на дорозі для дітей', 'Заняття для дітей переміщених осіб з нагоди Міжнародного дня захисту дітей.'],
  ['1493', 'Тренувальний збір для досвідчених байкерів', 'Відкриті тренування на майданчику біля «Арени Львів».'],
];
export function mediaPage() {
  const cr = [['Головна', ''], ['Фото та відео', 'photo_and_video']];
  const keys = Object.keys(manifest);
  const html = albums.map(([id, t, d], i) => {
    const photos = keys.filter((k) => k.startsWith(`albums/${id}/`)).sort();
    const cover = photos[0];
    return `<article class="album reveal" data-delay="${i % 3}">
      <button type="button" class="album__cover" data-album-open="al-${id}" aria-label="Відкрити альбом «${esc(t)}» (${photos.length} фото)">${img(cover, { alt: '', sizes: '(min-width: 1000px) 33vw, (min-width: 640px) 50vw, 100vw', max: 480 })}<span class="album__count">${icon('images')}${photos.length}</span></button>
      <h3>${esc(t)}</h3><p>${esc(d)}</p>
      <div hidden id="al-${id}" data-lightbox>${photos.map((k) => `<a href="${imgSrc(k, 1280)}" data-alt="${esc(t)}"></a>`).join('')}</div>
    </article>`;
  }).join('');
  const body = `${pageHero({ crumbs: cr, kicker: 'Галерея', title: 'Фото <span class="accent">та відео</span>', lead: 'Тренування, випускники та події школи. Більше відео — на нашому YouTube-каналі та в Instagram.', media: 'banners/media', ctas: btn('YouTube', { href: site.socials[3].href, attrs: 'target="_blank" rel="noopener"', cls: 'btn--lg', icon: 'youtube' }) + btn('Instagram', { href: site.socials[0].href, attrs: 'target="_blank" rel="noopener"', cls: 'btn--lg btn--outline-light', icon: 'instagram' }) })}
<section class="section"><div class="container"><div class="albums">${html}</div></div></section>
${ctaBand()}`;
  return layout({ title: 'Фото та відео автошколи й мотошколи REGA у Львові', desc: 'Фото з тренувань автошколи та мотошколи REGA: випускники, мототренування, тренінг з паркування, драйвові суботи на майданчику біля «Арени Львів».', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- News ---------------- */
const newsCard = (n) => `<article class="news-card reveal"><div class="news-card__img">${img(n.img, { alt: '', sizes: '(min-width: 1000px) 33vw, (min-width: 640px) 50vw, 100vw' })}</div><time datetime="${n.iso}">${dateUa(n.iso)}</time><h3><a href="${url('news/' + n.slug)}">${esc(n.title)}</a></h3><p>${esc(excerpt(n))}</p></article>`;
export const newsCards = (count = 3) => news.slice(0, count).map(newsCard).join('');

export function newsPage() {
  const cr = [['Головна', ''], ['Новини', 'news']];
  const body = `${pageHero({ crumbs: cr, kicker: 'Новини школи', title: 'Новини <span class="accent">REGA</span>', lead: 'Події автошколи та мотошколи, історії випускників і корисні поради.', media: 'banners/news' })}
<section class="section"><div class="container"><div class="news-grid">${news.map(newsCard).join('')}</div></div></section>
${ctaBand()}`;
  return layout({ title: 'Новини автошколи REGA у Львові', desc: 'Новини автошколи та мотошколи REGA: Карпатське кільце, відкриття мотосезону, Gymkhana 2026, іспити з першої спроби, поради з безпеки.', body, jsonld: [breadcrumbLd(cr)] });
}

export function articlePage(n) {
  const cr = [['Головна', ''], ['Новини', 'news'], [n.title, 'news/' + n.slug]];
  const others = news.filter((x) => x.slug !== n.slug).slice(0, 4);
  const body = `<section class="phero phero--simple" data-mbar-after><div class="container phero__grid"><div>${crumbs2(cr)}${tagbar(`${dateUa(n.iso)}`)}<h1 class="h1" style="font-size:clamp(2rem,1.3rem + 3vw,3.6rem)">${esc(n.title)}</h1></div></div></section>
<section class="section"><div class="container article-wrap">
  <article class="article">${img(n.img, { alt: n.title, cls: 'article__img', sizes: '(min-width: 1024px) 760px, 100vw', eager: true })}<div class="prose">${n.body}</div>
    <p style="margin-top:40px">${linkArrow('← Усі новини', url('news'))}</p></article>
  <aside class="stack-m">
    ${leadForm({ title: 'Хочете так само?', sub: 'Запишіться на безкоштовний пробний урок — визначимо рівень і підберемо програму.' })}
    <div><h2 class="h4" style="margin-bottom:16px">Інші новини</h2><div class="stack-m">${others.map((o) => `<a href="${url('news/' + o.slug)}" style="display:block;text-decoration:none"><time class="small muted">${dateUa(o.iso)}</time><div style="font-weight:600;line-height:1.35">${esc(o.title)}</div></a>`).join('')}</div></div>
  </aside>
</div></section>`;
  const ld = { '@context': 'https://schema.org', '@type': 'NewsArticle', headline: n.title, datePublished: n.iso, image: `${site.url}/assets/img/${n.img}-662.webp`, publisher: { '@type': 'Organization', name: 'REGA' } };
  return layout({ title: `${n.title} | Новини REGA`, desc: excerpt(n, 155), body, jsonld: [ld, breadcrumbLd(cr)] });
}
import { crumbs as crumbs2 } from '../ui.mjs';

/* ---------------- Polls ---------------- */
export function pollsPage() {
  const cr = [['Головна', ''], ['Опитування', 'polls_archive']];
  const rows = [['Чудово', 501, 9.89], ['Добре', 904, 17.84], ['Задовільно', 918, 18.11], ['Погано', 782, 15.43], ['Не маю досвіду', 1963, 38.73]];
  const body = `${pageHero({ crumbs: cr, kicker: 'Архів опитувань', title: 'Як ви оцінюєте свої навички керування?', lead: 'Результати завершеного опитування відвідувачів сайту. Усього голосів: 5 068.', simple: true })}
<section class="section"><div class="container"><div class="poll">${rows.map(([t, n, p]) => `<div class="poll__row"><div><span>${t}</span><span>${n} · ${String(p).replace('.', ',')}%</span></div><div class="poll__bar"><span style="width:${p}%"></span></div></div>`).join('')}</div>
<div class="callout" style="margin-top:48px"><div><h3 class="h3">Не впевнені у своїх навичках?</h3><p>На безкоштовному пробному уроці визначимо ваш реальний рівень і запропонуємо програму.</p></div>${btn('Записатися', { book: 'free_lesson' })}</div></div></section>`;
  return layout({ title: 'Архів опитувань | REGA', desc: 'Результати опитування відвідувачів сайту REGA: як ви оцінюєте свої навички керування автомобілем.', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- Contacts ---------------- */
export function contactsPage() {
  const cr = [['Головна', ''], ['Контакти', 'contacts']];
  const hours = (rows) => `<table class="hours"><tbody>${rows.map(([d, t]) => `<tr><th scope="row">${d}</th><td>${t}</td></tr>`).join('')}</tbody></table>`;
  const body = `${pageHero({ crumbs: cr, kicker: 'REGA. Drivers & Bikers School', title: 'Контакти', lead: 'Телефонуйте, пишіть або залиште заявку — адміністратор відповість на питання та запише на заняття.', simple: true, ctas: btn(site.phones[0].label, { href: site.phones[0].href, cls: 'btn--lg', icon: 'phone' }) + btn('Залишити заявку', { book: 'consult', cls: 'btn--lg btn--outline-light', icon: null }) })}
<section class="section">
  <div class="container">
    <div class="contact-grid">
      <div class="ccard reveal"><span class="ccard__icon">${icon('phone')}</span><h2>Телефони</h2>${site.phones.map((p) => `<a class="big" href="${p.href}">${p.label}</a>`).join('')}<a href="${site.landline.href}">${site.landline.label}</a><a href="mailto:${site.email}">${site.email}</a></div>
      <div class="ccard reveal" data-delay="1"><span class="ccard__icon">${icon('clock')}</span><h2>Графік роботи</h2><p class="small muted mb-0"><strong>Адміністрація</strong></p>${hours(site.hours.admin)}<p class="small muted mb-0" style="margin-top:8px"><strong>Тренерський склад</strong></p>${hours(site.hours.trainers)}</div>
      <div class="ccard reveal" data-delay="2"><span class="ccard__icon">${icon('pin')}</span><h2>Майданчики</h2>${site.grounds.map((g) => `<div><strong>${esc(g.address)}</strong><div class="small muted">${esc(g.note)} · GPS: ${esc(g.gps)}</div><a class="link-arrow" style="margin-top:6px;font-size:.85rem" href="https://www.google.com/maps/search/?api=1&query=${g.lat},${g.lng}" target="_blank" rel="noopener">Прокласти маршрут${icon('arrow')}</a></div>`).join('')}</div>
    </div>
    <div class="flex-between reveal" style="margin-top:32px;align-items:center;padding:24px 28px;border:1px solid var(--line);border-radius:var(--r-l)"><strong>Слідкуйте за нами</strong><div class="socials">${site.socials.map((s) => `<a href="${s.href}" target="_blank" rel="noopener" aria-label="${s.label}">${icon(s.id)}</a>`).join('')}</div></div>
  </div>
</section>
${locationsBlock()}
<section class="section" id="feedback">
  <div class="container duo">
    <div class="reveal" style="align-self:center">${sectionHead({ kicker: 'Зворотний зв’язок', title: 'Напишіть нам', lead: 'Залиште запитання чи відгук про нашу роботу. Якщо ви поставили запитання — адміністратор незабаром з вами зв’яжеться.' })}</div>
    <div class="reveal" data-delay="1">${leadForm({ title: 'Повідомлення', course: 'consult', message: true, messageLabel: 'Ваше запитання або відгук', submit: 'Надіслати', sub: 'Відповімо в робочий час адміністрації.' })}</div>
  </div>
</section>`;
  return layout({ title: 'Контакти автошколи REGA у Львові — телефони, адреси, графік', desc: 'REGA: 098 444 12 40, 097 95 68 617, rega.drivingschool@gmail.com. Майданчики: вул. Стрийська, 199 (Арена Львів), вул. Єрошенка, 28. Старт практики з 10 точок Львова.', body, jsonld: [breadcrumbLd(cr)] });
}

/* ---------------- 404 & redirects ---------------- */
export function notFoundPage() {
  const body = `<section class="phero phero--simple" data-mbar-after><div class="container phero__grid" style="padding-block:120px"><div>${tagbar('Помилка 404')}<h1 class="h1" style="margin:20px 0">Схоже, ви <span class="accent">з’їхали з маршруту</span></h1><p class="lead">Сторінку не знайдено. Поверніться на головну або оберіть курс.</p><div class="phero__ctas">${btn('На головну', { href: url(''), cls: 'btn--lg' })}${btn('Всі курси', { href: url('courses'), cls: 'btn--lg btn--outline-light', icon: null })}</div></div></div></section>`;
  return layout({ title: 'Сторінку не знайдено | REGA', desc: 'Сторінку не знайдено.', body, noindex: true, canonical: '' });
}

export function redirectPage(to, title) {
  return `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="canonical" href="${site.url}/${to}"><meta http-equiv="refresh" content="0; url=${url(to.replace(/#.*$/, ''))}${to.includes('#') ? '#' + to.split('#')[1] : ''}"><meta name="robots" content="noindex"></head><body><p><a href="${url(to.replace(/#.*$/, ''))}">${esc(title)}</a></p></body></html>`;
}

export { ctx };
