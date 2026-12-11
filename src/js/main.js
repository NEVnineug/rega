/* REGA — site interactions. No dependencies. */
(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const CFG = window.REGA || {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- header shadow ---------- */
  const header = $('.header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- desktop dropdowns (click + keyboard) ---------- */
  const navItems = $$('.nav__item[data-drop]');
  const closeDrops = (except) => navItems.forEach((it) => {
    if (it !== except) { it.classList.remove('is-open'); const b = $('.nav__link', it); b && b.setAttribute('aria-expanded', 'false'); }
  });
  navItems.forEach((item) => {
    const btn = $('.nav__link', item);
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const open = !item.classList.contains('is-open');
      closeDrops(item);
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) { item.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.nav__item')) closeDrops(); });

  /* ---------- focus trap helper ---------- */
  const focusables = (root) => $$('a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])', root).filter((el) => el.offsetParent !== null);
  const trap = (root, e) => {
    if (e.key !== 'Tab') return;
    const f = focusables(root); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  /* ---------- mobile drawer ---------- */
  const drawer = $('#drawer');
  let lastFocus = null;
  const openDrawer = () => {
    lastFocus = document.activeElement;
    drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    $('.burger').setAttribute('aria-expanded', 'true');
    setTimeout(() => $('.drawer__close', drawer).focus(), 50);
  };
  const closeDrawer = () => {
    drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    $('.burger').setAttribute('aria-expanded', 'false');
    lastFocus && lastFocus.focus();
  };
  if (drawer) {
    $('.burger').addEventListener('click', openDrawer);
    $$('[data-drawer-close]', drawer).forEach((b) => b.addEventListener('click', closeDrawer));
    drawer.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDrawer(); trap($('.drawer__panel', drawer), e); });
    $$('a', drawer).forEach((a) => a.addEventListener('click', () => { if (!a.hasAttribute('data-book')) closeDrawer(); }));
  }

  /* ---------- booking modal ---------- */
  const modal = $('#book-modal');
  const openModal = (course, title) => {
    if (!modal) return;
    if (drawer && drawer.classList.contains('is-open')) { drawer.classList.remove('is-open'); drawer.setAttribute('aria-hidden', 'true'); }
    lastFocus = document.activeElement;
    const card = $('.form-card', modal);
    card.classList.remove('is-sent');
    const sel = $('select[name="course"]', modal);
    if (sel && course) {
      const opt = $$('option', sel).find((o) => o.value === course);
      if (opt) sel.value = course;
    }
    if (title) $('.form-card__title', modal).textContent = title;
    else $('.form-card__title', modal).textContent = $('.form-card__title', modal).dataset.default;
    modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    setTimeout(() => { const i = $('input[name="name"]', modal); i && i.focus(); }, 80);
  };
  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    lastFocus && lastFocus.focus();
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-book]');
    if (t) { e.preventDefault(); openModal(t.dataset.book, t.dataset.bookTitle); }
  });
  if (modal) {
    $$('[data-modal-close]', modal).forEach((b) => b.addEventListener('click', closeModal));
    modal.addEventListener('keydown', (e) => trap($('.modal__dialog', modal), e));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });
  }

  /* ---------- phone mask (+380 XX XXX XX XX) ---------- */
  const fmtPhone = (v) => {
    let d = v.replace(/\D/g, '');
    if (d.startsWith('380')) d = d.slice(3);
    else if (d.startsWith('80')) d = d.slice(2);
    else if (d.startsWith('0')) d = d.slice(1);
    if (d.startsWith('0')) d = d.slice(1); // local format typed after the +380 prefix
    d = d.slice(0, 9);
    let out = '+380';
    if (d.length) out += ' ' + d.slice(0, 2);
    if (d.length > 2) out += ' ' + d.slice(2, 5);
    if (d.length > 5) out += ' ' + d.slice(5, 7);
    if (d.length > 7) out += ' ' + d.slice(7, 9);
    return out;
  };
  $$('input[type="tel"]').forEach((inp) => {
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+380 '; });
    inp.addEventListener('blur', () => { if (inp.value.replace(/\D/g, '').length <= 3) inp.value = ''; });
    inp.addEventListener('input', () => {
      const pos = inp.selectionStart, before = inp.value.length;
      inp.value = fmtPhone(inp.value);
      const diff = inp.value.length - before;
      try { inp.setSelectionRange(pos + diff, pos + diff); } catch (_) { /* noop */ }
    });
  });

  /* ---------- lead forms ---------- */
  const setInvalid = (field, bad) => field && field.classList.toggle('is-invalid', bad);
  const validate = (form) => {
    let ok = true;
    const name = form.elements.name, phone = form.elements.phone;
    if (name) { const bad = name.value.trim().length < 2; setInvalid(name.closest('.field'), bad); ok = ok && !bad; }
    if (phone) { const bad = phone.value.replace(/\D/g, '').length !== 12; setInvalid(phone.closest('.field'), bad); ok = ok && !bad; }
    if (!ok) { const f = $('.is-invalid input, .is-invalid select', form); f && f.focus(); }
    return ok;
  };
  $$('form[data-lead]').forEach((form) => {
    $$('input, select, textarea', form).forEach((el) => el.addEventListener('input', () => setInvalid(el.closest('.field'), false)));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.elements.website && form.elements.website.value) return; // honeypot
      if (!validate(form)) return;
      const card = form.closest('.form-card');
      const btn = $('button[type="submit"]', form);
      const data = Object.fromEntries(new FormData(form).entries());
      delete data.website;
      const sel = form.elements.course;
      data.course_title = sel && sel.selectedOptions[0] ? sel.selectedOptions[0].text : '';
      data.page = location.href;
      data.sent_at = new Date().toISOString();
      btn.classList.add('is-loading');
      let sent = false;
      if (CFG.leadEndpoint) {
        try {
          const r = await fetch(CFG.leadEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
          sent = r.ok;
        } catch (_) { sent = false; }
      }
      btn.classList.remove('is-loading');
      if (!sent) {
        // Fallback without backend: hand the request to the user's mail client.
        const body = [
          `Ім'я: ${data.name}`, `Телефон: ${data.phone}`,
          data.course_title ? `Курс: ${data.course_title}` : '',
          data.car ? `Авто: ${data.car}` : '', data.message ? `Повідомлення: ${data.message}` : '',
          `Сторінка: ${data.page}`,
        ].filter(Boolean).join('\n');
        const subj = `Заявка з сайту — ${data.course_title || 'консультація'}`;
        window.location.href = `mailto:${CFG.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
        const s = $('.form__success p', card);
        if (s && s.dataset.fallback) s.innerHTML = s.dataset.fallback;
      }
      card.classList.add('is-sent');
      form.reset();
      const ok = $('.form__success', card);
      if (ok) { ok.setAttribute('tabindex', '-1'); ok.focus({ preventScroll: true }); }
      if (window.gtag) window.gtag('event', 'generate_lead', { course: data.course });
      if (window.fbq) window.fbq('track', 'Lead');
    });
  });

  /* ---------- time-limited promos ---------- */
  const today = new Date();
  $$('[data-until]').forEach((el) => {
    const until = new Date(el.dataset.until + 'T23:59:59');
    if (today > until) {
      if (el.matches('[data-promo]')) el.classList.add('is-expired');
      // price: show regular price only
      $$('s', el).forEach((s) => {
        const strong = s.nextElementSibling;
        if (strong) { strong.textContent = /грн/.test(s.textContent) ? s.textContent : s.textContent + '\u00a0грн'; strong.classList.remove('is-sale'); }
        s.remove();
      });
      $$('.price-badge', el).forEach((b) => b.remove());
    }
  });
  $$('[data-countdown]').forEach((el) => {
    const until = new Date(el.dataset.countdown + 'T23:59:59');
    const parts = $$('[data-u]', el);
    const tick = () => {
      let ms = until - new Date();
      if (ms <= 0) { const host = el.closest('[data-promo]'); host && host.classList.add('is-expired'); return; }
      const d = Math.floor(ms / 864e5); ms -= d * 864e5;
      const h = Math.floor(ms / 36e5); ms -= h * 36e5;
      const m = Math.floor(ms / 6e4);
      const vals = { d, h, m };
      parts.forEach((p) => { p.firstChild.nodeValue = String(vals[p.dataset.u]).padStart(2, '0'); });
    };
    tick(); setInterval(tick, 30000);
  });

  /* ---------- path picker (tabs) ---------- */
  $$('[data-picker]').forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute('aria-controls'));
        p.hidden = !on; p.classList.toggle('is-in', on);
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') select(tabs[(i + 1) % tabs.length], true);
        if (e.key === 'ArrowLeft') select(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
  });

  /* ---------- reveal on scroll ---------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((r) => io.observe(r));
  } else reveals.forEach((r) => r.classList.add('is-in'));

  /* ---------- mobile sticky bar ---------- */
  const mbar = $('.mbar');
  if (mbar) {
    const trigger = $('[data-mbar-after]') || $('main > :first-child');
    const upd = () => {
      const r = trigger.getBoundingClientRect();
      const nearEnd = window.innerHeight + window.scrollY > document.body.scrollHeight - 40;
      mbar.classList.toggle('is-visible', r.bottom < 0 && !nearEnd);
    };
    window.addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- map facade ---------- */
  $$('[data-map]').forEach((btn) => btn.addEventListener('click', () => {
    const box = btn.closest('.map');
    const f = document.createElement('iframe');
    f.src = btn.dataset.map; f.title = 'Карта: тренувальний майданчик REGA'; f.loading = 'lazy';
    f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
    box.appendChild(f); $('.map__facade', box).remove();
  }));

  /* ---------- horizontal scrollers ---------- */
  $$('[data-scroller]').forEach((nav) => {
    const track = document.getElementById(nav.dataset.scroller);
    const step = () => (track.firstElementChild ? track.firstElementChild.getBoundingClientRect().width + 16 : 320);
    $('[data-dir="prev"]', nav).addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('[data-dir="next"]', nav).addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  });
  $$('.review').forEach((r) => {
    const t = $('.review__text', r), b = $('.review__more', r);
    if (!b) return;
    requestAnimationFrame(() => { if (t.scrollHeight <= t.clientHeight + 2) b.remove(); });
    b.addEventListener('click', () => { const ex = r.classList.toggle('is-expanded'); b.textContent = ex ? 'Згорнути' : 'Читати повністю'; b.setAttribute('aria-expanded', String(ex)); });
  });

  /* ---------- fleet filter ---------- */
  $$('[data-filter-group]').forEach((group) => {
    const list = document.getElementById(group.dataset.filterGroup);
    const chips = $$('.chip', group);
    chips.forEach((c) => c.addEventListener('click', () => {
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      const f = c.dataset.filter;
      $$('[data-tags]', list).forEach((it) => { it.hidden = f !== 'all' && !it.dataset.tags.split(' ').includes(f); });
    }));
  });

  /* ---------- lightbox ---------- */
  const lb = $('#lightbox');
  if (lb) {
    const img = $('img', lb), count = $('.lightbox__count', lb);
    let set = [], idx = 0;
    const show = (i) => { idx = (i + set.length) % set.length; img.src = set[idx].href; img.alt = set[idx].dataset.alt || ''; count.textContent = `${idx + 1} / ${set.length}`; };
    const open = (links, i) => { set = links; lastFocus = document.activeElement; lb.classList.add('is-open'); document.body.classList.add('no-scroll'); show(i); $('.lightbox__close', lb).focus(); };
    const close = () => { lb.classList.remove('is-open'); document.body.classList.remove('no-scroll'); img.src = ''; lastFocus && lastFocus.focus(); };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-lightbox] a');
      if (!a) return;
      e.preventDefault();
      const links = $$('a', a.closest('[data-lightbox]'));
      open(links, links.indexOf(a));
    });
    $$('[data-album-open]').forEach((b) => b.addEventListener('click', () => {
      const g = document.getElementById(b.dataset.albumOpen);
      open($$('a', g), 0);
    }));
    $('.lightbox__close', lb).addEventListener('click', close);
    $('.lightbox__prev', lb).addEventListener('click', () => show(idx - 1));
    $('.lightbox__next', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
      trap(lb, e);
    });
    let sx = null;
    lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------- year ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
