/* =====================================================================
   PG NIGHT RIDE — Interactive Project Sandboxes
   1. EstateIQ — Live ML House Price Estimator + Feature Breakdown Chart
   2. CricShift — Ball-by-Ball Win Probability Curve & Interactive Chase
   3. Build Lab — Paradise Palace Room Grid & FurEver Appointment Builder
   ===================================================================== */
(() => {
  const $ = (s) => document.querySelector(s);
  const api = window.cityTrip;
  const dialog = $('#try');
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  const formatINR = (lakhs) => {
    if (lakhs >= 100) return `₹${(lakhs / 100).toFixed(2)} Cr`;
    return `₹${lakhs.toFixed(1)} L`;
  };

  /* ---------------- 1. ESTATEIQ ESTIMATOR ---------------- */
  const LOC_RATES = {
    'Indiranagar': 1.48,
    'Koramangala': 1.42,
    'Whitefield': 1.08,
    'JP Nagar': 1.04,
    'Electronic City': 0.82
  };

  const PRESETS = [
    { label: 'BTM 2BHK', loc: 'JP Nagar', sqft: 1180, bhk: 2, bath: 2, age: 4, park: 1 },
    { label: 'Whitefield Villa', loc: 'Whitefield', sqft: 2450, bhk: 4, bath: 4, age: 2, park: 2 },
    { label: 'Indiranagar Loft', loc: 'Indiranagar', sqft: 1850, bhk: 3, bath: 3, age: 1, park: 2 },
    { label: 'EC Starter', loc: 'Electronic City', sqft: 920, bhk: 2, bath: 2, age: 6, park: 1 }
  ];

  function calcEstate() {
    const loc = $('#eiq-loc').value;
    const sqft = Number($('#eiq-sqft').value);
    const bhk = Number($('#eiq-bhk').value);
    const bath = Number($('#eiq-bath').value);
    const age = Number($('#eiq-age').value);
    const park = Number($('#eiq-park').value);

    const baseRate = 0.068; // Lakhs per sq ft baseline
    const areaVal = sqft * baseRate;
    const locMult = LOC_RATES[loc] || 1;
    const locDelta = areaVal * (locMult - 1);
    const roomDelta = (bhk - 2) * 8.5 + (bath - 2) * 3.8 + park * 2.5;
    const ageDelta = -Math.min(age, 18) * 1.45;
    const total = Math.max(24, areaVal + locDelta + roomDelta + ageDelta);

    $('#eiq-sqft-out').textContent = sqft.toLocaleString('en-IN') + ' sq.ft';
    $('#eiq-age-out').textContent = age === 0 ? 'Brand new' : `${age} yrs`;
    $('#eiq-price').textContent = formatINR(total);
    $('#eiq-ppsf').textContent = `≈ ₹${Math.round((total * 100000) / sqft).toLocaleString('en-IN')} / sq.ft`;
    $('#eiq-card-title').textContent = `${bhk} BHK · ${loc}`;
    $('#eiq-card-sub').textContent = `${sqft.toLocaleString('en-IN')} sq.ft · ${bath} Bath · ${park} Parking`;

    const bars = [
      { name: 'Base Area', val: areaVal, max: 200, col: '#4ef2e0' },
      { name: 'Location', val: locDelta, max: 90, col: locDelta >= 0 ? '#ffd25a' : '#ff8a7a' },
      { name: 'Layout', val: roomDelta, max: 40, col: '#9bf2b8' },
      { name: 'Age Adj.', val: ageDelta, max: 30, col: '#ff9b7a' }
    ];
    $('#eiq-breakdown').innerHTML = bars
      .map((b) => {
        const w = clamp((Math.abs(b.val) / b.max) * 100, 6, 100);
        const sign = b.val >= 0 ? '+' : '−';
        return `<div class="bd-row">
          <span>${b.name}</span>
          <div class="bd-track"><div class="bd-fill" style="width:${w}%;background:${b.col}"></div></div>
          <strong>${sign}₹${Math.abs(b.val).toFixed(1)}L</strong>
        </div>`;
      })
      .join('');
  }

  function initEstateUI() {
    const presetWrap = $('#eiq-presets');
    if (presetWrap && !presetWrap.children.length) {
      PRESETS.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'pill-btn';
        btn.textContent = p.label;
        btn.onclick = () => {
          $('#eiq-loc').value = p.loc;
          $('#eiq-sqft').value = p.sqft;
          $('#eiq-bhk').value = p.bhk;
          $('#eiq-bath').value = p.bath;
          $('#eiq-age').value = p.age;
          $('#eiq-park').value = p.park;
          window.rideAudio?.click();
          calcEstate();
        };
        presetWrap.append(btn);
      });
    }
    ['#eiq-loc', '#eiq-sqft', '#eiq-bhk', '#eiq-bath', '#eiq-age', '#eiq-park'].forEach((sel) => {
      const el = $(sel);
      if (el) el.oninput = el.onchange = calcEstate;
    });
    calcEstate();

    // Rotatable 3D glass architectural card
    const stage = $('#eiq-3d');
    if (stage && !stage.dataset.bound) {
      stage.dataset.bound = '1';
      let dragging = false;
      let rx = 8, ry = -12, sx = 0, sy = 0;
      const apply = () => {
        stage.style.setProperty('--rx', rx + 'deg');
        stage.style.setProperty('--ry', ry + 'deg');
      };
      stage.onpointerdown = (e) => { dragging = true; sx = e.clientX; sy = e.clientY; stage.setPointerCapture(e.pointerId); };
      stage.onpointermove = (e) => {
        if (!dragging) return;
        ry = clamp(ry + (e.clientX - sx) * 0.35, -35, 35);
        rx = clamp(rx - (e.clientY - sy) * 0.28, -22, 22);
        sx = e.clientX; sy = e.clientY;
        apply();
      };
      stage.onpointerup = stage.onpointercancel = () => (dragging = false);
      stage.ondblclick = () => { rx = 8; ry = -12; apply(); };
    }
  }

  /* ---------------- 2. CRICSHIFT SIMULATOR ---------------- */
  const TARGET_RUNS = 14;
  const TOTAL_BALLS = 6;
  const MAX_WKTS = 2;
  let csBalls = []; // array of { runs, wkt, label, prob }
  let csRuns = 0;
  let csWkts = 0;

  function calcWinProb(runsNeeded, ballsLeft, wktsLeft) {
    if (runsNeeded <= 0) return 99.6;
    if (ballsLeft <= 0 || wktsLeft <= 0) return 0.4;
    const rrr = (runsNeeded / ballsLeft) * 6;
    // Smooth logistic win-probability curve tuned for thrilling final over
    const z = 1.95 - (rrr - 10.5) * 0.34 + (wktsLeft - 1) * 0.72;
    return clamp((1 / (1 + Math.exp(-z))) * 100, 1.5, 98.5);
  }

  function renderCricket() {
    const ballsPlayed = csBalls.length;
    const ballsLeft = TOTAL_BALLS - ballsPlayed;
    const runsNeeded = Math.max(0, TARGET_RUNS - csRuns);
    const wktsLeft = MAX_WKTS - csWkts;
    const curProb = csBalls.length ? csBalls.at(-1).prob : calcWinProb(TARGET_RUNS, TOTAL_BALLS, MAX_WKTS);
    const rrr = ballsLeft > 0 ? ((runsNeeded / ballsLeft) * 6).toFixed(1) : '—';

    $('#cs-score').textContent =
      runsNeeded === 0
        ? `Target chased! Won with ${ballsLeft} ball${ballsLeft === 1 ? '' : 's'} left`
        : ballsLeft === 0 || wktsLeft === 0
        ? `Defended! Fell short by ${runsNeeded}`
        : `Need ${runsNeeded} off ${ballsLeft} · RRR ${rrr}`;
    $('#cs-prob').textContent = curProb.toFixed(1) + '%';
    $('#cs-prob-bar').style.width = curProb.toFixed(1) + '%';
    $('#cs-wkts').textContent = `${wktsLeft} wicket${wktsLeft === 1 ? '' : 's'} in hand`;

    // Delivery chips
    const feed = $('#cs-feed');
    feed.innerHTML = Array.from({ length: TOTAL_BALLS }, (_, i) => {
      const b = csBalls[i];
      if (!b) return `<span class="cs-dot empty">${i + 1}</span>`;
      const cls = b.wkt ? 'wkt' : b.runs >= 4 ? 'bnd' : 'norm';
      return `<span class="cs-dot ${cls}">${b.label}</span>`;
    }).join('');

    // Live SVG win-probability curve
    const pts = [calcWinProb(TARGET_RUNS, TOTAL_BALLS, MAX_WKTS), ...csBalls.map((b) => b.prob)];
    const W = 420, H = 132, padX = 24, padY = 16;
    const stepX = (W - padX * 2) / TOTAL_BALLS;
    const coords = pts.map((p, i) => [padX + i * stepX, H - padY - (p / 100) * (H - padY * 2)]);
    const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(' ');
    const areaD = `${lineD} L${coords.at(-1)[0].toFixed(1)},${H - padY} L${padX},${H - padY} Z`;

    $('#cs-chart').innerHTML = `
      <line x1="${padX}" y1="${H / 2}" x2="${W - padX}" y2="${H / 2}" stroke="rgba(255,255,255,0.16)" stroke-dasharray="4 4"/>
      <path d="${areaD}" fill="rgba(255,232,122,0.15)"/>
      <path d="${lineD}" fill="none" stroke="#ffe87a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      ${coords
        .map(
          (c, i) =>
            `<circle cx="${c[0]}" cy="${c[1]}" r="${i === coords.length - 1 ? 5.5 : 3.5}" fill="${
              i > 0 && csBalls[i - 1]?.wkt ? '#ff6259' : i > 0 && csBalls[i - 1]?.runs >= 4 ? '#4ef2e0' : '#ffe87a'
            }"/>`
        )
        .join('')}
      <text x="${padX}" y="12" fill="rgba(255,255,255,0.55)" font-size="9" font-family="JetBrains Mono">100%</text>
      <text x="${padX}" y="${H - 4}" fill="rgba(255,255,255,0.55)" font-size="9" font-family="JetBrains Mono">0%</text>
    `;

    const overEnded = runsNeeded === 0 || ballsLeft === 0 || wktsLeft === 0;
    document.querySelectorAll('[data-ball]').forEach((b) => (b.disabled = overEnded));
  }

  function playBall(val) {
    if (csBalls.length >= TOTAL_BALLS || csRuns >= TARGET_RUNS || csWkts >= MAX_WKTS) return;
    const isWkt = val === 'W';
    const runs = isWkt ? 0 : Number(val);
    csRuns += runs;
    if (isWkt) csWkts += 1;
    const left = TOTAL_BALLS - (csBalls.length + 1);
    const needed = Math.max(0, TARGET_RUNS - csRuns);
    const prob = calcWinProb(needed, left, MAX_WKTS - csWkts);
    csBalls.push({ runs, wkt: isWkt, label: isWkt ? 'W' : runs === 0 ? '•' : String(runs), prob });

    const commentary = isWkt
      ? 'WICKET! Big breakthrough — momentum crashes sharply.'
      : runs === 6
      ? 'MAXIMUM! Over the ropes — win probability rockets skyward!'
      : runs === 4
      ? 'FOUR! Pierces the gap and breaks the pressure.'
      : runs === 0
      ? 'Dot ball. Required run rate creeps higher.'
      : `Smart ${runs} run${runs > 1 ? 's' : ''}, keeping the strike ticking.`;
    $('#cs-comment').textContent = commentary;

    if (isWkt) window.rideAudio?.wicket();
    else if (runs >= 4) window.rideAudio?.boundary();
    else window.rideAudio?.click();

    renderCricket();
  }

  function initCricketUI() {
    document.querySelectorAll('[data-ball]').forEach((btn) => {
      btn.onclick = () => playBall(btn.dataset.ball);
    });
    $('#cs-auto').onclick = () => {
      csBalls = []; csRuns = 0; csWkts = 0;
      const script = ['0', '2', 'W', '4', '2', '6'];
      script.forEach((v, idx) => {
        setTimeout(() => {
          if (dialog.open && !$('#replay').hidden) playBall(v);
        }, idx * 420);
      });
    };
    $('#cs-reset').onclick = () => {
      csBalls = []; csRuns = 0; csWkts = 0;
      $('#cs-comment').textContent = 'Bowl any delivery below to watch the live ML win-probability curve bend.';
      renderCricket();
    };
    renderCricket();
  }

  /* ---------------- 3. BUILD LAB SANDBOX ---------------- */
  const hotelRooms = [
    { num: '101', type: 'Deluxe', price: 3200, booked: false },
    { num: '102', type: 'Deluxe', price: 3200, booked: true },
    { num: '103', type: 'Suite', price: 5800, booked: false },
    { num: '104', type: 'King', price: 4500, booked: false },
    { num: '201', type: 'Suite', price: 5800, booked: true },
    { num: '202', type: 'King', price: 4500, booked: false },
    { num: '203', type: 'Executive', price: 6400, booked: false },
    { num: '204', type: 'Deluxe', price: 3200, booked: true }
  ];

  function renderHotel() {
    const grid = $('#hotel-grid');
    if (!grid) return;
    const bookedCount = hotelRooms.filter((r) => r.booked).length;
    const rev = hotelRooms.filter((r) => r.booked).reduce((s, r) => s + r.price, 0);
    $('#hotel-occ').textContent = `${bookedCount}/${hotelRooms.length} occupied · ₹${rev.toLocaleString('en-IN')}/night`;
    grid.innerHTML = hotelRooms
      .map(
        (r, i) => `
      <button type="button" class="room-tile ${r.booked ? 'booked' : ''}" data-rm="${i}">
        <strong>${r.num}</strong>
        <span>${r.type}</span>
        <small>${r.booked ? 'Booked' : '₹' + r.price}</small>
      </button>`
      )
      .join('');
    grid.querySelectorAll('[data-rm]').forEach((b) => {
      b.onclick = () => {
        const idx = Number(b.dataset.rm);
        hotelRooms[idx].booked = !hotelRooms[idx].booked;
        window.rideAudio?.click();
        renderHotel();
      };
    });
  }

  function initBuildLab() {
    renderHotel();
    const tabs = document.querySelectorAll('.bl-tab');
    tabs.forEach((tab) => {
      tab.onclick = () => {
        tabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        $('#bl-hotel').hidden = tab.dataset.tab !== 'hotel';
        $('#bl-furever').hidden = tab.dataset.tab !== 'furever';
        window.rideAudio?.click();
      };
    });
    const petForm = $('#pet-form');
    if (petForm) {
      petForm.onsubmit = (e) => {
        e.preventDefault();
        const name = $('#pet-name').value.trim() || 'Milo';
        const svc = $('#pet-service').value;
        const slot = $('#pet-slot').value;
        $('#pet-ticket').hidden = false;
        $('#pet-ticket').innerHTML = `<strong>Booking confirmed ✓</strong><span>${name} · ${svc} · Tomorrow at ${slot}</span>`;
        window.rideAudio?.boundary();
      };
    }
  }

  /* ---------------- DISPATCHER ---------------- */
  initEstateUI();
  initCricketUI();
  initBuildLab();

  api.demo = (id) => {
    $('#estate-demo').hidden = id !== 'estateiq';
    $('#replay').hidden = id !== 'cricshift';
    $('#buildlab-demo').hidden = id !== 'buildlab';

    if (id === 'estateiq') {
      $('#try-kicker').textContent = 'EstateIQ · Interactive ML Estimator';
      $('#try-title').textContent = 'House Price Predictor';
    } else if (id === 'cricshift') {
      $('#try-kicker').textContent = 'CricShift · Live Probability Engine';
      $('#try-title').textContent = '14 runs off 6 balls';
    } else {
      $('#try-kicker').textContent = 'Build Lab · Flask + SQLite Apps';
      $('#try-title').textContent = 'Live App Sandboxes';
    }

    dialog.showModal();
    dialog.scrollTop = 0;
  };
})();
