(function () {
  'use strict';

  const main = document.getElementById('main');
  if (!main) return;

  const colors = [
    { petal: '#a4e9ff', light: '#effcff', stem: '#83e9ed' },
    { petal: '#c5b9ff', light: '#f4eaff', stem: '#8ce0e5' },
    { petal: '#86dfff', light: '#d9f8ff', stem: '#82e6d6' },
    { petal: '#ffe0b6', light: '#fff6dd', stem: '#a5e8d6' }
  ];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = null;
  let sectionObserver = null;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const ease = n => { n = clamp(n, 0, 1); return n * n * (3 - 2 * n); };

  function recordCount() {
    try {
      const records = JSON.parse(localStorage.getItem('yuvion_garden_records') || '[]');
      return Array.isArray(records) ? records.length : 0;
    } catch { return 0; }
  }

  function mount() {
    const fig = main.querySelector('.garden-page .garden-video-card');
    if (!fig) {
      if (current) { current.destroy(); current = null; }
      return;
    }
    if (current && current.fig === fig) return;
    if (current) current.destroy();

    fig.classList.add('garden-reactor', 'garden-reactor-v2');
    fig.innerHTML = [
      '<div class="garden-reactor-head">',
      '<div><span class="garden-reactor-kicker"><i></i> LIVING SPECIMEN / 001</span><strong>虹彩花园 · 粒子生长实验</strong></div>',
      '<span class="garden-reactor-coord">YUVION / BIO-DIGITAL FIELD</span>',
      '</div>',
      '<div class="garden-reactor-viewport">',
      '<canvas class="garden-reactor-canvas" tabindex="0" role="button" aria-label="数字花园。点击或按回车键，在光场中播下一朵花。"></canvas>',
      '<div class="garden-reactor-scan" aria-hidden="true"><span></span><span></span><span></span><span></span></div>',
      '<div class="garden-reactor-crosshair" aria-hidden="true">+<small>IRIDESCENT / 01</small></div>',
      '<div class="garden-reactor-hint">移动光标感受粒子偏移 · 点击花园播下一朵新花</div>',
      '</div>',
      '<div class="garden-reactor-footer">',
      '<div class="garden-reactor-readout"><span>行动记录 <b data-garden-records>00</b></span><span>生长个体 <b data-garden-blooms>00</b></span><span class="garden-reactor-live">● LIVE / 光场运行中</span></div>',
      '<div class="garden-reactor-actions"><button type="button" data-garden-plant>＋ 播种一朵</button><button type="button" data-garden-replay>↻ 重看生长</button><button type="button" data-garden-log>记录行动 ↘</button></div>',
      '</div>'
    ].join('');

    const canvas = fig.querySelector('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    const reference = new Image();
    reference.src = './assets/iridescent-flower-reference.png';
    const count = recordCount();
    let stage = count > 0 ? Math.min(3, count) : 3;
    let paused = false;
    let pauseStarted = 0;
    fig.querySelector('[data-garden-records]').textContent = String(count).padStart(2, '0');
    const bloomsLabel = fig.querySelector('[data-garden-blooms]');
    const initial = [
      [.33, .67, 1.03, 1], [.52, .23, 1.32, 0], [.76, .48, 1.0, 2],
      [.67, .88, .62, 2], [.18, .75, .68, 0], [.86, .72, .64, 3]
    ];
    const flowers = initial.slice(0, 3 + Math.min(count, 3)).map((p, i) => ({
      x: p[0], y: p[1], size: p[2], color: p[3],
      born: performance.now() - 3200 + i * 480, seed: i * 1.77,
      userPlanted: i > 2
    }));
    const dust = Array.from({ length: 170 }, (_, i) => ({
      x: (Math.sin(i * 92.3) * 43758.5453) % 1,
      y: (Math.sin(i * 53.7) * 12783.921) % 1,
      phase: i * 2.73,
      radius: i % 9 === 0 ? 1.6 : .65
    })).map(p => ({ ...p, x: Math.abs(p.x), y: Math.abs(p.y) }));
    let w = 1, h = 1, raf = 0, alive = true;
    let pointer = { x: -1000, y: -1000, active: false };
    let pulse = null;
    const motion = !reduceMotion.matches;
    let revealBorn = performance.now() - 5000;
    reference.onload = () => { if (!motion) draw(performance.now()); };
    const updateCount = () => { bloomsLabel.textContent = String(flowers.length).padStart(2, '0'); };
    updateCount();

    function resize() {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!motion) draw(performance.now());
    }

    function glow(x, y, radius, rgb, opacity) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, 'rgba(' + rgb + ',' + opacity + ')');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
    }

    function backdrop(t) {
      ctx.fillStyle = '#03050a';
      ctx.fillRect(0, 0, w, h);
      glow(w * .51, h * .42, w * .4, '34,32,64', .26);
      glow(w * .78, h * .64, w * .3, '16,52,60', .12);
      glow(w * .25, h * .52, w * .27, '65,25,61', .11);
      ctx.strokeStyle = 'rgba(174,213,239,.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * .82);
      ctx.lineTo(w, h * .82);
      ctx.stroke();
      for (const d of dust) {
        const x = d.x * w, y = d.y * h;
        const near = pointer.active ? Math.hypot(x - pointer.x, y - pointer.y) : 9999;
        const drift = near < 100 ? (100 - near) * .13 : 0;
        const px = x + Math.sin(t * .00023 + d.phase) * 4 + (x - pointer.x) / Math.max(near, 1) * drift;
        const py = y + Math.cos(t * .00029 + d.phase) * 4 + (y - pointer.y) / Math.max(near, 1) * drift;
        const alpha = .14 + (Math.sin(t * .0015 + d.phase) + 1) * .13;
        ctx.fillStyle = 'rgba(185,219,237,' + alpha + ')';
        ctx.beginPath();
        ctx.arc(px, py, d.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = '10px Segoe UI, sans-serif';
      ctx.fillStyle = 'rgba(208,230,246,.46)';
      ctx.fillText('DIGITAL HERBARIUM', 25, h * .82 - 12);
      ctx.textAlign = 'right';
      ctx.fillText('GROWTH / FIELD 01', w - 25, h * .82 - 12);
      ctx.textAlign = 'left';
    }

    function flower(f, t) {
      const fullAge = motion ? (t - f.born) / 1000 : 8;
      const age = stage < 3 ? Math.min(fullAge, [.42, 1.45, 2.35][stage]) : fullAge;
      if (age < 0) return;
      const stemGrowth = ease(age / 1.25);
      const bloom = ease((age - .78) / 2.1);
      const x = f.x * w, y = f.y * h;
      const size = clamp(w * .115, 60, 110) * f.size;
      const sway = motion ? Math.sin(t * .00064 + f.seed) * size * .012 : 0;
      const cx = x + sway;
      const base = h * .94;
      const stemTop = base + (y - base) * stemGrowth;
      const palettes = [
        { blue: '85,208,247', pink: '247,143,211', edge: '191,243,255', stem: '105,218,198' },
        { blue: '126,183,255', pink: '253,157,195', edge: '221,206,255', stem: '127,224,187' },
        { blue: '103,225,249', pink: '207,159,244', edge: '174,244,255', stem: '113,222,208' },
        { blue: '128,198,243', pink: '251,179,170', edge: '225,229,252', stem: '142,231,192' }
      ];
      const p = palettes[f.color % palettes.length];
      const dot = (px, py, radius, color, alpha) => {
        ctx.fillStyle = 'rgba(' + color + ',' + alpha + ')';
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      };
      glow(x, base, 30, p.stem, .05 * stemGrowth);
      ctx.beginPath();
      ctx.moveTo(x, base);
      ctx.bezierCurveTo(x - size * .2, base - size * .45, x + size * .18, stemTop + size * .23, cx, stemTop);
      ctx.strokeStyle = 'rgba(' + p.stem + ',' + (.66 * stemGrowth) + ')';
      ctx.lineWidth = Math.max(1.2, size * .018);
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(' + p.stem + ',.9)';
      ctx.shadowBlur = 12;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(' + p.edge + ',' + (.3 * stemGrowth) + ')';
      ctx.lineWidth = .65;
      ctx.stroke();
      for (const side of [-1, 1]) {
        const open = ease((stemGrowth - .5) / .35);
        if (open <= 0) continue;
        const ly = base + (y - base) * (side < 0 ? .48 : .68);
        const lx = x + side * size * .04;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.quadraticCurveTo(lx + side * size * .31 * open, ly - size * .32 * open, lx + side * size * .55 * open, ly - size * .18 * open);
        ctx.quadraticCurveTo(lx + side * size * .3 * open, ly + size * .08 * open, lx, ly);
        ctx.fillStyle = 'rgba(' + p.stem + ',' + (.08 * open) + ')';
        ctx.strokeStyle = 'rgba(' + p.edge + ',' + (.44 * open) + ')';
        ctx.fill();
        ctx.stroke();
      }
      if (bloom <= 0) {
        glow(cx, stemTop, 16, '255,205,170', .42);
        return;
      }
      glow(cx, y - size * .2, size * 1.55, p.blue, .085 * bloom);
      const plans = [
        [-.82, -.72, .54, -.12], [-.38, -1.12, .51, .12],
        [.18, -1.23, .53, -.06], [.72, -.95, .58, .11],
        [-1.13, -.29, .53, -.1], [1.13, -.28, .55, .09],
        [-1.12, .10, .52, -.12], [1.08, .12, .54, .13],
        [-.45, .20, .58, -.08], [.46, .19, .59, .07]
      ];
      plans.forEach((plan, index) => {
        const grow = ease((bloom - index * .027) / .79);
        if (grow < .015) return;
        const flutter = motion ? Math.sin(t * .00049 + f.seed + index) * .013 : 0;
        const dx = plan[0] * size * grow;
        const dy = (plan[1] + flutter) * size * grow;
        const width = plan[2] * size * grow;
        const curl = plan[3] * size * grow;
        const nx = -dy / Math.max(1, Math.hypot(dx, dy));
        const ny = dx / Math.max(1, Math.hypot(dx, dy));
        const point = (u, v) => {
          const fan = Math.pow(Math.max(0, u), .62) * (1 - .09 * u);
          const wobble = (Math.sin(v * 5.3 + f.seed + index * .62) * .035 +
            Math.sin(v * 11.7 + f.seed * 2 + index) * .018) * u;
          const bow = curl * Math.sin(Math.PI * u);
          return {
            x: cx + dx * (u + wobble) + nx * (v * width * fan + bow),
            y: y + dy * (u + wobble) + ny * (v * width * fan + bow)
          };
        };
        ctx.beginPath();
        ctx.moveTo(cx, y);
        for (let i = 1; i <= 9; i++) {
          const q = point(i / 9, -1);
          ctx.lineTo(q.x, q.y);
        }
        for (let i = 1; i <= 22; i++) {
          const q = point(1, -1 + i / 11);
          ctx.lineTo(q.x, q.y);
        }
        for (let i = 8; i >= 0; i--) {
          const q = point(i / 9, 1);
          ctx.lineTo(q.x, q.y);
        }
        ctx.closePath();
        const tip = point(1, 0);
        const gradient = ctx.createLinearGradient(cx, y, tip.x, tip.y);
        gradient.addColorStop(0, 'rgba(' + p.blue + ',' + (.08 * grow) + ')');
        gradient.addColorStop(.38, 'rgba(' + (index % 2 ? p.pink : p.blue) + ',' + (.13 * grow) + ')');
        gradient.addColorStop(.74, 'rgba(' + (index % 3 ? p.blue : p.pink) + ',' + (.2 * grow) + ')');
        gradient.addColorStop(1, 'rgba(' + p.edge + ',' + (.1 * grow) + ')');
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.strokeStyle = 'rgba(' + p.edge + ',' + (.42 * grow) + ')';
        ctx.lineWidth = .7;
        ctx.shadowColor = 'rgba(' + p.edge + ',.85)';
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.shadowBlur = 0;
        for (const v of [-.72, -.36, 0, .35, .72]) {
          ctx.beginPath();
          for (let i = 0; i <= 15; i++) {
            const u = i / 15;
            const q = point(u, v + Math.sin(u * 7 + index) * .05);
            if (!i) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
          }
          ctx.strokeStyle = 'rgba(' + (v === 0 ? p.pink : p.edge) + ',' + ((v === 0 ? .18 : .13) * grow) + ')';
          ctx.lineWidth = .65;
          ctx.stroke();
        }
        for (const u of [.38, .56, .74, .9]) {
          ctx.beginPath();
          for (let i = 0; i <= 12; i++) {
            const q = point(u, -1 + i / 6);
            if (!i) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
          }
          ctx.strokeStyle = 'rgba(' + p.pink + ',' + (.08 * grow) + ')';
          ctx.stroke();
        }
        const dots = w < 550 ? 23 : 38;
        for (let i = 0; i < dots; i++) {
          const q = (i + .5) / dots;
          const u = .3 + .68 * Math.abs(Math.sin(i * 19.21 + index * 3.31));
          const v = Math.sin(i * 58.37 + index * 9.13) * .9;
          const target = point(u, v);
          const appear = ease((bloom - .12 - q * .23) / .62);
          const sourceX = cx + Math.sin(i * 11.9 + index) * size * .8;
          const sourceY = y + size * .82 + Math.cos(i * 5.7 + index) * size * .3;
          const assemble = ease((bloom - .02 - q * .12) / .72);
          const px = sourceX + (target.x - sourceX) * assemble;
          const py = sourceY + (target.y - sourceY) * assemble;
          const near = pointer.active ? Math.hypot(px - pointer.x, py - pointer.y) : 9999;
          const push = near < 74 ? (74 - near) * .16 : 0;
          const jitter = motion ? Math.sin(t * .002 + i * 4.3 + index) * 1.6 : 0;
          const shade = i % 7 === 0 ? '255,211,177' : i % 3 === 0 ? p.pink : p.edge;
          dot(px + jitter + (px - pointer.x) / Math.max(near, 1) * push,
            py + (py - pointer.y) / Math.max(near, 1) * push,
            i % 8 === 0 ? 1.55 : .8, shade,
            appear * (.3 + .55 * Math.sin(t * .001 + i * 7) ** 2));
        }
      });
      // A scalloped foreground lip turns the fan of membranes into an open cup.
      ctx.beginPath();
      for (let i = 0; i <= 42; i++) {
        const u = i / 42;
        const px = cx + (u - .5) * size * 2.05 * bloom;
        const py = y + size * bloom * (.20 + .11 * Math.sin(Math.PI * u)) +
          Math.sin(u * 32 + f.seed) * size * .018 * bloom;
        if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(' + p.edge + ',' + (.47 * bloom) + ')';
      ctx.lineWidth = 1;
      ctx.shadowColor = 'rgba(' + p.edge + ',.8)';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;
      glow(cx, y, size * .52, '255,185,130', .37 * bloom);
      for (let i = 0; i < 62; i++) {
        const angle = i * 2.3999 + f.seed;
        const radius = Math.sqrt(i / 62) * size * .34;
        const px = cx + Math.cos(angle) * radius;
        const py = y + Math.sin(angle) * radius * .26 + Math.sin(i * 1.71) * size * .08;
        dot(px, py, i % 8 === 0 ? 1.8 : .85,
          i % 5 === 0 ? p.edge : '255,205,150',
          bloom * (.35 + .48 * Math.sin(t * .0013 + i * 2.3) ** 2));
      }
      glow(cx, y, size * .13, '255,232,184', .42 * bloom);
    }

    function paintReference(t) {
      if (stage < 3 || !reference.complete || !reference.naturalWidth) return false;
      const sourceWidth = reference.naturalWidth;
      const sourceHeight = Math.min(reference.naturalHeight, sourceWidth * h / w);
      const top = clamp(reference.naturalHeight * .058, 0, reference.naturalHeight - sourceHeight);
      const growth = motion ? ease((t - revealBorn) / 3400) : 1;
      const whole = ease((growth - .18) / .82);
      ctx.save();
      ctx.globalAlpha = whole;
      ctx.drawImage(reference, 0, top, sourceWidth, sourceHeight, 0, 0, w, h);
      ctx.restore();
      if (growth < .995) {
        ctx.save();
        ctx.beginPath();
        const blooms = [[.48, .2, .29, .29], [.7, .46, .3, .28], [.3, .66, .31, .29], [.67, .91, .26, .21]];
        blooms.forEach((b, i) => {
          const amount = ease((growth - i * .055) / .78);
          if (!amount) return;
          ctx.moveTo((b[0] + b[2] * amount) * w, b[1] * h);
          ctx.ellipse(b[0] * w, b[1] * h, b[2] * w * amount, b[3] * h * amount, 0, 0, Math.PI * 2);
        });
        ctx.clip();
        ctx.globalAlpha = .8 + .2 * growth;
        ctx.drawImage(reference, 0, top, sourceWidth, sourceHeight, 0, 0, w, h);
        ctx.restore();
      }
      return true;
    }

    function referenceFlower(f, t) {
      const age = motion ? (t - f.born) / 1000 : 8;
      if (age < 0) return;
      const x = f.x * w, y = f.y * h;
      const size = clamp(w * .11, 55, 105) * f.size;
      const colors = ['183,241,255', '244,172,226', '134,236,224', '255,214,166'];
      if (f.userPlanted && reference.complete && reference.naturalWidth) {
        const open = ease((age - .28) / 2.1);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = open * .83;
        ctx.drawImage(reference, 310, 95, 345, 250,
          x - size * 1.35, y - size * .86, size * 2.7 * open, size * 1.5 * open);
        ctx.restore();
      }
      const number = w < 550 ? 72 : 115;
      for (let i = 0; i < number; i++) {
        const phase = i * 2.3999 + f.seed;
        const radius = Math.sqrt(i / number) * size * (i % 3 ? .95 : 1.18);
        const tx = x + Math.cos(phase) * radius;
        const ty = y + Math.sin(phase) * radius * .55;
        const travel = ease((age - i / number * .35) / 2.3);
        const sx = x + Math.sin(i * 13.7) * size * .34;
        const sy = h * .94 + Math.cos(i * 8.1) * size * .16;
        const px = sx + (tx - sx) * travel;
        const py = sy + (ty - sy) * travel;
        const near = pointer.active ? Math.hypot(px - pointer.x, py - pointer.y) : 9999;
        const push = near < 92 ? (92 - near) * .2 : 0;
        const drift = motion ? Math.sin(t * .0018 + i * 7.3) * 2.4 : 0;
        ctx.fillStyle = 'rgba(' + colors[i % colors.length] + ',' +
          (travel * (.18 + .43 * Math.sin(t * .0012 + i * 1.3) ** 2)) + ')';
        ctx.beginPath();
        ctx.arc(px + drift + (px - pointer.x) / Math.max(near, 1) * push,
          py + (py - pointer.y) / Math.max(near, 1) * push,
          i % 11 === 0 ? 1.6 : .73, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function draw(t) {
      if (!alive || !fig.isConnected) return;
      if (paused) t = pauseStarted;
      backdrop(t);
      if (paintReference(t)) flowers.forEach(f => referenceFlower(f, t));
      else flowers.forEach(f => flower(f, t));
      if (pulse) {
        const age = (t - pulse.born) / 1000;
        if (age > 1.5) pulse = null;
        else {
          ctx.strokeStyle = 'rgba(201,236,255,' + (.65 * (1 - age / 1.5)) + ')';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(pulse.x * w, pulse.y * h, 15 + age * 75, 0, Math.PI * 2); ctx.stroke();
        }
      }
      if (motion && !paused) raf = requestAnimationFrame(draw);
    }

    function plant(x, y) {
      const px = clamp(x, .08, .92), py = clamp(y, .22, .65);
      flowers.push({ x: px, y: py, size: .63 + Math.random() * .35,
        color: Math.floor(Math.random() * colors.length), born: performance.now(),
        seed: Math.random() * 8, userPlanted: true });
      if (flowers.length > 11) flowers.splice(3, 1);
      pulse = { x: px, y: py, born: performance.now() };
      updateCount();
      if (!motion) draw(performance.now());
    }

    function clickCanvas(event) {
      const r = canvas.getBoundingClientRect();
      plant((event.clientX - r.left) / r.width, (event.clientY - r.top) / r.height);
    }
    function keyCanvas(event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        plant(.33 + Math.random() * .34, .31 + Math.random() * .2);
      }
    }
    function movePointer(event) {
      const r = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - r.left, y: event.clientY - r.top, active: true };
    }
    function leavePointer() { pointer.active = false; }
    function onButton(event) {
      if (event.target.closest('[data-garden-plant]')) plant(.15 + Math.random() * .7, .28 + Math.random() * .28);
      if (event.target.closest('[data-garden-replay]')) {
        const now = performance.now();
        revealBorn = now;
        flowers.forEach((f, i) => { f.born = now + i * 230; });
        if (!motion) draw(now);
      }
      if (event.target.closest('[data-garden-log]')) document.getElementById('garden-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    canvas.addEventListener('click', clickCanvas);
    canvas.addEventListener('keydown', keyCanvas);
    canvas.addEventListener('pointermove', movePointer);
    canvas.addEventListener('pointerleave', leavePointer);
    fig.addEventListener('click', onButton);
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    raf = requestAnimationFrame(draw);
    animatePage();
    current = {
      fig,
      setStage(value) {
        stage = clamp(Number(value) || 0, 0, 3);
        draw(performance.now());
      },
      setPaused(value) {
        if (paused === value) return;
        if (value) {
          pauseStarted = performance.now();
          paused = true;
          cancelAnimationFrame(raf);
          draw(pauseStarted);
        } else {
          const elapsed = performance.now() - pauseStarted;
          flowers.forEach(f => { f.born += elapsed; });
          revealBorn += elapsed;
          if (pulse) pulse.born += elapsed;
          paused = false;
          raf = requestAnimationFrame(draw);
        }
      },
      destroy() {
        alive = false;
        cancelAnimationFrame(raf);
        observer.disconnect();
        sectionObserver?.disconnect();
        canvas.removeEventListener('click', clickCanvas);
        canvas.removeEventListener('keydown', keyCanvas);
        canvas.removeEventListener('pointermove', movePointer);
        canvas.removeEventListener('pointerleave', leavePointer);
        fig.removeEventListener('click', onButton);
      }
    };
  }

  function animatePage() {
    sectionObserver?.disconnect();
    if (reduceMotion.matches) return;
    const page = main.querySelector('.garden-page');
    if (!page) return;
    const items = page.querySelectorAll(
      '.garden-hero-copy,.garden-reactor,.garden-records .store-section-heading,' +
      '.garden-record-form,.garden-table-wrap,.garden-principles .store-section-heading,' +
      '.garden-principle'
    );
    items.forEach((item, i) => {
      item.classList.add('garden-reveal');
      item.style.setProperty('--reveal-delay', Math.min(i % 4, 3) * 100 + 'ms');
    });
    sectionObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        sectionObserver.unobserve(entry.target);
      }
    }, { threshold: .12, rootMargin: '0px 0px -24px 0px' });
    items.forEach(item => sectionObserver.observe(item));
  }

  const observer = new MutationObserver(mount);
  observer.observe(main, { childList: true });
  window.addEventListener('yuvion:garden-stage', event => current?.setStage(event.detail.stage));
  window.addEventListener('yuvion:garden-pause', event => current?.setPaused(event.detail.paused));
  mount();
})();
