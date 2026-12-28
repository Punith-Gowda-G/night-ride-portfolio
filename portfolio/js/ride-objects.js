/* =====================================================================
   PG NIGHT RIDE — 360° Room Collections, Library Quiz, Postcard & Keepsake
   ===================================================================== */
(() => {
  const api = window.cityTrip;
  const $ = (s) => document.querySelector(s);
  const activity = $('#activity');
  const body = $('#assignment');
  const menu = $('#collection');

  function page(tag, title) {
    $('#activity-tag').textContent = tag;
    $('#activity-title').textContent = title;
    body.replaceChildren();
    if (!activity.open) activity.showModal();
    activity.scrollTop = 0;
  }

  function add(tag, text = '', parent = body) {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }

  function btn(text, fn, parent = body) {
    const b = add('button', text, parent);
    b.type = 'button';
    b.onclick = (e) => {
      window.rideAudio?.click();
      fn(e);
    };
    return b;
  }

  async function copy(b, text) {
    try {
      await navigator.clipboard.writeText(text);
      b.textContent = 'Copied ✓';
    } catch {
      const ta = add('textarea', text);
      ta.readOnly = true;
      ta.select();
      b.textContent = 'Select & copy below';
    }
  }

  /* ---------------- INTERACTIVE ML & CS QUIZ ---------------- */
  const questions = [
    [
      'In CricShift, which signal rises sharply after consecutive dot balls?',
      ['Required run rate', 'Bowler injury risk', 'Boundary percentage'],
      0,
      'Fewer balls left for the same target drives required run rate up and drops the batting win probability.'
    ],
    [
      'Which model family best fits EstateIQ continuous price estimation?',
      ['K-Means clustering', 'Regression modeling', 'Apriori rules'],
      1,
      'House prices are continuous numeric targets, so regression models map features like area and location to ₹ values.'
    ],
    [
      'Which database powers local development in Paradise Palace & FurEver?',
      ['SQLite', 'Neo4j', 'Cassandra'],
      0,
      'Both Flask web apps use SQLite for lightweight, reliable relational storage of bookings, rooms, and pet profiles.'
    ],
    [
      'What is Punith’s current B.E. CSE CGPA at KSSEM?',
      ['8.12 / 10', '8.98 / 10', '9.64 / 10'],
      1,
      'Punith holds an 8.98 / 10 CGPA in B.E. Computer Science & Engineering at K S School of Engineering and Management.'
    ]
  ];

  function openQuiz(i = 0, score = 0) {
    if (i === questions.length) {
      page('City Library · Results', `${score} / ${questions.length} correct`);
      add(
        'p',
        score === questions.length
          ? 'Flawless run! You know both the ML math and Punith’s stack inside out.'
          : 'Great try! Flip through the Study Notes journal or take another shot.'
      );
      btn('Open study notes', () => { activity.close(); api.read('library', 0); });
      btn('Retry quiz', () => openQuiz(0, 0));
      return;
    }
    const [q, opts, correct, reason] = questions[i];
    page(`Library Quiz · ${i + 1} of ${questions.length}`, q);
    const wrap = add('div', '', body);
    wrap.className = 'quiz-choices';
    opts.forEach((label, j) => {
      const b = add('button', label, wrap);
      b.type = 'button';
      b.onclick = () => {
        [...wrap.children].forEach((x) => (x.disabled = true));
        wrap.children[correct].classList.add('correct');
        if (j === correct) window.rideAudio?.boundary();
        else window.rideAudio?.wicket();
        const note = add('p', (j === correct ? 'Correct! ' : 'Not quite. ') + reason);
        note.setAttribute('role', 'status');
        btn(i === questions.length - 1 ? 'See results' : 'Next question →', () =>
          openQuiz(i + 1, score + Number(j === correct))
        ).focus();
      };
    });
  }

  /* ---------------- PRIVATE POSTCARD COMPOSER ---------------- */
  let sender = '';
  let msg = '';
  function openPostcard() {
    page('Post Office · Draft', 'Write a postcard');
    add('p', 'Draft a quick note privately on this page, then copy or send via email.');
    const l1 = add('label', 'Your name (optional)');
    const i1 = add('input', '', l1);
    i1.value = sender;
    i1.maxLength = 60;
    i1.placeholder = 'e.g. Recruiter / Teammate';
    i1.oninput = () => (sender = i1.value);

    const l2 = add('label', 'Message');
    const i2 = add('textarea', '', l2);
    i2.value = msg;
    i2.maxLength = 600;
    i2.placeholder = 'Hi Punith, loved exploring the Night Ride portfolio...';
    i2.oninput = () => (msg = i2.value);

    btn('Preview postcard →', () => {
      if (!msg.trim()) {
        i2.focus();
        return;
      }
      page('Postcard Preview · Unsent', 'To Punith Gowda G');
      const full = `Hi Punith,\n\n${msg.trim()}${sender.trim() ? '\n\n— ' + sender.trim() : ''}`;
      const card = add('div', full);
      card.className = 'postcard';
      btn('Copy message', (e) => copy(e?.currentTarget || body.querySelector('button'), full));
      btn('Send via Email ↗', () => {
        window.location.href = `mailto:punithgowdag789@gmail.com?subject=${encodeURIComponent(
          'Hello from Night Ride Portfolio'
        )}&body=${encodeURIComponent(full)}`;
      });
      btn('Edit draft', openPostcard);
    });
  }

  /* ---------------- ADDRESS BOOK + VCARD ---------------- */
  function openAddress() {
    page('Post Office · Directory', 'Punith Gowda G');
    add('p', 'AI/ML Engineer & Full Stack Developer · Bengaluru, India');
    add('p', 'punithgowdag789@gmail.com  ·  +91 7899688155');
    const row = add('div');
    row.className = 'act-row';
    btn('Copy email', () => copy(row.children[0], 'punithgowdag789@gmail.com'), row);
    btn('Copy GitHub', () => copy(row.children[1], 'https://github.com/Punith-Gowda-G'), row);

    const vcf = add('a', 'Save contact (.vcf)', row);
    vcf.href =
      'data:text/vcard;charset=utf-8,' +
      encodeURIComponent(
        [
          'BEGIN:VCARD',
          'VERSION:3.0',
          'FN:Punith Gowda G',
          'N:G;Punith Gowda;;;',
          'TITLE:AI/ML Engineer & Full Stack Developer',
          'EMAIL:punithgowdag789@gmail.com',
          'TEL:+917899688155',
          'URL:https://github.com/Punith-Gowda-G',
          'ADR:;;Bengaluru;Karnataka;;India',
          'END:VCARD',
          ''
        ].join('\r\n')
      );
    vcf.download = 'Punith-Gowda-G.vcf';

    const pdf = add('a', 'Download Resume PDF', row);
    pdf.href = 'assets/resume/resume.pdf';
    pdf.download = 'Punith-Gowda-G-Resume.pdf';
  }

  /* ---------------- KEEPSAKE SOUVENIR POSTER ---------------- */
  function openSouvenir() {
    page('Post Office · Keepsake', 'Night Ride Souvenir');
    add('p', 'A downloadable postcard captured from tonight’s drive through Bengaluru.');
    const c = add('canvas');
    c.width = 1200;
    c.height = 760;
    const g = c.getContext('2d');

    const img = new Image();
    img.onload = () => {
      g.fillStyle = '#08101e';
      g.fillRect(0, 0, 1200, 760);

      // Warm cream polaroid frame
      g.fillStyle = '#fff3d6';
      g.fillRect(28, 28, 1144, 704);
      g.drawImage(img, 52, 52, 1096, 535);

      // Subtle film gradient over photo bottom
      const ov = g.createLinearGradient(0, 440, 0, 587);
      ov.addColorStop(0, 'rgba(0,0,0,0)');
      ov.addColorStop(1, 'rgba(5,10,20,0.62)');
      g.fillStyle = ov;
      g.fillRect(52, 52, 1096, 535);

      g.fillStyle = '#ffd25a';
      g.font = '700 18px "JetBrains Mono", monospace';
      g.fillText('BENGALURU · NIGHT RIDE EDITION · PG 01', 78, 560);

      g.fillStyle = '#121a28';
      g.font = '700 50px Georgia, serif';
      g.fillText('Night Ride / Punith Gowda G', 56, 658);

      g.fillStyle = '#536074';
      g.font = '500 22px "Inter", Arial, sans-serif';
      g.fillText('github.com/Punith-Gowda-G   ·   punithgowdag789@gmail.com', 56, 698);

      const dl = add('a', 'Download Keepsake (.jpg)');
      dl.className = 'primary-act';
      dl.href = c.toDataURL('image/jpeg', 0.94);
      dl.download = 'Punith-Night-Ride.jpg';
    };
    img.src = 'assets/ride/room-studio.jpg';
  }

  api.openQuiz = openQuiz;
  api.openPostcard = openPostcard;

  const item = (angle, pitch, label, detail, open) => ({ angle, pitch, label, detail, open });

  api.collections = [
    // 0: Studio
    [
      item(0, 6, 'Studio journal', 'About Punith Gowda G', () => api.read('studio', 0)),
      item(62, -6, 'Quick overview', 'Full Bento portfolio sheet', () => api.openOverview?.()),
      item(128, 4, 'Technical stack', 'Python, ML, Flask & SQL', () => api.read('studio', 1)),
      item(195, -8, 'Coding profiles', 'LeetCode, CodeChef, HackerRank', () => api.read('studio', 2)),
      item(278, 0, 'Resume PDF', 'Download full CV', () => window.open('assets/resume/resume.pdf', '_blank'))
    ],
    // 1: EstateIQ
    [
      item(-18, -4, 'House Price Estimator', 'Interactive ₹ valuation sandbox', () => api.demo('estateiq')),
      item(56, 8, 'Regression case study', 'Read how features are weighted', () => api.read('estateiq', 1)),
      item(148, -6, 'Live app ↗', 'house-price-predictor on Vercel', () => window.open('https://house-price-predictor-six-nu.vercel.app/', '_blank')),
      item(242, 4, 'GitHub repository', 'Inspect source code', () => window.open('https://github.com/Punith-Gowda-G/House_price_predictor', '_blank'))
    ],
    // 2: Library
    [
      item(-26, -8, 'Education timeline', 'KSSEM CGPA 8.98 / 10', () => api.read('library', 0)),
      item(36, 6, 'Certifications', 'AWS, Infosys Springboard & IBM', () => api.read('library', 1)),
      item(122, -6, 'Library ML Quiz', 'Test your knowledge (4 Qs)', () => openQuiz(0, 0)),
      item(224, 4, 'Achievements', 'Hackathons, papers & fests', () => api.read('library', 2))
    ],
    // 3: CricShift
    [
      item(0, -6, 'Simulate a chase', 'Play live 6-ball probability model', () => api.demo('cricshift')),
      item(84, 6, 'Match engine notes', 'Momentum & required run rate', () => api.read('cricshift', 1)),
      item(176, -4, 'Live CricShift ↗', 'cricshift-1.onrender.com', () => window.open('https://cricshift-1.onrender.com', '_blank')),
      item(274, 4, 'Source repository', 'Cricket-Pro-app on GitHub', () => window.open('https://github.com/Punith-Gowda-G/Cricket-Pro-app', '_blank'))
    ],
    // 4: Build Lab
    [
      item(-22, -4, 'Live sandboxes', 'Paradise Palace & FurEver Pet Care', () => api.demo('buildlab')),
      item(68, 6, 'Architecture notes', 'Flask + SQLite relational schema', () => api.read('buildlab', 1)),
      item(160, -6, 'Hotel live app ↗', 'paradisepalace.vercel.app', () => window.open('https://paradisepalace.vercel.app/', '_blank')),
      item(256, 4, 'FurEver live app ↗', 'furever-pet-care.vercel.app', () => window.open('https://furever-pet-care.vercel.app', '_blank'))
    ],
    // 5: Contact
    [
      item(-18, -8, 'Write a postcard', 'Private draft & email sender', openPostcard),
      item(52, -2, 'Address book', 'Copy email, GitHub & .vcf card', openAddress),
      item(144, 6, 'Take a souvenir', 'Download Night Ride keepsake', openSouvenir),
      item(246, -6, 'Visit GitHub ↗', 'github.com/Punith-Gowda-G', () => window.open('https://github.com/Punith-Gowda-G', '_blank'))
    ]
  ];

  api.pick = (i) => api.collections[api.inside][i].open();

  $('#object-list').onclick = () => {
    const r = api.inside;
    const items = $('#items');
    $('#collection-title').textContent = [
      'Studio Guide',
      'EstateIQ Modules',
      'Library Catalogue',
      'Match Centre',
      'Build Lab Stations',
      'Postal Services'
    ][r];
    $('#collection-tag').textContent = `${api.stops[r].sign}   /   360°`;
    items.replaceChildren();
    for (const o of api.collections[r]) {
      const b = add('button', '', items);
      b.type = 'button';
      b.onclick = () => {
        menu.close();
        o.open();
      };
      add('b', o.label, b);
      add('span', o.detail, b);
    }
    menu.showModal();
  };
})();
