# REGA. Drivers & Bikers School: сайт

Редизайн сайту автошколи та мотошколи REGA (Львів). Сайт статичний: HTML, CSS і трохи JavaScript без фреймворків.
Готові файли лежать у `docs/`, тому їх можна віддавати з GitHub Pages або з будь-якого хостингу.

## Структура

```
src/
  data.mjs        контакти, курси, ціни, автопарк, відгуки, знижки, FAQ (єдине джерело контенту)
  news.json       новини
  lib.mjs, ui.mjs спільні компоненти (шапка, меню, картки, форми, модальне вікно, футер)
  pages/          шаблони сторінок (головна, сторінка курсу, інші)
  css/main.css    дизайн-система: токени кольорів, типографіка, компоненти
  js/main.js      меню, форми заявок, маска телефону, акції з таймером, фільтри, галерея
  fonts/          Fira Sans Extra Condensed + Onest (woff2, кирилиця + латиниця)
assets-src/       вихідні фото (банери, контент, фото, логотип)
scripts/
  images.py       оптимізація фото → WebP у кількох розмірах + manifest.json
  build.mjs       генерація сторінок у docs/ (sitemap.xml, robots.txt, 404)
docs/             зібраний сайт
```

## Збірка

Потрібні Node.js 18+ і Python 3 з Pillow (`pip install pillow`).

```bash
npm run images   # лише після зміни фото в assets-src/
npm run build    # генерує docs/
npm run serve    # http://localhost:8080
```

Оригінали фото з альбомів (`assets-src/albums/`, ~42 МБ) не додані в репозиторій. Їхні оптимізовані версії вже лежать у `docs/assets/img/albums/`, і `images.py` їх зберігає.

## Що потрібно налаштувати перед запуском

Усі налаштування є в `src/data.mjs` → `site`.

1. **Прийом заявок: `leadEndpoint`.** Зараз порожній. Без нього форма відкриває поштовий клієнт відвідувача з готовим листом на `rega.drivingschool@gmail.com`. Щоб заявки надходили напряму, вкажіть URL, який приймає `POST` з JSON. Підійде, наприклад, Google Apps Script, Formspree, Make/Zapier або ваша CRM. Поля запиту: `name`, `phone`, `course`, `course_title`, `message`, `page`, `sent_at`.
2. **Аналітика: `analytics.ga4`, `analytics.metaPixel`.** На старому сайті були GA4 `G-WFYCESGY6H` і Meta Pixel `1294653105477966`. Вставте ID, якщо вони актуальні. Подія `generate_lead` / `Lead` надсилається після успішної заявки.
3. **Ціни й акції.** Ціни задані в `courses[].price.rows`. Для акції `promo.until: 'YYYY-MM-DD'`: після цієї дати сайт сам приховує банер акції і показує базову ціну замість знижкової. Дату в підписі «Актуально до…» задає `pricesValidUntil`.

Після змін виконайте `npm run build`.

## Публікація

- **GitHub Pages:** workflow `.github/workflows/static.yml` публікує папку `docs/` при кожному пуші (Settings → Pages → Source: GitHub Actions). Для власного домену додайте `docs/CNAME` з `www.rega.lviv.ua`.
- **Будь-який хостинг:** скопіюйте вміст `docs/` у корінь сайту.
- Якщо сайт відкривається з підпапки (наприклад, `https://user.github.io/rega/`), збирайте так: `SITE_BASE=/rega/ npm run build`. Інакше на сторінці 404 не підтягнуться стилі.

URL сторінок збігаються зі старим сайтом (`/start-level/`, `/professional_courses/`, `/contacts/` тощо), тож посилання з пошуку та соцмереж залишаться робочими. Сторінка `/achievement/` перенаправляє на `/about/#results`.
