/* =====================================================================
   PG NIGHT RIDE — Interactive 360° Panoramic Room Viewer
   Smooth Cylinder Projection · Inertia · Zoom · Compass · Live Hotspots
   ===================================================================== */
(() => {
  const api = window.cityTrip;
  const $ = (s) => document.querySelector(s);
  const clamp = (n, min, max) => Math.min(max, Math.max(n, min));

  const room = $('#room');
  const canvas = $('#view360');
  const focus = $('#focus');
  const sphere = $('#sphere');
  const status = $('#status360');
  const heading = $('#tour-head b');
  const hint = $('#tour-head span');
  const compass = $('#compass');
  const marks = $('#markers');
  const ctx = canvas.getContext('2d');

  const tips = [
    'Select a studio object',
    'Inspect EstateIQ modules',
    'Open a volume or ML quiz',
    'Jump to match analytics',
    'Explore web app stations',
    'Pick a postal service'
  ];
  const menus = [
    'Studio guide',
    'EstateIQ presets',
    'Library catalogue',
    'Match centre',
    'Build Lab apps',
    'Postal services'
  ];

  const fingers = new Map();
  let raf = 0;
  let prevTime = 0;
  let img = null;
  let active = false;
  let moved = false;
  let prevPinch = 0;
  let buttons = [];
  let hoveredIdx = -1;

  const view = { yaw: 0, pitch: 0, fov: 62 };
  const target = { yaw: 0, pitch: 0, fov: 62 };

  function resize() {
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function toggle(open) {
    room.classList.toggle('look', open);
    sphere.hidden = !open;
    focus.textContent = open ? 'Show details' : 'Explore 360°';
    focus.setAttribute('aria-label', focus.textContent);
    focus.setAttribute('aria-expanded', String(open));
  }

  api.resetView = () => {
    active = false;
    cancelAnimationFrame(raf);
    if (!sphere.hidden) focus.focus({ preventScroll: true });
    toggle(false);
    marks.replaceChildren();
    fingers.clear();
    buttons = [];
  };

  function wrapAngle(a) {
    return ((a + 180) % 360 + 360) % 360 - 180;
  }

  function renderFrame(t) {
    if (!active) return;
    raf = requestAnimationFrame(renderFrame);
    const dt = clamp((t - prevTime) / 1000, 0.001, 0.08);
    prevTime = t;
    if (document.hidden || $('dialog[open]')) return;

    const k = api.reduced || fingers.size ? 1 : 1 - Math.exp(-dt * 11);
    view.yaw += (target.yaw - view.yaw) * k;
    view.pitch += (target.pitch - view.pitch) * k;
    view.fov += (target.fov - view.fov) * k;

    const W = innerWidth;
    const H = innerHeight;
    ctx.fillStyle = '#050b16';
    ctx.fillRect(0, 0, W, H);

    if (img && img.complete && img.naturalWidth > 0) {
      // Seamless mirrored panorama wrap for silky 360° turning
      const zoomScale = 72 / view.fov;
      const drawH = Math.max(H * 1.18, W * (img.naturalHeight / img.naturalWidth)) * zoomScale;
      const drawW = drawH * (img.naturalWidth / img.naturalHeight);
      const cycleW = drawW * 2;
      const normYaw = (((view.yaw % 360) + 360) % 360) / 360;
      const offsetX = -normYaw * cycleW;
      const offsetY = (H - drawH) * 0.5 + (view.pitch / 65) * (H * 0.24);

      for (let rep = -1; rep <= 2; rep++) {
        const baseX = offsetX + rep * cycleW;
        if (baseX + cycleW < -20 || baseX > W + 20) continue;

        // Forward tile
        ctx.drawImage(img, baseX, offsetY, drawW + 1, drawH);

        // Mirrored tile for zero-seam 360° loop
        ctx.save();
        ctx.translate(baseX + drawW * 2, offsetY);
        ctx.scale(-1, 1);
        ctx.drawImage(img, 0, 0, drawW + 1, drawH);
        ctx.restore();
      }
    }

    // Update live 3D-tracked hotspot pins
    const items = api.collections?.[api.inside] || [];
    buttons.forEach((btn, i) => {
      const o = items[i];
      if (!o) return;
      const relYaw = wrapAngle(o.angle - view.yaw);
      const relPitch = o.pitch - view.pitch;
      const halfFovH = view.fov * (W / H) * 0.55;
      const visible = Math.abs(relYaw) < halfFovH && Math.abs(relPitch) < 42;
      btn.hidden = !visible;
      if (!visible) return;
      const sx = W * 0.5 + (relYaw / halfFovH) * (W * 0.46);
      const sy = H * 0.5 - (relPitch / 40) * (H * 0.36);
      btn.style.transform = `translate(${sx}px, ${sy}px) translate(-50%, -50%) scale(${hoveredIdx === i ? 1.07 : 1})`;
    });

    const deg = String(((Math.round(view.yaw) % 360) + 360) % 360).padStart(3, '0') + '°';
    if (compass.textContent !== deg) compass.textContent = deg;
  }

  focus.onclick = () => {
    if (!sphere.hidden) return api.resetView();
    const id = api.inside;
    const stop = api.stops[id];
    toggle(true);
    resize();
    canvas.focus({ preventScroll: true });

    heading.textContent = stop.sign;
    hint.textContent = 'Drag to look around · ' + tips[id];
    $('#object-list').textContent = menus[id];
    status.textContent = 'Opening 360° view…';
    status.hidden = false;

    marks.replaceChildren();
    buttons = (api.collections?.[id] || []).map((o, i) => {
      const b = document.createElement('button');
      b.innerHTML = `<span>${o.label}</span>`;
      b.title = o.detail;
      b.hidden = true;
      b.onclick = () => {
        window.rideAudio?.click();
        api.pick?.(i);
      };
      b.onmouseenter = () => (hoveredIdx = i);
      b.onmouseleave = () => (hoveredIdx = -1);
      marks.append(b);
      return b;
    });

    img = new Image();
    img.onload = () => {
      status.hidden = true;
    };
    img.onerror = () => {
      status.textContent = 'Use ' + menus[id] + ' below to explore.';
    };
    img.src = stop.image;

    view.yaw = 0;
    view.pitch = 0;
    view.fov = api.reduced ? 62 : 70;
    target.yaw = 0;
    target.pitch = 0;
    target.fov = 62;
    active = true;
    prevTime = performance.now();
    window.rideAudio?.click();
    renderFrame(prevTime);
  };

  function zoom(delta) {
    target.fov = clamp(target.fov + delta, 36, 86);
  }
  function turn(dx, dy = 0) {
    target.yaw += dx;
    target.pitch = clamp(target.pitch + dy, -30, 30);
  }
  function home() {
    target.yaw = 0;
    target.pitch = 0;
    target.fov = 62;
  }

  compass.onclick = home;
  document.querySelectorAll('[data-adjust]').forEach((b) => (b.onclick = () => zoom(-8 * Number(b.dataset.adjust))));
  document.querySelectorAll('[data-turn]').forEach((b) => (b.onclick = () => turn(Number(b.dataset.turn) * 32)));

  canvas.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      zoom(clamp(e.deltaY * 0.04, -9, 9));
    },
    { passive: false }
  );

  const dist = () => {
    const [a, b] = fingers.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  canvas.onpointerdown = (e) => {
    if (!active || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved = fingers.size > 1;
    if (moved) prevPinch = dist();
  };

  canvas.onpointermove = (e) => {
    const p = fingers.get(e.pointerId);
    if (!p || !active) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    p.x = e.clientX;
    p.y = e.clientY;
    if (fingers.size > 1) {
      const d = dist();
      zoom((prevPinch - d) * 0.16);
      prevPinch = d;
    } else {
      turn(-dx * (view.fov / 620), dy * 0.09);
    }
  };

  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    fingers.delete(e.pointerId);
  };

  addEventListener('resize', () => active && resize());
  addEventListener('keydown', (e) => {
    if (!active || $('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey) return;
    const keys = {
      ArrowLeft: () => turn(-14),
      ArrowRight: () => turn(14),
      ArrowUp: () => turn(0, 8),
      ArrowDown: () => turn(0, -8),
      '+': () => zoom(-7),
      '=': () => zoom(-7),
      '-': () => zoom(7),
      Home: home
    };
    if (Object.hasOwn(keys, e.key)) {
      e.preventDefault();
      keys[e.key]();
    }
  });
})();
