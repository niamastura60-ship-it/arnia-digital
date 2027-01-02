/* ------------------------------------------------------------------
   site.js : the showroom. Text comes from site.config.js.
   ------------------------------------------------------------------ */
(function () {
  'use strict';
  const S = window.SITE, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s)), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  $$('[data-s]').forEach(e => { e.textContent = S[e.dataset.s] || ''; }); document.title = S.brand;
  const bride = $('#in-bride'), groom = $('#in-groom'); bride.value = S.bride; groom.value = S.groom;
  const now = () => ({ bride: bride.value.trim() || S.bride, groom: groom.value.trim() || S.groom });
  const number = String(S.whatsapp || '').replace(/\D/g, '').replace(/^0(?=1\d{8,9}$)/, '60');

  /* ---------- three doors ---------- */
  const doors = S.designs.map(d => {
    const b = el('button', 'door'); b.type = 'button'; b.dataset.id = d.id; b.setAttribute('aria-label', `Buka kad ${d.name}, ${d.style}`);
    const v = el('video'); v.muted = true; v.playsInline = true; v.preload = reduced ? 'none' : 'auto'; v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.tabIndex = -1; v.setAttribute('aria-hidden', 'true'); if (!reduced) v.src = d.clip;
    const still = el('img', 'still'); still.alt = ''; still.src = d.poster; const plate = el('span', 'plate'), nm = el('span', 'nm'), inner = el('span'); nm.append(inner); plate.append(nm, el('span', 'st', d.style)); b.append(v, still, plate); b.addEventListener('click', () => open(d)); $('#doors').append(b); return { d, b, v, still, nm, inner };
  });
  /* names are set as large as the plate allows; a long name may take two lines if that makes it easier to read */
  const split = x => { const w = x.split(/\s+/); return w.length > 1 && x.length > 9 ? [w.slice(0, -1).join(' '), w[w.length - 1]] : [x]; };
  function write() { fit(); }
  function fit() {
    const n = now(), A = [n.bride], B = ['& ' + n.groom], ways = [[A, B], [split(n.bride), B], [A, split('& ' + n.groom)], [split(n.bride), split('& ' + n.groom)]];
    doors.forEach(o => { const set = way => { o.inner.replaceChildren(...way[0].concat(way[1]).map(x => el('b', '', x))); o.inner.style.fontSize = '30px'; return Math.min((o.nm.clientWidth - 6) / (o.inner.offsetWidth || 1), o.nm.clientHeight / (o.inner.offsetHeight || 1)); };
      let best = ways[0], k = 0; ways.forEach(w => { const v = set(w); if (v > k * 1.08) { k = v; best = w; } }); set(best); o.inner.style.fontSize = (30 * Math.min(k, 1.75)).toFixed(1) + 'px'; });
  }
  [bride, groom].forEach(i => i.addEventListener('input', write)); $('#names').addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
  write(); document.fonts && document.fonts.ready.then(fit); document.fonts && Promise.all(['30px "Great Vibes"', '30px Parisienne', '600 30px "Bodoni Moda"'].map(f => document.fonts.load(f))).then(fit); addEventListener('resize', fit);

  /* the doors open one after another, rest on the view, then close again */
  let busy = false;
  if (!reduced) {
    const play = o => { if (!o.seen || busy) { o.wait = true; return; } o.wait = false; const p = o.v.play(); if (p) p.then(() => o.b.classList.add('is-live')).catch(() => {}); };
    const io = new IntersectionObserver(es => es.forEach(e => { const o = doors.find(x => x.b === e.target); o.seen = e.isIntersecting; if (!o.seen) o.v.pause(); else if (!o.v.ended && (o.wait || o.b.classList.contains('is-live'))) play(o); }), { threshold: .45 });
    doors.forEach((o, i) => { io.observe(o.b); o.v.addEventListener('ended', () => { setTimeout(() => { o.b.classList.remove('is-live'); setTimeout(() => { o.v.currentTime = 0; setTimeout(() => play(o), 1400); }, 950); }, 2200); }); setTimeout(() => play(o), 500 + i * 900); });
  }

  /* ---------- a band for each design ---------- */
  S.designs.forEach(d => {
    const s = el('section', 'band'); s.dataset.id = d.id; s.id = d.id; const c = el('div', 'copy'); c.append(el('h2', '', d.name), el('p', 'style', d.style), el('p', 'about', d.about)); const ul = el('ul'); d.points.forEach(x => ul.append(el('li', '', x))); c.append(ul);
    const a = el('div', 'acts'), b = el('button', 'btn', 'Buka kad ini'); b.type = 'button'; b.addEventListener('click', () => open(d)); a.append(b);
    if (number) { const w = el('a', 'btn ghost', 'Tempah di WhatsApp'); w.target = '_blank'; w.rel = 'noopener'; const link = () => { const n = now(); w.href = `https://wa.me/${number}?text=${encodeURIComponent(`Salam, saya berminat dengan kad ${d.name} (${d.style}) untuk ${n.bride} & ${n.groom}.`)}`; }; link(); [bride, groom].forEach(i => i.addEventListener('input', link)); a.append(w); }
    c.append(a); const t = el('div', 'trio'); d.scenes.forEach((src, i) => { const im = el('img'); im.src = src; im.loading = 'lazy'; im.decoding = 'async'; im.alt = i ? '' : `Paparan kad ${d.name}`; t.append(im); }); s.append(c, t); $('#bands').append(s);
  });
  S.includes.forEach(([k, v]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', v)); $('#includes').append(d); });

  /* each band moves in the manner of its own design */
  if (!reduced && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    const T = id => { const t = `.band[data-id=${id}] .trio`; return { t, im: $$(t + ' img') }; }, st = (t, x) => Object.assign({ trigger: t, start: 'top 96%', end: 'top 46%', scrub: .5 }, x);
    const r = T('royal'); gsap.timeline({ scrollTrigger: st(r.t) }).from(r.im[0], { z: -900, opacity: 0, ease: 'power2.out', duration: 1 }, 0).from(r.im[1], { rotateY: 88, transformOrigin: '100% 50%', duration: 1, ease: 'power1.out' }, .3).from(r.im[2], { rotateY: -88, transformOrigin: '0% 50%', duration: 1, ease: 'power1.out' }, .3);
    const g = T('garden'); gsap.timeline({ scrollTrigger: st(g.t) }).from(g.im, { y: i => 260 + i * 90, rotation: i => [-3, -20, 20][i], transformOrigin: '50% 130%', duration: 1, stagger: .12, ease: 'power2.out' }, 0);
    const m = T('modern'); gsap.fromTo(m.im, { x: () => innerWidth * .9 }, { x: 0, stagger: .12, ease: 'power2.out', scrollTrigger: st(m.t) });
    $$('.trio').forEach(t => gsap.to(t, { yPercent: -7, ease: 'none', scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true } }));
  }

  /* ---------- the full card opens over the page, with the names typed above ---------- */
  const viewer = $('#viewer'), frame = $('#frame'); let back = null;
  function open(d) {
    back = document.activeElement; busy = true; doors.forEach(o => { if (!o.v.paused) { o.v.pause(); o.wait = true; } });
    const n = now(), f = document.createElement('iframe'); f.title = `Kad ${d.name}`; f.allow = 'autoplay'; f.name = 'kad:' + encodeURIComponent(JSON.stringify(n)); f.src = d.folder + 'index.html'; frame.replaceChildren(f);
    $('#v-name').replaceChildren(d.name, el('i', '', `, ${d.style}`)); viewer.hidden = false; document.documentElement.style.overflow = 'hidden'; $('#close').focus({ preventScroll: true });
  }
  function close() { frame.replaceChildren(); viewer.hidden = true; document.documentElement.style.overflow = ''; busy = false; doors.forEach(o => { if (o.wait && o.seen) { o.wait = false; const p = o.v.play(); if (p) p.catch(() => {}); } }); back && back.focus({ preventScroll: true }); }
  $('#close').addEventListener('click', close); addEventListener('keydown', e => { if (e.key === 'Escape' && !viewer.hidden) close(); });
  $('#size').addEventListener('click', e => { const on = viewer.classList.toggle('is-full'); e.currentTarget.setAttribute('aria-pressed', String(on)); e.currentTarget.textContent = on ? 'Saiz telefon' : 'Skrin penuh'; });
})();
