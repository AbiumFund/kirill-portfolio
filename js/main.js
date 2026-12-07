/* =========================================================
   KA.dev — интерактив. Чистый JavaScript, без библиотек.
   ========================================================= */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const isTouch = matchMedia('(hover: none)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Загрузочный экран ---------- */
  document.body.classList.add('loading');
  const bootLines = [
    '> init kernel ............ ok',
    '> load modules: html css js',
    '> compiling shaders ...... ok',
    '> spawning particles ..... ok',
    '> connecting to ГУАП ..... ok',
    '> welcome, visitor.'
  ];
  const log = $('#bootLog'), bar = $('#bootBar');
  let bi = 0;
  const boot = setInterval(() => {
    if (bi < bootLines.length) {
      log.textContent += bootLines[bi] + '\n';
      bar.style.width = ((bi + 1) / bootLines.length) * 100 + '%';
      bi++;
    } else {
      clearInterval(boot);
      $('#preloader').classList.add('done');
      document.body.classList.remove('loading');
      startTyping();
    }
  }, reduced ? 10 : 190);

  /* ---------- 2. Фон: сеть частиц на Canvas ---------- */
  const cvs = $('#bg'), ctx = cvs.getContext('2d');
  let W, H, particles = [], mouse = { x: -999, y: -999 };
  const DPR = Math.min(devicePixelRatio || 1, 2);
  function resize() {
    W = innerWidth; H = innerHeight;
    cvs.width = W * DPR; cvs.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const count = Math.min(110, Math.floor((W * H) / 14000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      r: Math.random() * 1.6 + .4,
      hue: Math.random() < .5 ? 186 : (Math.random() < .5 ? 258 : 325)
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dxm = p.x - mouse.x, dym = p.y - mouse.y, dm = Math.hypot(dxm, dym);
      if (dm < 140) { p.x += dxm / dm * 1.2; p.y += dym / dm * 1.2; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue},100%,65%,.85)`; ctx.fill();
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 130) {
          ctx.strokeStyle = `hsla(${p.hue},100%,70%,${(1 - d / 130) * .22})`;
          ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    if (!reduced) requestAnimationFrame(draw);
  }
  resize(); draw();
  addEventListener('resize', resize);

  /* ---------- 3. Курсор-свечение ---------- */
  const glow = $('#cursorGlow');
  addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px';
  });

  /* ---------- 4. Печатающийся текст ---------- */
  const words = ['сайты, которые удивляют.', 'адаптивные интерфейсы.', 'интерактивную графику.', 'код с характером.'];
  function startTyping() {
    const el = $('#typed'); let w = 0, c = 0, del = false;
    (function tick() {
      const word = words[w];
      el.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(tick, 1600); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 35 : 75);
    })();
  }

  /* ---------- 5. Шапка, прогресс, кнопка «наверх» ---------- */
  const header = $('#header'), prog = $('#scrollProgress'), toTop = $('#toTop');
  function onScroll() {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', y > 20);
    prog.style.width = (y / max) * 100 + '%';
    toTop.classList.toggle('show', y > 700);
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- 6. Меню: плавная прокрутка + подсветка раздела ---------- */
  const nav = $('#nav'), burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id.length > 1 && $(id);
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + scrollY - (id === '#home' ? 0 : header.offsetHeight - 1);
    scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    history.replaceState(null, '', id);
    nav.classList.remove('open'); burger.classList.remove('open');
  }));
  const links = $$('.nav__link');
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['home', 'about', 'portfolio', 'contacts'].forEach(id => spy.observe($('#' + id)));

  /* ---------- 7. Появление при прокрутке + счётчики ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('visible');
      $$('.counter', en.target).forEach(countUp);
      io.unobserve(en.target);
    });
  }, { threshold: .12 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); });

  function countUp(el) {
    const to = +el.dataset.to, dur = 1800, t0 = performance.now();
    (function step(t) {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(to * e) + (k === 1 && to >= 1000 ? '+' : '');
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ---------- 8. 3D-наклон карточек и «магнитные» кнопки ---------- */
  if (!isTouch && !reduced) {
    $$('.tilt').forEach(card => {
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(800px) rotateY(${(x - .5) * 14}deg) rotateX(${(.5 - y) * 14}deg)`;
        card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
      });
      card.addEventListener('pointerleave', () => card.style.transform = '');
    });
    $$('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      btn.addEventListener('pointerleave', () => btn.style.transform = '');
    });
  }

  /* ---------- 9. Интерактивный терминал ---------- */
  const tBody = $('#termBody'), tInput = $('#termInput');
  const history_ = []; let hIdx = 0;
  const cmds = {
    help: () => 'Доступные команды:\n  about    — коротко обо мне\n  skills   — стек технологий\n  projects — список работ\n  contacts — как связаться\n  date     — текущая дата\n  matrix   — 🟩 сюрприз\n  clear    — очистить экран',
    about: () => 'Кирилл Абакумов, студент ГУАП.\nЛюблю фронтенд, анимации и аккуратный код.',
    skills: () => 'HTML5 ████████░░ 85%\nCSS3  ████████░░ 80%\nJS    ███████░░░ 70%\nPython██████░░░░ 60%\nFigma ██████░░░░ 65%',
    projects: () => { setTimeout(() => go('#portfolio'), 600); return 'Nebula Dashboard · Coffee App · Neural Viz · Orbit Landing · Pixel Runner\n→ перехожу к портфолио...'; },
    contacts: () => { setTimeout(() => go('#contacts'), 600); return 'tel: +7 (999) 123-45-67\nmail: example@mail.ru\n→ перехожу к контактам...'; },
    date: () => new Date().toLocaleString('ru-RU'),
    sudo: () => '<span class="t-err">Permission denied: хорошая попытка 😉</span>',
    matrix: () => { matrixRain(); return 'Wake up, Neo...'; },
    clear: () => { tBody.innerHTML = ''; return null; }
  };
  function go(id) { const t = $(id); scrollTo({ top: t.offsetTop - header.offsetHeight + 1, behavior: 'smooth' }); }
  function print(html, cls = '') {
    const d = document.createElement('div'); d.className = 't-line ' + cls; d.innerHTML = html;
    tBody.appendChild(d); tBody.scrollTop = tBody.scrollHeight;
  }
  const esc = s => s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  $('#termForm').addEventListener('submit', e => {
    e.preventDefault();
    const raw = tInput.value.trim(); if (!raw) return;
    history_.push(raw); hIdx = history_.length;
    print('<span class="t-cmd">❯ ' + esc(raw) + '</span>');
    const fn = cmds[raw.toLowerCase().split(' ')[0]];
    const out = fn ? fn() : `<span class="t-err">command not found: ${esc(raw)}</span> <span class="t-dim">(введите help)</span>`;
    if (out !== null) print(out);
    tInput.value = '';
  });
  tInput.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hIdx > 0) { tInput.value = history_[--hIdx]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hIdx = Math.min(history_.length, hIdx + 1); tInput.value = history_[hIdx] || ''; }
  });

  function matrixRain() {
    const c = document.createElement('canvas');
    Object.assign(c.style, { position: 'fixed', inset: 0, zIndex: 700, pointerEvents: 'none', transition: 'opacity 1s' });
    document.body.appendChild(c);
    const g = c.getContext('2d'); c.width = innerWidth; c.height = innerHeight;
    const cols = Math.floor(c.width / 16), drops = Array(cols).fill(0);
    const chars = 'アカサタナハマヤラワ01ГУАП<>{}';
    const id = setInterval(() => {
      g.fillStyle = 'rgba(5,6,13,.08)'; g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = '#2bff88'; g.font = '15px monospace';
      drops.forEach((y, i) => {
        g.fillText(chars[Math.floor(Math.random() * chars.length)], i * 16, y * 16);
        drops[i] = y * 16 > c.height && Math.random() > .975 ? 0 : y + 1;
      });
    }, 40);
    setTimeout(() => { c.style.opacity = 0; }, 3500);
    setTimeout(() => { clearInterval(id); c.remove(); }, 4600);
  }

  /* ---------- 10. Галерея: фильтр + лайтбокс ---------- */
  const items = $$('.g-item');
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.classList.toggle('active', b === btn));
    const f = btn.dataset.filter;
    items.forEach(it => it.classList.toggle('hidden', f !== 'all' && it.dataset.cat !== f));
  }));

  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let cur = 0;
  const visibleItems = () => items.filter(i => !i.classList.contains('hidden'));
  function openLb(i) {
    const list = visibleItems(); cur = (i + list.length) % list.length;
    const it = list[cur], img = $('img', it);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.innerHTML = $('figcaption', it).innerHTML.replace('</b><span>', '</b> — <span>');
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
  }
  const closeLb = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
  items.forEach(it => {
    it.tabIndex = 0;
    it.addEventListener('click', () => openLb(visibleItems().indexOf(it)));
    it.addEventListener('keydown', e => { if (e.key === 'Enter') openLb(visibleItems().indexOf(it)); });
  });
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', () => openLb(cur - 1));
  $('#lbNext').addEventListener('click', () => openLb(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') openLb(cur - 1);
    if (e.key === 'ArrowRight') openLb(cur + 1);
  });
  // свайпы в лайтбоксе на телефоне
  let sx = 0;
  lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) openLb(cur + (dx < 0 ? 1 : -1)); });

  /* ---------- 11. Форма обратной связи + валидация ---------- */
  const form = $('#contactForm');
  const rules = {
    name: v => v.trim().length >= 2 || 'Введите имя (минимум 2 символа)',
    email: v => {
      if (!v.includes('@')) return 'Email должен содержать символ «@»';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Проверьте формат: name@domain.ru';
    },
    message: v => v.trim().length >= 10 || 'Сообщение слишком короткое (минимум 10 символов)'
  };
  function validate(field) {
    const res = rules[field.name](field.value), wrap = field.parentElement;
    const ok = res === true;
    wrap.classList.toggle('invalid', !ok); wrap.classList.toggle('valid', ok);
    $('.error', wrap).textContent = ok ? '' : res;
    return ok;
  }
  $$('input, textarea', form).forEach(f => {
    f.addEventListener('blur', () => f.value && validate(f));
    f.addEventListener('input', () => f.parentElement.classList.contains('invalid') && validate(f));
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = $$('input, textarea', form);
    const allOk = fields.map(validate).every(Boolean);
    if (!allOk) { fields.find(f => f.parentElement.classList.contains('invalid')).focus(); return; }
    const el = form.elements, name = el.name.value.trim();
    // Без серверной части: открываем почтовый клиент с заполненным письмом.
    const body = encodeURIComponent(`${el.message.value}\n\n— ${name}, ${el.email.value}`);
    toast(`✔ Спасибо, ${esc(name)}! Сообщение готово к отправке.`);
    setTimeout(() => { location.href = `mailto:example@mail.ru?subject=${encodeURIComponent('Сообщение с сайта')}&body=${body}`; }, 900);
    form.reset(); fields.forEach(f => f.parentElement.classList.remove('valid'));
  });

  function toast(html) {
    const t = $('#toast'); t.innerHTML = html; t.classList.add('show');
    clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 3500);
  }

  /* ---------- 12. Год в футере ---------- */
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Пасхалка: код Konami ---------- */
  const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  let kp = 0;
  addEventListener('keydown', e => {
    kp = e.key === konami[kp] ? kp + 1 : 0;
    if (kp === konami.length) { kp = 0; matrixRain(); toast('🎮 Konami code activated!'); }
  });
})();
