/* =====================================================================
   PG NIGHT RIDE — 3D Page-Flipping Case Study Journal Reader
   Interactive SVG Data-Viz Folio Art · Desktop Spread / Mobile Single
   ===================================================================== */
(() => {
  const $ = (s) => document.querySelector(s);
  const api = window.cityTrip;
  const book = $('#reader');
  const volume = $('#volume');
  const page = $('#turning');
  const single = matchMedia('(max-aspect-ratio: 1/1) and (max-width: 820px)');

  const svgArt = {
    skills: `<svg viewBox="0 0 280 140" class="folio-svg" aria-hidden="true">
      <g font-family="JetBrains Mono,monospace" font-size="9" fill="#3b2c1d">
        <text x="8" y="24">Python</text><rect x="74" y="15" width="180" height="10" rx="5" fill="#d9c6a2"/><rect x="74" y="15" width="162" height="10" rx="5" fill="#0d5b54"/>
        <text x="8" y="48">ML / SK</text><rect x="74" y="39" width="180" height="10" rx="5" fill="#d9c6a2"/><rect x="74" y="39" width="144" height="10" rx="5" fill="#8f4b23"/>
        <text x="8" y="72">Flask</text><rect x="74" y="63" width="180" height="10" rx="5" fill="#d9c6a2"/><rect x="74" y="63" width="138" height="10" rx="5" fill="#0d5b54"/>
        <text x="8" y="96">SQL</text><rect x="74" y="87" width="180" height="10" rx="5" fill="#d9c6a2"/><rect x="74" y="87" width="146" height="10" rx="5" fill="#8f4b23"/>
        <text x="8" y="120">HTML/JS</text><rect x="74" y="111" width="180" height="10" rx="5" fill="#d9c6a2"/><rect x="74" y="111" width="152" height="10" rx="5" fill="#0d5b54"/>
      </g>
    </svg>`,
    regression: `<svg viewBox="0 0 280 140" class="folio-svg" aria-hidden="true">
      <line x1="28" y1="118" x2="264" y2="118" stroke="#7d5c3a" stroke-width="1.5"/>
      <line x1="28" y1="14" x2="28" y2="118" stroke="#7d5c3a" stroke-width="1.5"/>
      <line x1="34" y1="108" x2="256" y2="24" stroke="#0d5b54" stroke-width="3" stroke-linecap="round"/>
      <g fill="#a34a26">
        <circle cx="52" cy="96" r="4"/><circle cx="76" cy="99" r="4"/><circle cx="96" cy="79" r="4"/>
        <circle cx="122" cy="82" r="4"/><circle cx="146" cy="63" r="4"/><circle cx="170" cy="61" r="4"/>
        <circle cx="195" cy="46" r="4"/><circle cx="218" cy="48" r="4"/><circle cx="242" cy="27" r="4"/>
      </g>
      <text x="148" y="134" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="10" fill="#6b4b2d">Area (sq.ft) → Predicted Valuation (₹)</text>
    </svg>`,
    prob: `<svg viewBox="0 0 280 140" class="folio-svg" aria-hidden="true">
      <line x1="26" y1="114" x2="262" y2="114" stroke="#7d5c3a" stroke-width="1.3"/>
      <line x1="26" y1="64" x2="262" y2="64" stroke="#8a7251" stroke-dasharray="4 4" stroke-width="1"/>
      <path d="M26 78 C 68 82, 92 96, 126 88 C 158 80, 174 42, 206 38 C 228 36, 244 26, 262 18" fill="none" stroke="#0d5b54" stroke-width="3"/>
      <path d="M26 78 C 68 82, 92 96, 126 88 C 158 80, 174 42, 206 38 C 228 36, 244 26, 262 18 L 262 114 L 26 114 Z" fill="#0d5b54" fill-opacity="0.14"/>
      <circle cx="174" cy="46" r="5" fill="#b34420"/>
      <text x="174" y="34" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="9" fill="#b34420">FOUR +31%</text>
      <text x="144" y="132" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="10" fill="#6b4b2d">Over 20 · Win Probability Shift</text>
    </svg>`,
    schema: `<svg viewBox="0 0 280 140" class="folio-svg" aria-hidden="true">
      <g font-family="JetBrains Mono,monospace" font-size="9">
        <rect x="14" y="26" width="84" height="58" rx="6" fill="#fff7e5" stroke="#0d5b54" stroke-width="2"/>
        <text x="56" y="44" text-anchor="middle" font-weight="700" fill="#0d5b54">GUEST / PET</text>
        <text x="24" y="61" fill="#4a3928">id · name</text><text x="24" y="75" fill="#4a3928">contact</text>
        <rect x="182" y="26" width="84" height="58" rx="6" fill="#fff7e5" stroke="#8f4b23" stroke-width="2"/>
        <text x="224" y="44" text-anchor="middle" font-weight="700" fill="#8f4b23">BOOKING</text>
        <text x="192" y="61" fill="#4a3928">room_id</text><text x="192" y="75" fill="#4a3928">slot · status</text>
        <line x1="98" y1="55" x2="182" y2="55" stroke="#3b2c1d" stroke-width="1.6"/>
        <text x="140" y="48" text-anchor="middle" fill="#6b4b2d">1 → N</text>
        <rect x="92" y="102" width="96" height="24" rx="12" fill="#0d5b54"/>
        <text x="140" y="117" text-anchor="middle" fill="#fff7e5">FLASK + SQLITE</text>
      </g>
    </svg>`,
    award: `<svg viewBox="0 0 280 140" class="folio-svg" aria-hidden="true">
      <circle cx="140" cy="62" r="40" fill="#f3d8a3" stroke="#8f4b23" stroke-width="2.5"/>
      <text x="140" y="60" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="24" fill="#322416">8.98</text>
      <text x="140" y="78" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="8.5" fill="#7c4724">CGPA / 10.0</text>
      <text x="140" y="122" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="11" fill="#593c23">B.E. Computer Science · KSSEM</text>
    </svg>`
  };

  const chapters = {
    studio: [
      ['01 · Studio Journal', 'Punith Gowda G', 'AI/ML & Full-Stack', "I'm a final-year Computer Science & Engineering student at K S School of Engineering and Management, Bengaluru. I build machine learning systems and clean full-stack interfaces that turn real-world data into decisions.", 'Across 15+ projects, 350+ DSA problems, and 4 hackathons, my goal stays consistent: take ideas from raw notebooks to dependable, shipped software.'],
      ['02 · Technical Stack', 'Python & ML', 'From data to deployment', 'My core toolkit pairs Python, NumPy, Pandas, and Scikit-Learn with Flask, SQLite, and MySQL. I care as much about clean data pipelines and sound evaluation as the UI on top.', 'AWS Academy Cloud Foundations & Developing certifications ground my deployment workflow.', 'skills'],
      ['03 · Engineering Craft', 'Competitive Coding', 'Consistency compounds', 'I actively practice algorithms across LeetCode (350+ solved), CodeChef (1600 rating), HackerRank (5 gold badges), GeeksforGeeks, and Kaggle.', 'This discipline helps me write faster, cleaner backend routes and debug edge cases calmly under hackathon deadlines.']
    ],
    estateiq: [
      ['01 · ML Case Study', 'EstateIQ', 'Fair pricing from data', 'Property prices often swing wildly based on neighborhood perception instead of measurable features. EstateIQ translates square footage, bedrooms, bathrooms, and location tier into a grounded valuation.', 'Designed for buyers and sellers who want explainable numbers instead of guesswork.'],
      ['02 · Modeling', 'Regression Engine', 'Interpretable features', 'Using regression modeling in Python and Scikit-Learn, the predictor weighs usable area alongside location multipliers and property age so each slider shift tells a clear story.', 'Use the interactive sandbox to test how upgrading from 2 BHK to 3 BHK or moving to Whitefield changes the estimate.', 'regression'],
      ['03 · Architecture', 'Flask Web App', 'Clean request loop', 'A lightweight Flask server hosts the trained pipeline and serves an instant interactive web form deployed live on Vercel.', 'Fast response times, responsive UI, and clear Indian Rupee (Lakh / Crore) formatting make valuations readable at a glance.']
    ],
    library: [
      ['01 · Academic Archive', 'Education', 'KSSEM · 2023–2027', 'Pursuing B.E. in Computer Science & Engineering at K S School of Engineering and Management (VTU) with an 8.98 / 10 CGPA.', 'Earlier foundations: PU College Science at BGS (94%, 2021–2023) and SSLC at Jain Vidyaniketan (95%, 2020).', 'award'],
      ['02 · Certifications', 'Verified Skills', 'Cloud & AI credentials', '• AWS Cloud Developing — AWS Academy (2026)\n• AWS Cloud Foundations — AWS Academy (2026)\n• Explore Machine Learning — Infosys Springboard (2026)\n• AI Fundamentals — IBM SkillsBuild (2024)', 'Each certification was paired with practical mini-builds to keep theory connected to implementation.'],
      ['03 · Milestones', 'Achievements', 'Beyond coursework', 'Top rank in college competitive programming, intercollegiate hackathon finalist/winner, technical paper presentation, core organizing team for tech fest, and leading hands-on ML & Web workshops.', 'Test your intuition in the interactive Library Quiz right inside this room!']
    ],
    cricshift: [
      ['01 · Flagship ML', 'CricShift', 'When did the chase turn?', 'A raw scoreboard only tells you the total. It hides the quiet spell of dot balls that chokes a chase, or the single boundary that tilts the entire match.', 'CricShift pairs a ball-by-ball win probability engine with live momentum analysis to surface every turning point.'],
      ['02 · Probability Model', 'Reading Pressure', 'Wickets, balls & rate', 'Historical match data feeds features like required run rate, balls remaining, wickets in hand, and recent scoring bursts across the last over.', 'Try stepping through the sample 8-off-6 final over—or play custom deliveries—to watch the probability curve react live.', 'prob'],
      ['03 · Stack & Delivery', 'Production Build', 'Python · Scikit-Learn · Flask', 'Built with Python, Pandas, Scikit-Learn, and Flask, deployed live on Render at cricshift-1.onrender.com.', 'Designed to make machine learning outputs intuitive and exciting for everyday cricket fans.']
    ],
    buildlab: [
      ['01 · Full-Stack Lab', 'Web Systems', 'End-to-end products', 'Alongside ML models, I build clean CRUD and scheduling platforms using Flask, SQLite, Bootstrap, and custom CSS.', 'Two highlighted builds: Paradise Palace Hotel Management System and FurEver Pet Care platform.'],
      ['02 · Hotel System', 'Paradise Palace', 'Booking & room states', 'Manages room availability (101–204), guest records, check-ins, and pricing summaries through a clean admin panel.', 'Relational SQLite tables keep room status synchronized to prevent overlapping bookings.', 'schema'],
      ['03 · Pet Care App', 'FurEver Pet Care', 'Appointments & profiles', 'A friendly booking flow connecting pet owners with grooming and vet checkups, paired with an admin dashboard tracking customers, pets, and visit slots.', 'Open the Build Lab sandbox to test both interactive room booking and pet scheduling previews!']
    ],
    contact: [
      ['01 · Post Office', "Let's Connect", 'Bengaluru, India', 'Available for AI/ML engineering, software development internships, full-time roles, and collaborative side projects.', 'Email: punithgowdag789@gmail.com\nPhone: +91 7899688155\nGitHub: github.com/Punith-Gowda-G']
    ]
  };

  const titles = {
    studio: 'Studio Journal',
    estateiq: 'EstateIQ Case Study',
    library: 'Study Notes',
    cricshift: 'CricShift Case Study',
    buildlab: 'Build Lab Notes',
    contact: 'Directory'
  };

  const left = $('.leaf.left');
  const right = $('.leaf.right');
  const next = $('#next-spread');
  const prev = $('#last-spread');
  let id = 'studio';
  let index = 0;
  let busy = false;
  let swipeStart = null;
  let lastWheel = 0;

  function sheet(i, rightSide) {
    const entry = chapters[id][i];
    const [label, title, heading, p1, p2, artKey] = entry;
    const stop = api.stops.find((s) => s.id === id);
    const folio = String(i * 2 + (rightSide ? 2 : 1)).padStart(2, '0');

    let action = '';
    if (i === chapters[id].length - 1) {
      if (id === 'studio') action = `<a href="https://github.com/Punith-Gowda-G" target="_blank" rel="noopener">Explore GitHub ↗</a>`;
      else if (id === 'library') action = `<button class="from-book" data-act="quiz">Take Library Quiz ↗</button>`;
      else if (id === 'contact') action = `<button class="from-book" data-act="postcard">Write Postcard ↗</button>`;
      else action = `<button class="from-book" data-act="demo">Launch Interactive Demo ↗</button>`;
    } else if (stop?.liveUrl && i === 0) {
      action = `<a href="${stop.liveUrl}" target="_blank" rel="noopener">Open live app ↗</a>`;
    }

    let visual = '';
    if (artKey && svgArt[artKey]) {
      visual = svgArt[artKey];
    } else if (id === 'studio' && i === 0) {
      visual = `<img src="assets/images/profile.png" alt="Punith Gowda G" class="personal" onerror="this.src='assets/images/profile.jpg'">`;
    } else if (stop?.image) {
      visual = `<img src="${stop.image}" alt="">`;
    }

    const p1Html = p1.replace(/\n/g, '<br>');
    const p2Html = (p2 || '').replace(/\n/g, '<br>');
    const titlePage = `<div class="running">${label}</div><h3>${title}</h3>${visual}<i class="byline">Punith Gowda G</i>`;
    const copy = `<div class="running">${single.matches ? label : titles[id]}</div><h4>${heading}</h4><p>${p1Html}</p><p>${p2Html}</p>${action}`;

    return `<article>${single.matches || rightSide ? copy : titlePage}<small>${single.matches ? i + 1 : folio}</small></article>`;
  }

  function settle() {
    left.innerHTML = single.matches ? '' : sheet(index, false);
    right.innerHTML = sheet(index, true);
    $('#counter').textContent = `${index + 1} / ${chapters[id].length}`;
    next.disabled = index === chapters[id].length - 1;
    prev.disabled = index === 0;
    page.style.display = 'none';
    busy = false;
  }

  function flip(dir) {
    const to = index + dir;
    if (busy || to < 0 || to >= chapters[id].length) return;
    busy = true;
    window.rideAudio?.pageFlip();
    const front = $('.front');
    const back = $('.reverse');
    const forward = dir > 0;

    if (!single.matches) {
      front.innerHTML = sheet(forward ? index : to, true);
      back.innerHTML = sheet(forward ? to : index, false);
      if (forward) right.innerHTML = sheet(to, true);
      else left.innerHTML = sheet(to, false);
    } else {
      front.innerHTML = sheet(forward ? index : to, true);
      back.innerHTML = '';
      if (forward) right.innerHTML = sheet(to, true);
    }

    index = to;
    if (api.reduced) return settle();
    page.style.display = 'block';
    const anim = page.animate(
      [
        { transform: 'rotateY(0deg)' },
        { transform: 'rotateY(-52deg) skewY(-2deg)', offset: 0.32 },
        { transform: 'rotateY(-96deg) skewY(-3deg)', offset: 0.53 },
        { transform: 'rotateY(-139deg) skewY(-2deg)', offset: 0.72 },
        { transform: 'rotateY(-180deg)' }
      ],
      { duration: 720, direction: forward ? 'normal' : 'reverse', easing: 'cubic-bezier(.38,.08,.28,1)' }
    );
    for (const face of [front, back]) {
      face.animate({ filter: ['brightness(1)', 'brightness(.76)', 'brightness(1)'] }, { duration: 720 });
    }
    anim.onfinish = settle;
  }

  api.read = (subject, spread = 0) => {
    id = chapters[subject] ? subject : 'studio';
    index = Math.min(spread, chapters[id].length - 1);
    $('#book-title').textContent = titles[id];
    book.showModal();
    settle();
  };

  next.onclick = () => flip(1);
  prev.onclick = () => flip(-1);
  $('#put-down').onclick = () => book.close();
  book.onclose = () => {
    page.getAnimations().forEach((a) => a.cancel());
    busy = false;
  };
  single.onchange = () => {
    if (book.open) settle();
  };
  book.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      flip(e.key === 'ArrowRight' ? 1 : -1);
    }
  });
  book.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return;
      e.preventDefault();
      const now = performance.now();
      if (Math.abs(e.deltaY) > 12 && now - lastWheel > 480 && !busy) flip(Math.sign(e.deltaY));
      lastWheel = now;
    },
    { passive: false }
  );

  volume.onpointerdown = (e) => {
    swipeStart = e.clientX;
  };
  volume.onpointerup = (e) => {
    if (e.target.closest('a,button') || swipeStart === null) return;
    const dx = e.clientX - swipeStart;
    swipeStart = null;
    const bounds = volume.getBoundingClientRect();
    flip(Math.abs(dx) > 26 ? -Math.sign(dx) : e.clientX < bounds.left + bounds.width * 0.5 ? -1 : 1);
  };
  volume.onclick = (e) => {
    const b = e.target.closest('.from-book');
    if (!b) return;
    book.close();
    if (b.dataset.act === 'quiz') api.openQuiz?.();
    else if (b.dataset.act === 'postcard') api.openPostcard?.();
    else api.demo?.(id);
  };
})();
