/* ---------- UYGULAMA ---------- */
{
  const $ = (s) => document.querySelector(s);
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* --- Üç buket: yana kaydırınca sıradaki gelir --- */
  const BQ = [
    { kind: 'rose', name: 'Beyaz gül buketi' },
    { kind: 'lily', name: 'Beyaz zambak buketi' },
    { kind: 'mix', name: 'Karma buket' },
  ];
  const views = [];
  const getView = (i) => views[i] || (views[i] = Sahne.create(Buket.build(7, BQ[i].kind), Buket.butterfly(3 + i), { macro: i === 0 }));
  let bi = 0, view = getView(0), vs = 0, voff = 0; // vs: buketin başladığı an, voff: yerel zaman kayması
  const END = view.T.done;
  const ENTER = 4.4; // sonradan gelen buket, toplanıp açılmaya buradan başlar
  let tr = null; // geçiş: { to, dir, start, swapped }

  const cv = $('#cv'), ctx = cv.getContext('2d', { alpha: false });
  let W = 0, H = 0, fs = 8, cw = 5, chh = 8, dpr = 1;
  let t0 = performance.now() - (reduce ? END * 1000 : 0);
  let last = 0, raf = 0, finished = false;

  function size() {
    const r = cv.getBoundingClientRect();
    if (!r.width) return;
    W = r.width; H = r.height;
    dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = (W * dpr) | 0; cv.height = (H * dpr) | 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Telefonda yaklaşık 90, geniş ekranda en fazla 150 sütun
    const colsTarget = Math.max(108, Math.min(170, W / 4.4));
    cw = W / colsTarget; fs = cw / 0.6; chh = fs * 1.0;
    ctx.font = `700 ${fs.toFixed(2)}px Menlo, Consolas, "DejaVu Sans Mono", "Courier New", monospace`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  }
  new ResizeObserver(() => { size(); draw(now()); }).observe(cv);
  const now = () => (performance.now() - t0) / 1000;

  /* --- 360 derece çevirme: parmakla ya da fareyle sürükle --- */
  const user = { yaw: 0, pitch: 0, dx: 0 };
  let vel = 0, dragging = false, lastX = 0, lastY = 0, lastMove = 0, prevT = 0, touched = false;
  let g0 = null; // hareketin başı: hızlı yana kaydırma mı, yavaş çevirme mi
  cv.addEventListener('pointerdown', (e) => {
    dragging = true; touched = true; lastX = e.clientX; lastY = e.clientY; vel = 0;
    g0 = { x: e.clientX, y: e.clientY, at: performance.now(), yaw: user.yaw, pitch: user.pitch };
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    document.body.classList.add('turned');
  });
  cv.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    const k = 5.2 / Math.max(260, W);
    user.yaw += dx * k; vel = dx * k * 30;
    user.pitch = Math.max(-0.35, Math.min(0.3, user.pitch + dy * k * 0.5));
    lastMove = performance.now();
  });
  const up = (e) => {
    dragging = false;
    if (performance.now() - lastMove > 90) vel = 0;
    if (!g0 || !e || e.type !== 'pointerup') { g0 = null; return; }
    const dx = e.clientX - g0.x, dy = e.clientY - g0.y, dt = performance.now() - g0.at;
    // Kısa ve hızlı bir yana kaydırma: buket değişir, çevirme geri alınır
    if (finished && dt < 380 && Math.abs(dx) > Math.max(46, W * 0.09) && Math.abs(dx) > Math.abs(dy) * 1.5) {
      user.yaw = g0.yaw; user.pitch = g0.pitch; vel = 0;
      go(dx < 0 ? 1 : -1);
    }
    g0 = null;
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  const navEl = $('#nav'), nameEl = $('#bname');
  function paintNav() {
    if (!navEl) return;
    nameEl.textContent = BQ[tr ? tr.to : bi].name;
    navEl.querySelectorAll('.dot').forEach((d, k) => d.classList.toggle('on', k === (tr ? tr.to : bi)));
  }
  function go(dir, to) {
    if (tr) return;
    const n = BQ.length;
    const target = to == null ? (bi + dir + n) % n : to;
    if (target === bi) return;
    if (dir == null || to != null) dir = target > bi ? 1 : -1;
    tr = { to: target, dir, start: now(), swapped: false };
    paintNav();
  }
  function step(t) {
    if (!tr) return;
    const OUT = 0.42, IN = 0.6, p = t - tr.start;
    const ease = (x) => x * x * (3 - 2 * x);
    if (p < OUT) { user.dx = -tr.dir * W * 0.85 * ease(p / OUT); return; }
    if (!tr.swapped) {
      tr.swapped = true; bi = tr.to; view = getView(bi);
      vs = t; voff = ENTER; user.yaw = 0; user.pitch = 0; vel = 0;
    }
    const q = Math.min(1, (p - OUT) / IN);
    user.dx = tr.dir * W * 0.85 * (1 - ease(q));
    if (q >= 1) { user.dx = 0; tr = null; paintNav(); }
  }
  if (navEl) {
    $('#pv').addEventListener('click', () => go(-1));
    $('#nx').addEventListener('click', () => go(1));
    navEl.querySelectorAll('.dot').forEach((d, k) => d.addEventListener('click', () => go(null, k)));
    addEventListener('keydown', (e) => {
      if (!finished || win.classList.contains('on')) return;
      if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
    });
    paintNav();
  }
  // Açıldıktan sonra diğer buketleri sessizce hazırla, geçiş takılmasın
  function warm() {
    // Safari'de requestIdleCallback yok; ikisini aralıklı hazırla ki tek bir takılma olmasın
    const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : f());
    BQ.forEach((_, k) => { if (k) setTimeout(() => idle(() => getView(k)), 1400 + k * 2200); });
  }
  function spin(t) {
    const dt = Math.min(0.1, Math.max(0, t - prevT)); prevT = t;
    if (dragging) return;
    // bırakınca süzülerek yavaşlar; bittikten sonra kendi kendine yavaşça döner
    vel *= Math.pow(0.04, dt);
    user.yaw += vel * dt;
    if (t > END + 1.5 && !touched) user.yaw += dt * 0.22;
    user.pitch *= Math.pow(0.5, dt);
  }

  // Arka planda hafif yıldızlar
  const stars = Array.from({ length: 70 }, (_, k) => [Math.sin(k * 91.7) * 0.5 + 0.5, Math.sin(k * 37.3 + 1) * 0.5 + 0.5, k]);

  function draw(t) {
    if (!W) return;
    ctx.fillStyle = '#050203';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#5b3a46';
    for (const [x, y, k] of stars) if (Math.sin(t * 1.3 + k * 4.1) > 0.2) ctx.fillText(k % 3 ? '.' : '*', x * W, y * H);
    spin(t);
    step(t);
    const f = view.frame(t - vs + voff, W, H, cw, chh, user);
    const g = f.glyph, c = f.col;
    const buckets = new Map();
    for (let k = 0, m = g.length / 3; k < m; k++) {
      const key = ((c[k * 3] >> 3) << 10) | ((c[k * 3 + 1] >> 3) << 5) | (c[k * 3 + 2] >> 3);
      let a = buckets.get(key);
      if (!a) { a = []; buckets.set(key, a); }
      a.push(g[k * 3] * cw, g[k * 3 + 1] * chh, g[k * 3 + 2]);
    }
    // Önce her hücreye rengin koyu bir zemini (şekil net okunsun), sonra harfin kendisi
    const bw = cw + 0.6, bh = chh + 0.6;
    for (const [key, a] of buckets) {
      ctx.fillStyle = `rgb(${(((key >> 10) & 31) * 8 + 4) * 0.46 | 0},${(((key >> 5) & 31) * 8 + 4) * 0.46 | 0},${((key & 31) * 8 + 4) * 0.46 | 0})`;
      for (let q = 0; q < a.length; q += 3) ctx.fillRect(a[q], a[q + 1], bw, bh);
    }
    for (const [key, a] of buckets) {
      ctx.fillStyle = `rgb(${((key >> 10) & 31) * 8 + 4},${((key >> 5) & 31) * 8 + 4},${(key & 31) * 8 + 4})`;
      for (let q = 0; q < a.length; q += 3) ctx.fillText(a[q + 2], a[q], a[q + 1]);
    }
  }

  function loop(n) {
    raf = requestAnimationFrame(loop);
    const t = now();
    const gap = dragging || tr || Math.abs(vel) > 0.01 ? 30 : t > END + 2 ? 40 : 33;
    if (n - last < gap) return;
    last = n;
    draw(t);
    typing(t);
    if (!finished && t > END) finish();
  }

  /* --- Akan kod --- */
  const codeEl = $('#lines');
  const CODE_LEN = CODE.reduce((n, l) => n + l.length + 1, 0);
  const KW = /\b(const|let|function|for|of|return|if|else|new)\b/g;
  const hl = (s) => {
    const cm = s.indexOf('//');
    let code = cm >= 0 ? s.slice(0, cm) : s, rest = cm >= 0 ? s.slice(cm) : '';
    code = esc(code)
      .replace(/(&quot;[^&]*&quot;|"[^"]*")/g, '<i class="s">$1</i>')
      .replace(/\b(\d+(\.\d+)?)\b/g, '<i class="n">$1</i>')
      .replace(KW, '<i class="k">$1</i>');
    return code + (rest ? `<i class="c">${esc(rest)}</i>` : '');
  };
  let shownLines = -1, shownChars = -1;
  function typing(t) {
    if (!codeEl) return;
    const cps = CODE_LEN / (END - 1.2); // kod, buket bitince biter
    let budget = Math.max(0, (t - 0.4) * cps);
    let line = 0;
    while (line < CODE.length && budget > CODE[line].length + 1) { budget -= CODE[line].length + 1; line++; }
    if (line >= CODE.length) { line = CODE.length - 1; budget = CODE[line].length; }
    const chars = Math.floor(budget);
    if (line === shownLines && chars === shownChars) return;
    shownLines = line; shownChars = chars;
    const from = Math.max(0, line - (window.innerWidth > window.innerHeight * 1.1 ? 22 : 7));
    let html = '';
    for (let i = from; i <= line; i++) {
      const txt = i < line ? CODE[i] : CODE[i].slice(0, chars);
      html += `<div><b>${i + 1}</b>${hl(txt)}${i === line ? '<u></u>' : ''}</div>`;
    }
    codeEl.innerHTML = html;
  }

  /* --- Son: başlık ve mektuplar --- */
  const READ = 'betul-mektup-v1';
  let read = [];
  try { read = JSON.parse(localStorage.getItem(READ) || '[]') || []; } catch (e) { read = []; }
  function renderList() {
    $('#list').innerHTML = LETTERS.map((L, k) => `<button class="lt${read.includes(k) ? ' read' : ''}" data-k="${k}"><span class="no">${String(k + 1).padStart(2, '0')}</span><span class="tt">${esc(L.title)}</span><span class="ar" aria-hidden="true">›</span></button>`).join('');
  }
  function finish() {
    finished = true;
    document.body.classList.add('done');
    warm();
    // İlk izleyişte mektuplar kendiliğinden açılır
    if (!read.length && !auto) { auto = true; setTimeout(() => { if (!win.classList.contains('on')) openLetter(0); }, 2600); }
  }
  let auto = false;
  $('#skip').addEventListener('click', () => { if (now() < END) t0 = performance.now() - END * 1000; });
  $('#again').addEventListener('click', () => {
    document.body.classList.remove('done');
    finished = false; shownLines = -1; user.yaw = 0; user.pitch = 0; user.dx = 0; vel = 0; touched = false; prevT = 0;
    tr = null; bi = 0; view = getView(0); vs = 0; voff = 0; paintNav();
    t0 = performance.now();
  });
  renderList();

  /* --- Mektup penceresi --- */
  const win = $('#win'), paper = $('#paper');
  let cur = 0, typer = 0;
  function showList() {
    $('#listv').hidden = false; $('#letv').hidden = true; $('#back').hidden = true;
    $('#wn').textContent = '';
    win.classList.add('on');
    document.body.style.overflow = 'hidden';
    clearInterval(typer);
    setTimeout(() => { const b = document.querySelector(`.lt[data-k="${cur}"]`); (b || $('#wx')).focus({ preventScroll: true }); }, 60);
  }
  function openLetter(k) {
    cur = k;
    $('#listv').hidden = true; $('#letv').hidden = false; $('#back').hidden = false;
    const L = LETTERS[k];
    $('#wn').textContent = `Mektup ${k + 1} / ${LETTERS.length}`;
    paper.innerHTML = `<p class="hi">${esc(L.hi)}</p>${L.body.map((p) => `<p class="ln">${esc(p)}</p>`).join('')}<p class="bye">${esc(L.bye)}</p><p class="sig">${esc(SIGN)}</p>`;
    win.classList.add('on');
    document.body.style.overflow = 'hidden';
    const parts = paper.querySelectorAll('p');
    clearInterval(typer);
    if (reduce) parts.forEach((p) => p.classList.add('in'));
    else {
      let i = 0;
      parts.forEach((p) => p.classList.remove('in'));
      const step = () => { if (i < parts.length) parts[i++].classList.add('in'); else clearInterval(typer); };
      step();
      typer = setInterval(step, 900);
    }
    paper.scrollTop = 0;
    $('#prev').disabled = k === 0;
    $('#next').disabled = k === LETTERS.length - 1;
    if (!read.includes(k)) { read.push(k); try { localStorage.setItem(READ, JSON.stringify(read)); } catch (e) {} renderList(); }
    setTimeout(() => $('#wx').focus({ preventScroll: true }), 60);
  }
  function closeLetter() {
    win.classList.remove('on');
    clearInterval(typer);
    document.body.style.overflow = '';
    $('#open').focus({ preventScroll: true });
  }
  $('#open').addEventListener('click', showList);
  $('#back').addEventListener('click', showList);
  $('#list').addEventListener('click', (e) => { const b = e.target.closest('.lt'); if (b) openLetter(+b.dataset.k); });
  paper.addEventListener('click', () => { clearInterval(typer); paper.querySelectorAll('p').forEach((p) => p.classList.add('in')); });
  $('#wx').addEventListener('click', closeLetter);
  $('#prev').addEventListener('click', () => cur > 0 && openLetter(cur - 1));
  $('#next').addEventListener('click', () => cur < LETTERS.length - 1 && openLetter(cur + 1));
  win.addEventListener('click', (e) => { if (e.target === win) closeLetter(); });
  addEventListener('keydown', (e) => {
    if (!win.classList.contains('on')) return;
    if (e.key === 'Escape') closeLetter();
    if ($('#letv').hidden) return;
    if (e.key === 'ArrowRight') $('#next').click();
    if (e.key === 'ArrowLeft') $('#prev').click();
  });

  size();
  raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(raf); pausedAt = now(); }
    else { t0 = performance.now() - pausedAt * 1000; last = 0; raf = requestAnimationFrame(loop); }
  });
  var pausedAt = 0;
}
