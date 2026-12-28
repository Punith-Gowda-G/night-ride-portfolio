/* =====================================================================
   PG NIGHT RIDE — Core Experience Controller
   6 Curated Stops · Smooth Scroll Drive · Hash Routing · Room Transitions
   ===================================================================== */
(() => {
  const $ = (s) => document.querySelector(s);
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(n, max));

  const stops = [
    {
      id: 'studio',
      name: 'Studio',
      sign: "Punith's Studio",
      side: 1,
      s: 42,
      color: '#ffd280',
      tag: 'Profile · Bengaluru Loft',
      title: "Hi, I'm Punith.",
      description: 'Final-year CSE student turning messy real-world data into ML systems and full-stack apps — from ball-by-ball win probability models to clean Flask dashboards.',
      book: 'Open my journal',
      demo: 'Quick overview',
      object: 'My stack & stats',
      image: 'assets/ride/room-studio.jpg',
      spot: [68, 56]
    },
    {
      id: 'estateiq',
      name: 'EstateIQ',
      sign: 'EstateIQ Tower',
      side: -1,
      s: 130,
      color: '#4ef2e0',
      tag: 'Project · ML Valuation Lab',
      title: 'EstateIQ',
      description: 'Regression-powered house price estimator translating square footage, location tier, rooms, and age into transparent market valuations.',
      book: 'Read case study',
      demo: 'Estimate a price',
      object: 'Launch estimator',
      image: 'assets/ride/room-estateiq.jpg',
      liveUrl: 'https://house-price-predictor-six-nu.vercel.app/',
      repoUrl: 'https://github.com/Punith-Gowda-G/House_price_predictor',
      spot: [54, 56]
    },
    {
      id: 'library',
      name: 'Library',
      sign: 'City Library',
      side: 1,
      s: 218,
      color: '#9bf2b8',
      tag: 'Education · Archive & Certs',
      title: 'Credentials',
      description: 'B.E. Computer Science & Engineering at KSSEM (CGPA 8.98 / 10), AWS Academy cloud certs, Infosys ML, and 350+ DSA problems solved.',
      book: 'Open study notes',
      demo: 'Take ML quiz',
      object: 'Library quiz',
      image: 'assets/ride/room-library.jpg',
      spot: [52, 66]
    },
    {
      id: 'cricshift',
      name: 'CricShift',
      sign: 'CricShift Arena',
      side: -1,
      s: 306,
      color: '#ffe87a',
      tag: 'Flagship ML · Cricket Stadium',
      title: 'CricShift',
      description: 'Real-time ball-by-ball win probability engine and momentum tracker. Feel how a dot ball builds pressure or a boundary flips the chase.',
      book: 'Read case study',
      demo: 'Simulate a chase',
      object: 'Play the final over',
      image: 'assets/ride/room-cricshift.jpg',
      liveUrl: 'https://cricshift-1.onrender.com',
      repoUrl: 'https://github.com/Punith-Gowda-G/Cricket-Pro-app',
      spot: [55, 60]
    },
    {
      id: 'buildlab',
      name: 'Build Lab',
      sign: 'Web Build Lab',
      side: 1,
      s: 394,
      color: '#c79bff',
      tag: 'Full Stack · Flask & SQLite',
      title: 'Build Lab',
      description: 'Production web apps crafted end-to-end: Paradise Palace Hotel Management System and FurEver Pet Care booking platform.',
      book: 'Read case study',
      demo: 'Try live sandboxes',
      object: 'Inspect apps',
      image: 'assets/ride/room-buildlab.jpg',
      liveUrl: 'https://paradisepalace.vercel.app/',
      repoUrl: 'https://github.com/Punith-Gowda-G/Hotel_Management',
      spot: [73, 62]
    },
    {
      id: 'contact',
      name: 'Contact',
      sign: 'Post Office',
      side: -1,
      s: 482,
      color: '#ff9b7a',
      tag: 'Contact · Bengaluru',
      title: "Let's talk.",
      description: 'Open to AI/ML & Full-Stack roles, internships, and collaborations. Reach out directly, grab my resume, or take a Night Ride keepsake.',
      demo: 'Write a postcard',
      object: 'Open postbox',
      image: 'assets/ride/room-contact.jpg',
      spot: [74, 46]
    }
  ];

  const end = stops.at(-1).s - 7;
  const road = $('#road-length');
  const street = $('#street');
  const room = $('#room');
  const guide = $('#map');
  const overview = $('#overview');
  const motion = $('#motion');
  const soundBtn = $('#sound');
  const moodBtn = $('#mood');
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const enterBtn = $('#enter');
  const scene = $('.place');
  const hot = $('#hot');

  const api = (window.cityTrip = {
    stops,
    at: 0,
    nearest: 0,
    entry: 0,
    speedKmh: 0,
    targetSpeed: 0,
    reduced: media.matches,
    inside: -1,
    draw: window.cityRenderer?.draw || null,
    pin,
    enter,
    openOverview: () => overview?.showModal()
  });

  if (api.draw) document.body.classList.add('rendered');

  let target = 0;
  let pending = -1;
  let arrival = -1;
  let going = false;
  let scale = 16;
  let manual = 0;
  let openTime = 0;

  const park = (i) => (i < 0 ? 0 : stops[i].s - 7);
  const locate = (s) =>
    stops.reduce((best, _, i) => (Math.abs(s - park(i)) < Math.abs(s - park(best)) ? i : best), 0);
  const nextStop = (dir) =>
    dir === 1
      ? stops.findIndex((_, i) => park(i) > api.at + 1.2)
      : stops.findLastIndex((_, i) => park(i) < api.at - 1.2);

  history.scrollRestoration = 'manual';

  function layout() {
    scale = innerWidth < 720 ? 11 : 16;
    road.style.height = 'calc(100dvh + ' + Math.round(end * scale) + 'px)';
    scrollTo(0, target * scale);
  }
  layout();
  addEventListener('resize', layout);

  function syncMotionUI() {
    document.body.classList.toggle('paused', api.reduced);
    motion.title = api.reduced ? 'Enable motion' : 'Reduce motion';
    motion.setAttribute('aria-label', motion.title);
    motion.setAttribute('aria-pressed', String(api.reduced));
  }
  motion.onclick = () => {
    api.reduced = !api.reduced;
    syncMotionUI();
    window.rideAudio?.click();
  };
  media.onchange = () => {
    api.reduced = media.matches;
    syncMotionUI();
  };
  syncMotionUI();

  if (soundBtn) {
    soundBtn.onclick = () => {
      const on = window.rideAudio?.toggle();
      soundBtn.classList.toggle('active', Boolean(on));
      soundBtn.setAttribute('aria-pressed', String(Boolean(on)));
      soundBtn.title = on ? 'Mute ambience' : 'Enable night drive audio';
    };
  }

  const moodOrder = ['midnight', 'monsoon', 'dusk'];
  const moodLabels = { midnight: 'Midnight', monsoon: 'Monsoon', dusk: 'Amber Dusk' };
  if (moodBtn) {
    moodBtn.onclick = () => {
      const cur = window.cityRenderer?.getMood() || 'midnight';
      const next = moodOrder[(moodOrder.indexOf(cur) + 1) % moodOrder.length];
      window.cityRenderer?.setMood(next);
      document.body.dataset.mood = next;
      moodBtn.querySelector('span').textContent = moodLabels[next];
      window.rideAudio?.click();
    };
  }

  function pin(id, x, y, z) {
    if (id !== api.nearest || api.inside >= 0 || api.entry > 0) return;
    const visible = Math.abs(api.at - park(id)) <= 18 && z < 1 && z > -0.05;
    enterBtn.hidden = !visible;
    if (!visible) return;
    enterBtn.style.setProperty('--pin-accent', stops[id].color);
    enterBtn.style.left = clamp(50 + 50 * x, innerWidth < 640 ? 30 : 15, innerWidth < 640 ? 70 : 85) + '%';
    enterBtn.style.top = clamp(50 - 50 * y, 30, 64) + '%';
    enterBtn.firstElementChild.textContent = 'Enter ' + stops[id].sign;
  }

  function syncPosition() {
    scrollTo(0, Math.round(api.at * scale));
  }

  function interrupt() {
    if (api.inside >= 0 || $('dialog[open]')) return;
    if (going) {
      syncPosition();
      target = api.at;
    }
    going = false;
    pending = arrival = -1;
    api.entry = 0;
  }

  addEventListener(
    'wheel',
    (e) => {
      if (api.inside >= 0 || $('dialog[open]') || e.ctrlKey) return;
      e.preventDefault();
      interrupt();
      const d = e.deltaY || e.deltaX;
      target = clamp(target + clamp((d * (e.deltaMode ? 24 : 1)) / 17, -14, 14), 0, end);
      scrollTo(0, target * scale);
      manual = performance.now();
    },
    { passive: false }
  );

  addEventListener('touchstart', interrupt, { passive: true });
  addEventListener(
    'scroll',
    () => {
      if (going || api.inside >= 0 || $('dialog[open]')) return;
      const s = clamp(scrollY / scale, 0, end);
      if (Math.abs(s - target) > 0.09) {
        target = s;
        manual = performance.now();
      }
    },
    { passive: true }
  );

  function drive(i, enterAfter = false) {
    if (guide.open) guide.close();
    if (overview?.open) overview.close();
    if (i >= stops.length) i = 0;
    if (api.inside >= 0) leave();
    target = park(i);
    pending = enterAfter ? i : -1;
    arrival = i;
    going = true;
    manual = 0;
    openTime = performance.now();
    api.entry = 0;
    window.rideAudio?.click();
    if (target === 0) history.replaceState(null, '', location.pathname + location.search);
  }

  function enter(i) {
    drive(i, true);
  }

  function step(dir) {
    const i = nextStop(dir);
    drive(dir > 0 && i < 0 ? 0 : i);
  }

  $('#prev').onclick = () => step(-1);
  $('#next').onclick = () => step(1);
  $('[data-home]').onclick = () => drive(-1);
  $('#guide-open').onclick = () => {
    interrupt();
    window.rideAudio?.click();
    guide.showModal();
  };
  $('#overview-open')?.addEventListener('click', () => {
    interrupt();
    window.rideAudio?.click();
    overview.showModal();
  });
  $('#guide-overview')?.addEventListener('click', () => {
    guide.close();
    overview.showModal();
  });
  enterBtn.onclick = () => enter(api.nearest);

  // Build waypoints & City Guide entries
  const nav = stops.map((stop, i) => {
    const b = document.createElement('button');
    b.style.setProperty('--stop-accent', stop.color);
    b.innerHTML = '<i></i><span>' + stop.name + '</span>';
    b.setAttribute('aria-label', 'Drive to ' + stop.name);
    b.onclick = () => (Math.abs(api.at - park(i)) < 1.2 ? enter(i) : drive(i));
    $('#waypoints').append(b);

    const item = document.createElement('div');
    item.innerHTML =
      '<button><small>0' +
      (i + 1) +
      '</small><span><strong>' +
      stop.sign +
      '</strong><small>' +
      stop.tag +
      '</small></span><em>Drive</em></button>' +
      '<button aria-label="Enter ' +
      stop.name +
      ' directly">Enter ↗</button>';
    item.firstChild.onclick = () => drive(i);
    item.lastChild.onclick = () => {
      guide.close();
      openRoom(i);
    };
    $('#map-list').append(item);
    return b;
  });

  // Preload room images
  const preloaded = new Map();
  function preload(i) {
    if (!preloaded.has(i)) {
      const img = new Image();
      img.src = stops[i].image;
      preloaded.set(i, img);
    }
    return preloaded.get(i).src;
  }
  // Preload studio immediately
  preload(0);

  // Move room-anchored elements into .place layer
  [$('.photo'), $('.letter'), hot].forEach((n) => n && scene.append(n));

  function openRoom(i, record = true) {
    going = false;
    arrival = pending = -1;
    const stop = stops[i];
    api.at = target = park(i);
    syncPosition();
    api.inside = i;
    api.nearest = i;
    api.entry = 0;

    if (record && location.hash !== '#' + stop.id) {
      history.pushState({ shop: i }, '', '#' + stop.id);
    }

    document.body.classList.add('indoors');
    api.resetView?.();
    street.inert = true;
    room.hidden = false;
    room.dataset.place = stop.id;
    room.style.setProperty('--room-accent', stop.color);

    scene.style.backgroundImage = `url("${preload(i)}")`;
    $('#kind').textContent = `0${i + 1}   /   ${stop.tag}`;
    $('#location').textContent = stop.title;
    $('#description').textContent = stop.description;
    $('#tour').textContent = i === stops.length - 1 ? 'Start over ↺' : 'Next stop →';

    const readBtn = $('.read');
    readBtn.hidden = !stop.book;
    readBtn.textContent = stop.book || '';

    const extraBtn = $('#extra');
    extraBtn.hidden = !stop.demo;
    extraBtn.textContent = stop.demo || '';

    const liveLink = $('#live-link');
    if (liveLink) {
      liveLink.hidden = !stop.liveUrl;
      if (stop.liveUrl) liveLink.href = stop.liveUrl;
    }

    const gitLink = $('#git');
    gitLink.hidden = i !== stops.length - 1 && !stop.repoUrl;
    if (stop.repoUrl) {
      gitLink.href = stop.repoUrl;
      gitLink.textContent = 'View code ↗';
    } else {
      gitLink.href = 'https://github.com/Punith-Gowda-G';
      gitLink.textContent = 'Visit GitHub ↗';
    }

    $('.photo').hidden = i !== 0;
    $('.letter').hidden = i !== stops.length - 1;
    $('#desk-book').hidden = i !== 1 && i !== 3;

    hot.style.left = stop.spot[0] + '%';
    hot.style.top = stop.spot[1] + '%';
    hot.querySelector('span').textContent = stop.object;
    scene.style.setProperty('--center', stop.spot[0] + '%');

    $('#location').focus({ preventScroll: true });
    window.rideAudio?.enter();

    if (!api.reduced) {
      room.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
      scene.animate([{ transform: 'scale(1.075)' }, { transform: 'scale(1)' }], {
        composite: 'add',
        duration: 1050,
        easing: 'cubic-bezier(.16,.84,.3,1)'
      });
    }
  }

  function leave(record = true) {
    if (api.inside < 0) return;
    if (record && location.hash) history.replaceState(null, '', location.pathname + location.search);
    api.resetView?.();
    api.inside = -1;
    api.entry = 0;
    room.hidden = true;
    street.inert = false;
    document.body.classList.remove('indoors');
    syncPosition();
    window.rideAudio?.click();
    if (!api.reduced) street.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 460 });
    nav[api.nearest].focus({ preventScroll: true });
  }

  $('#leave').onclick = () => leave();
  $('#tour').onclick = () => drive(api.inside === stops.length - 1 ? -1 : api.inside + 1);

  const read = () => {
    window.rideAudio?.pageFlip();
    api.read?.(stops[api.inside].id);
  };
  const demo = () => {
    window.rideAudio?.click();
    const id = stops[api.inside].id;
    if (id === 'studio') return overview?.showModal();
    if (id === 'library') return api.openQuiz?.();
    if (id === 'contact') return api.openPostcard?.();
    api.demo?.(id);
  };

  $('#desk-book').onclick = $('.photo').onclick = $('.read').onclick = read;
  $('#extra').onclick = demo;
  hot.onclick = () => {
    const id = stops[api.inside].id;
    if (id === 'studio') return api.read?.('studio', 1);
    if (id === 'library') return api.openQuiz?.();
    if (id === 'contact') return api.openPostcard?.();
    demo();
  };

  // Global keyboard shortcuts
  addEventListener('keydown', (e) => {
    if ($('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (api.inside >= 0) {
      if (e.key === 'Escape') {
        if (room.classList.contains('look')) api.resetView?.();
        else leave();
      }
      return;
    }
    if (['ArrowDown', 'ArrowRight', 'ArrowLeft', 'ArrowUp', 'Home', 'End', ' '].includes(e.key)) {
      if (e.key === ' ' && e.target.closest('button')) return;
      e.preventDefault();
      if (e.repeat) return;
      if (e.key === 'Home') drive(-1);
      else if (e.key === 'End') drive(stops.length - 1);
      else step(['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1);
    } else if (e.key === 'Enter' && !e.target.closest('button,a')) {
      enter(api.nearest);
    } else if (e.key === 'Escape') {
      interrupt();
    }
  });

  // Overview sheet project filter chips
  document.querySelectorAll('.ov-filter').forEach((chip) => {
    chip.onclick = () => {
      document.querySelectorAll('.ov-filter').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const f = chip.dataset.filter;
      document.querySelectorAll('.ov-project').forEach((card) => {
        const match = f === 'all' || (card.dataset.tags || '').includes(f);
        card.hidden = !match;
      });
    };
  });

  // Overview quick-jump to rooms
  document.querySelectorAll('[data-jump-room]').forEach((btn) => {
    btn.onclick = () => {
      const idx = stops.findIndex((s) => s.id === btn.dataset.jumpRoom);
      if (idx >= 0) {
        overview.close();
        openRoom(idx);
      }
    };
  });

  // Copy buttons in overview/contact
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.onclick = async () => {
      const text = btn.dataset.copy;
      const orig = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied ✓';
      } catch {
        btn.textContent = text;
      }
      setTimeout(() => (btn.innerHTML = orig), 1800);
    };
  });

  function byHash() {
    const i = stops.findIndex((s) => location.hash === '#' + s.id);
    if (i >= 0) {
      openRoom(i, false);
      if (new URLSearchParams(location.search).get('view') === '360') $('#focus').click();
    } else if (api.inside >= 0) {
      leave(false);
    }
  }
  addEventListener('popstate', () => {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    byHash();
  });
  addEventListener('DOMContentLoaded', byHash);

  // Subtle room parallax on mouse move
  room.addEventListener('pointermove', (e) => {
    if (api.reduced || api.inside < 0 || room.classList.contains('look') || e.pointerType === 'touch') return;
    const dx = (e.clientX / innerWidth - 0.5) * -18;
    const dy = (e.clientY / innerHeight - 0.5) * -10;
    scene.style.setProperty('--px', dx.toFixed(1) + 'px');
    scene.style.setProperty('--py', dy.toFixed(1) + 'px');
  }, { passive: true });

  // Main animation loop
  let last = 0;
  let prevStop = -2;
  let oldDist = -1;
  let oldSpeed = -1;
  let parked = -1;

  function tick(t) {
    requestAnimationFrame(tick);
    const dt = clamp((t - last) / 1000, 0.001, 0.08);
    last = t;
    if (api.inside >= 0 || guide.open || overview?.open || document.hidden) return;

    const goal = locate(target);
    if (parked >= 0 && Math.abs(park(parked) - api.at) > 13) parked = -1;
    if (manual && t - manual > 320) {
      if (goal !== parked && Math.abs(park(goal) - target) < 8) {
        target = park(goal);
        scrollTo(0, target * scale);
      }
      manual = 0;
    }

    const diff = target - api.at;
    api.targetSpeed = Math.abs(diff);
    const limit = going ? clamp(22 + Math.abs(diff) * 0.58, 22, 96) : 19;
    const travel = clamp(diff * (1 - Math.exp(-dt * 5.6)), -limit * dt, limit * dt);
    api.at = api.reduced || Math.abs(diff) < 0.055 ? target : api.at + travel;
    if (api.at === park(goal) && target === api.at) parked = goal;

    if (going) {
      syncPosition();
      if (api.at === target) {
        if (pending >= 0) {
          if (!api.entry) {
            openTime = t;
            api.entry = 0.001;
          }
          const u = api.reduced ? 1 : clamp((t - openTime) / 880);
          api.entry = Math.max(0.001, u * u * (3 - 2 * u));
          if (u === 1) {
            openRoom(pending);
            return;
          }
        } else {
          going = false;
          arrival = -1;
        }
      }
    }

    api.nearest = locate(api.at);
    const d = api.nearest;
    const meters = Math.round(api.at);
    const kmh = api.speedKmh || 0;

    if (oldDist !== meters || prevStop !== arrival || Math.abs(oldSpeed - kmh) >= 2) {
      oldDist = meters;
      oldSpeed = kmh;
      prevStop = arrival;
      const intro = $('#intro');
      intro.style.opacity = clamp(1 - api.at / 13);
      intro.style.transform = `translateY(${-clamp(api.at / 18, 0, 1) * 28}px)`;

      const close = Math.abs(api.at - park(d)) < 7.5;
      if (Math.abs(api.at - park(d)) < 18) preload(d);

      nav.forEach((n, i) => {
        if (close && i === d) n.setAttribute('aria-current', 'location');
        else n.removeAttribute('aria-current');
        n.classList.toggle('past', api.at >= park(i));
      });
      $('#waypoints').style.setProperty('--distance', clamp((api.at - park(0)) / (end - park(0))) * 100 + '%');
      $('#metres').textContent = String(meters).padStart(3, '0') + ' m';
      const speedEl = $('#speed');
      if (speedEl) speedEl.textContent = String(kmh).padStart(2, '0') + ' km/h';

      $('#hint').textContent =
        going && arrival >= 0
          ? 'Cruising to ' + stops[arrival].sign
          : api.at < 1
          ? 'Scroll to drive ↓'
          : close
          ? (meters === park(d) ? 'Parked · ' : 'Approaching · ') + stops[d].sign
          : nextStop(1) >= 0
          ? 'Next · ' + stops[nextStop(1)].sign
          : 'End of the boulevard';
      $('#prev').disabled = api.at < 0.25;
      $('#next').textContent = api.at >= end - 0.25 ? '↺' : '→';
    }

    if (api.draw) api.draw(t);
    if (api.entry) enterBtn.hidden = true;
    street.classList.toggle('entering', api.entry > 0);
  }
  requestAnimationFrame(tick);
})();
