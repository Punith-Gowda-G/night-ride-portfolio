/* =====================================================================
   PG NIGHT RIDE — Real-Time 3D Perspective Wet-Asphalt City Engine
   Zero external libraries · 60 FPS · Realistic Architecture & Foliage
   ===================================================================== */
(() => {
  const canvas = document.getElementById('city');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });

  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;

  let W = innerWidth;
  let H = innerHeight;
  let DPR = Math.min(2, window.devicePixelRatio || 1);

  const MOODS = {
    midnight: {
      skyTop: '#060a22',
      skyMid: '#151438',
      skyBot: '#34204f',
      horizonGlow: 'rgba(255, 186, 86, 0.34)',
      horizonGlow2: 'rgba(46, 224, 236, 0.24)',
      horizonGlow3: 'rgba(245, 78, 162, 0.18)',
      fogHex: '#231c3d',
      roadFar: '#27264a',
      roadMid: '#141928',
      roadNear: '#090a16',
      sidewalkTop: '#1b2232',
      sidewalkEdge: '#2d374c',
      buildingFront: '#14192d',
      buildingSide: '#1c243d',
      buildingTrim: '#34415e',
      concreteFront: '#1d2230',
      concreteSide: '#293044',
      brickFront: '#261b26',
      brickSide: '#362633',
      glassTop: '#1d3254',
      glassBot: '#0f182a',
      lamp: '#ffd46e',
      lampAlt: '#5aefff',
      moonColor: '#ffe9c4',
      moonRim: '#9ac6ff',
      foliageDeep: '#09161a',
      foliageMid: '#132d2b',
      foliageLight: '#244e40',
      foliageRim: '#5c8c9c',
      trunkDark: '#1c1719',
      trunkMid: '#312829',
      rainAlpha: 0.24,
      rainCount: 100,
      starAlpha: 0.9,
      heroPaint: '#f4b534',
      heroShade: '#a45b16',
      palette: ['#ff5aa5', '#38e8ff', '#ffd45e', '#74f2b8', '#a87dff', '#ff825c', '#62aaff']
    },
    monsoon: {
      skyTop: '#041224',
      skyMid: '#0b2940',
      skyBot: '#184857',
      horizonGlow: 'rgba(56, 238, 218, 0.34)',
      horizonGlow2: 'rgba(110, 140, 255, 0.26)',
      horizonGlow3: 'rgba(255, 102, 168, 0.16)',
      fogHex: '#103142',
      roadFar: '#1a4252',
      roadMid: '#0e222e',
      roadNear: '#050d16',
      sidewalkTop: '#132430',
      sidewalkEdge: '#263e4d',
      buildingFront: '#0f1d2c',
      buildingSide: '#162a3d',
      buildingTrim: '#2d4b60',
      concreteFront: '#15222c',
      concreteSide: '#1f313e',
      brickFront: '#1a1f2d',
      brickSide: '#252d3e',
      glassTop: '#163d52',
      glassBot: '#091a26',
      lamp: '#86f9ff',
      lampAlt: '#ff8bc7',
      moonColor: '#d8f6ff',
      moonRim: '#7bdbf2',
      foliageDeep: '#06181a',
      foliageMid: '#0f302c',
      foliageLight: '#1f5244',
      foliageRim: '#5ea8b4',
      trunkDark: '#14171a',
      trunkMid: '#262b2d',
      rainAlpha: 0.44,
      rainCount: 185,
      starAlpha: 0.38,
      heroPaint: '#ffcb47',
      heroShade: '#a66b12',
      palette: ['#32f2d0', '#ff64a6', '#56b8ff', '#9bf284', '#ffaa5e', '#b88cff', '#6ee5ff']
    },
    dusk: {
      skyTop: '#170a2b',
      skyMid: '#441a46',
      skyBot: '#ad3e56',
      horizonGlow: 'rgba(255, 168, 82, 0.50)',
      horizonGlow2: 'rgba(255, 78, 148, 0.34)',
      horizonGlow3: 'rgba(92, 220, 255, 0.20)',
      fogHex: '#5c2642',
      roadFar: '#5e2c49',
      roadMid: '#281529',
      roadNear: '#110818',
      sidewalkTop: '#261829',
      sidewalkEdge: '#442b42',
      buildingFront: '#22142b',
      buildingSide: '#321d3c',
      buildingTrim: '#57365a',
      concreteFront: '#2a1d2d',
      concreteSide: '#3c293f',
      brickFront: '#381c2b',
      brickSide: '#4d2738',
      glassTop: '#4c2c52',
      glassBot: '#1d1129',
      lamp: '#ffc273',
      lampAlt: '#ff6ba8',
      moonColor: '#ffe4c4',
      moonRim: '#ffad8c',
      foliageDeep: '#121218',
      foliageMid: '#222826',
      foliageLight: '#3c4534',
      foliageRim: '#b57b78',
      trunkDark: '#211518',
      trunkMid: '#3a2426',
      rainAlpha: 0.16,
      rainCount: 55,
      starAlpha: 0.65,
      heroPaint: '#ffc845',
      heroShade: '#b84f14',
      palette: ['#ff7452', '#ff549c', '#ffd964', '#56ebff', '#c982ff', '#7cf2c4', '#ffab70']
    }
  };

  let moodKey = 'midnight';
  let mood = MOODS.midnight;

  // Color utilities with lightweight RGB caching
  const rgbCache = new Map();
  function hexToRgb(hex) {
    let cached = rgbCache.get(hex);
    if (cached) return cached;
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    cached = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    rgbCache.set(hex, cached);
    return cached;
  }

  function hexToRgba(hex, a) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${a.toFixed(3)})`;
  }

  function mixHex(hexA, hexB, t, a = 1) {
    const [r1, g1, b1] = hexToRgb(hexA);
    const [r2, g2, b2] = hexToRgb(hexB);
    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);
    return a >= 0.999 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${a.toFixed(3)})`;
  }

  function mulberry32(a) {
    return () => {
      let t = (a += 0x6d2b79f5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rng = mulberry32(20261226);

  // Camera & parallax
  const pointer = { nx: 0, ny: 0, tx: 0, ty: 0 };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointer.tx = clamp((e.clientX / W) * 2 - 1, -1, 1);
    pointer.ty = clamp((e.clientY / H) * 2 - 1, -1, 1);
  }, { passive: true });
  addEventListener('pointerleave', () => {
    pointer.tx = 0;
    pointer.ty = 0;
  });

  // Procedural stars
  const stars = Array.from({ length: 130 }, () => ({
    x: rng(),
    y: rng() * 0.44,
    r: 0.55 + rng() * 1.45,
    twinkle: rng() * Math.PI * 2,
    speed: 0.6 + rng() * 1.8
  }));

  // Far layered Bengaluru-inspired skyline silhouettes (back + mid)
  const skylineBack = [];
  for (let i = 0; i < 46; i++) {
    const isTower = i === 11 || i === 27 || i === 38;
    const isDome = i === 19;
    const h = isTower ? 0.16 + rng() * 0.05 : isDome ? 0.11 : 0.032 + rng() * 0.095;
    skylineBack.push({
      x: i / 46,
      w: 0.017 + rng() * 0.021,
      h,
      isTower,
      isDome,
      hasStep: !isDome && rng() < 0.5,
      blink: rng() < 0.34,
      litBands: Math.floor(2 + rng() * 4),
      seed: rng()
    });
  }

  // World entities (built lazily once window.cityTrip.stops is known)
  let worldBuilt = false;
  const blocks = [];
  const trees = [];
  const shrubs = [];
  const signLabels = ['BLR', 'AI · ML', '24 / 7', 'CODE', 'CLOUD', 'TECH', 'LAB', 'STUDIO', 'DATA'];
  const ARCH_TYPES = ['curtain', 'brutalist', 'heritage', 'stepped'];

  function makeBuilding(side, z, r) {
    const style = ARCH_TYPES[Math.floor(r() * ARCH_TYPES.length)];
    const h =
      style === 'stepped'
        ? 22 + r() * 20
        : style === 'curtain'
          ? 18 + r() * 22
          : style === 'brutalist'
            ? 14 + r() * 18
            : 10 + r() * 10;
    const w = 11.5 + r() * 8.5;
    const depth = 13 + r() * 4.2;
    const setbackX = side * (12.6 + r() * 1.4);
    const hasStep = style === 'stepped' || (h > 24 && r() < 0.45);
    const stepRatio = 0.62 + r() * 0.16;
    const stepDepth = depth * (0.58 + r() * 0.16);
    const stepOffsetZ = (depth - stepDepth) * (0.2 + r() * 0.6);

    const floorH = style === 'heritage' ? 3.2 : style === 'brutalist' ? 2.9 : 2.65;
    const podiumH = style === 'heritage' ? 3.8 : 4.2;
    const winRows = Math.max(2, Math.floor((h - podiumH - 1.2) / floorH));
    const winCols = Math.max(3, Math.floor(depth / (style === 'curtain' ? 2.2 : 2.9)));

    // Precompute coherent floor/window states so adjacent office bays feel realistic
    const windows = [];
    for (let row = 0; row < winRows; row++) {
      const floorMode = r();
      const floorLitChance = floorMode < 0.25 ? 0.12 : floorMode < 0.68 ? 0.52 : 0.82;
      const floorWarmBias = r() < 0.65 ? 0.78 : 0.32; // Mostly warm offices/apartments, some cool
      const rowData = [];
      for (let col = 0; col < winCols; col++) {
        const lit = r() < floorLitChance;
        const warm = r() < floorWarmBias;
        const blind = r() < 0.36 ? 0.25 + r() * 0.45 : 0; // Partial blinds coverage
        const brightness = 0.45 + r() * 0.52;
        const huePick = r(); // 0=warm tungsten, 1=soft amber, 2=cool cyan/daylight
        rowData.push({ lit, warm, blind, brightness, huePick });
      }
      windows.push(rowData);
    }

    // Front-facing windows (on the face towards camera)
    const frontCols = Math.max(2, Math.floor(w / 3.1));
    const frontWindows = [];
    for (let row = 0; row < winRows; row++) {
      const rowData = [];
      for (let col = 0; col < frontCols; col++) {
        rowData.push({ lit: r() < 0.45, warm: r() < 0.7, brightness: 0.4 + r() * 0.5 });
      }
      frontWindows.push(rowData);
    }

    // Rooftop props (HVAC, penthouse, water tank, lattice mast)
    const rooftop = {
      hasPenthouse: r() < 0.68,
      phH: 1.8 + r() * 2.1,
      phZ: depth * (0.2 + r() * 0.35),
      phDepth: depth * (0.3 + r() * 0.2),
      phLit: r() < 0.45,
      hasTank: r() < 0.42,
      tankZ: depth * (0.62 + r() * 0.24),
      hasHvac: r() < 0.78,
      hvacCount: 1 + Math.floor(r() * 3),
      hasAntenna: h > 22 && r() < 0.62,
      antH: 4.5 + r() * 5.2,
      antZ: depth * (0.22 + r() * 0.45)
    };

    const colorIdx = Math.floor(r() * 7);
    const secondaryIdx = (colorIdx + 2 + Math.floor(r() * 3)) % 7;

    return {
      kind: 'building',
      side,
      xBase: setbackX,
      z,
      sortZ: z + depth * 0.5,
      w,
      h,
      depth,
      style,
      podiumH,
      floorH,
      hasStep,
      stepRatio,
      stepDepth,
      stepOffsetZ,
      winRows,
      winCols,
      frontCols,
      windows,
      frontWindows,
      rooftop,
      colorIdx,
      secondaryIdx,
      hasNeonAccent: r() < 0.68,
      hasCrownLight: r() < 0.65,
      hasBillboard: r() < 0.30 && h > 16,
      billLabel: signLabels[Math.floor(r() * signLabels.length)],
      shopWarm: r() < 0.72,
      shopCount: Math.max(2, Math.floor(depth / 4.8)),
      awningTint: Math.floor(r() * 3),
      seed: r() * 1000
    };
  }

  // Generate an organic branching street tree (Rain tree / Gulmohar / Ashoka)
  function makeTree(side, z, r, nearLandmark) {
    const speciesRoll = r();
    const species = nearLandmark && speciesRoll < 0.42 ? 'palm' : speciesRoll < 0.18 ? 'cypress' : 'canopy';
    const x = side * (9.55 + (r() - 0.5) * 0.85);
    const height =
      species === 'palm'
        ? 9.2 + r() * 3.4
        : species === 'cypress'
          ? 7.8 + r() * 2.6
          : 7.4 + r() * 3.6;
    const crownW = species === 'canopy' ? 3.5 + r() * 1.9 : species === 'cypress' ? 1.15 + r() * 0.35 : 2.8 + r() * 0.8;
    const crownH = species === 'canopy' ? 2.4 + r() * 1.3 : species === 'cypress' ? height * 0.72 : 1.4;
    const lean = (r() - 0.5) * 0.65 - side * 0.28; // Slight natural lean toward open street light
    const swayPhase = r() * Math.PI * 2;
    const swaySpeed = 0.9 + r() * 0.5;

    // Precompute primary/secondary branch structure & layered foliage puffs
    const branches = [];
    const puffs = [];
    const fronds = [];

    if (species === 'canopy') {
      const forkY = height * (0.36 + r() * 0.12);
      const bCount = 4 + Math.floor(r() * 2);
      for (let i = 0; i < bCount; i++) {
        const ang = (i / bCount) * Math.PI * 2 + (r() - 0.5) * 0.55;
        const spread = (0.45 + r() * 0.55) * crownW * 0.78;
        const bx = Math.cos(ang) * spread;
        const bz = Math.sin(ang) * spread * 0.55;
        const by = forkY + crownH * (0.55 + r() * 0.55);
        branches.push({
          x0: lean * 0.45,
          y0: forkY,
          x1: lean * 0.7 + bx,
          y1: by,
          thick: 0.13 + r() * 0.08,
          subBranches: Array.from({ length: 2 }, (_, si) => {
            const sa = ang + (si === 0 ? -0.5 : 0.5) + (r() - 0.5) * 0.35;
            return {
              x0: lerp(lean * 0.45, lean * 0.7 + bx, 0.58 + r() * 0.2),
              y0: lerp(forkY, by, 0.58 + r() * 0.2),
              x1: lean * 0.75 + bx + Math.cos(sa) * (0.8 + r() * 0.9),
              y1: by + (0.35 + r() * 0.75)
            };
          })
        });

        // Cluster of foliage puffs anchored around each main bough
        const pPerB = 3 + Math.floor(r() * 2);
        for (let j = 0; j < pPerB; j++) {
          const ox = bx * (0.55 + r() * 0.75) + (r() - 0.5) * 1.1;
          const oy = by - crownH * 0.12 + (r() - 0.35) * crownH * 0.58;
          const rx = (0.95 + r() * 0.95) * (crownW / 4.2);
          const ry = rx * (0.55 + r() * 0.28);
          // Compute deterministic scalloped edge bumps
          const bumps = Array.from({ length: 7 }, () => 0.8 + r() * 0.38);
          puffs.push({
            ox: lean * 0.75 + ox,
            oy,
            rx,
            ry,
            depth: bz + (r() - 0.5) * 0.8,
            bumps,
            rot: (r() - 0.5) * 0.4
          });
        }
      }
      // Crown dome cap puffs
      for (let i = 0; i < 4; i++) {
        puffs.push({
          ox: lean * 0.75 + (r() - 0.5) * crownW * 0.72,
          oy: height - crownH * (0.08 + r() * 0.36),
          rx: 1.05 + r() * 0.8,
          ry: 0.62 + r() * 0.38,
          depth: (r() - 0.5) * 0.9,
          bumps: Array.from({ length: 7 }, () => 0.82 + r() * 0.34),
          rot: (r() - 0.5) * 0.3
        });
      }
      puffs.sort((a, b) => a.depth - b.depth);
    } else if (species === 'palm') {
      const fCount = 8 + Math.floor(r() * 3);
      for (let i = 0; i < fCount; i++) {
        const spread = (i / (fCount - 1)) * 2 - 1;
        fronds.push({
          angle: spread * 1.25 + (r() - 0.5) * 0.2,
          len: 2.3 + r() * 1.15,
          droop: 0.65 + r() * 0.95,
          heightBoost: (1 - Math.abs(spread)) * 0.95 + (r() - 0.5) * 0.3
        });
      }
    } else {
      // Cypress / Ashoka slender column tiers
      const tiers = 7;
      for (let i = 0; i < tiers; i++) {
        const u = i / (tiers - 1);
        const radius = crownW * Math.sin((1 - u * 0.82) * Math.PI * 0.55);
        puffs.push({
          ox: lean * (0.25 + u * 0.55) + (r() - 0.5) * 0.22,
          oy: height * (0.22 + u * 0.72),
          rx: Math.max(0.32, radius),
          ry: 0.78 + r() * 0.35,
          depth: 0,
          bumps: Array.from({ length: 7 }, () => 0.85 + r() * 0.28),
          rot: (r() - 0.5) * 0.2
        });
      }
    }

    return {
      kind: 'tree',
      species,
      side,
      x,
      z,
      sortZ: z,
      height,
      crownW,
      crownH,
      lean,
      trunkBaseR: species === 'palm' ? 0.26 : species === 'cypress' ? 0.22 : 0.34 + r() * 0.14,
      swayPhase,
      swaySpeed,
      branches,
      puffs,
      fronds,
      seed: r() * 1000
    };
  }

  function buildWorld(stops) {
    worldBuilt = true;
    const r = mulberry32(20261226);
    blocks.length = 0;
    trees.length = 0;
    shrubs.length = 0;

    const isNearStop = (side, z, padBack, padFront) => {
      for (const st of stops) {
        if (st.side === side && z >= st.s - padBack && z <= st.s + padFront) return true;
      }
      return false;
    };

    // Place realistic city blocks, leaving clean architectural breathing room around landmarks
    for (let z = 2; z < 610; z += 19) {
      for (const side of [-1, 1]) {
        // Skip buildings overlapping a landmark lot
        if (isNearStop(side, z + 7, 15, 22)) continue;
        blocks.push(makeBuilding(side, z + (r() - 0.5) * 1.4, r));
      }
    }

    // Place street trees along both sidewalks, avoiding lamp poles (every 26m) and landmark entrances
    for (let z = 11; z < 605; z += 14.5) {
      for (const side of [-1, 1]) {
        const tz = z + (r() - 0.5) * 3.0;
        // Don't collide with street lamp base (z % 26 ≈ 0)
        const lampMod = ((tz % 26) + 26) % 26;
        if (lampMod < 3.4 || lampMod > 22.6) continue;
        // Don't block landmark entrance portal or sign readability
        if (isNearStop(side, tz, 9.5, 13.5)) continue;
        const nearLandmark = isNearStop(side, tz, 20, 24);
        trees.push(makeTree(side, tz, r, nearLandmark));
      }
    }

    // Add neat low ornamental planter shrubs flanking landmarks and building fronts
    for (const st of stops) {
      for (const offset of [-5.2, 8.8]) {
        shrubs.push({
          kind: 'shrub',
          side: st.side,
          x: st.side * 9.55,
          z: st.s + offset,
          sortZ: st.s + offset,
          w: 1.45 + r() * 0.45,
          h: 0.72 + r() * 0.25,
          accent: st.color
        });
      }
    }
    for (let z = 18; z < 590; z += 22) {
      for (const side of [-1, 1]) {
        if (isNearStop(side, z, 11, 15)) continue;
        if (r() < 0.55) {
          shrubs.push({
            kind: 'shrub',
            side,
            x: side * 11.4,
            z: z + (r() - 0.5) * 2.5,
            sortZ: z,
            w: 1.55 + r() * 0.65,
            h: 0.65 + r() * 0.22,
            accent: null
          });
        }
      }
    }
  }

  // Realistic ambient traffic vehicles (left lane: oncoming front view, right lane: rear view)
  const CAR_TYPES = ['sedan', 'suv', 'hatch', 'coupe'];
  const CAR_PAINTS = [
    { body: '#c8d0dc', shade: '#6f7a8c', name: 'silver' },
    { body: '#243452', shade: '#111a2b', name: 'navy' },
    { body: '#7c2330', shade: '#3c0f18', name: 'maroon' },
    { body: '#313742', shade: '#171a20', name: 'graphite' },
    { body: '#e2e6ec', shade: '#8d96a6', name: 'pearl' },
    { body: '#1f4448', shade: '#0e2224', name: 'teal' },
    { body: '#9a7e56', shade: '#4c3c26', name: 'champagne' },
    { body: '#1e2028', shade: '#0b0c10', name: 'obsidian' }
  ];
  const HEADLIGHT_TINTS = ['#fff0cc', '#eaf5ff', '#d4edff'];
  const traffic = [];
  for (let i = 0; i < 10; i++) {
    const oncoming = i % 2 === 0;
    const laneSlot = Math.floor(i / 2);
    const type = CAR_TYPES[Math.floor(rng() * CAR_TYPES.length)];
    const paint = CAR_PAINTS[Math.floor(rng() * CAR_PAINTS.length)];
    traffic.push({
      lane: oncoming ? -4.7 + (rng() - 0.5) * 0.25 : 4.7 + (rng() - 0.5) * 0.25,
      dir: oncoming ? -1 : 1,
      z: 24 + laneSlot * 42 + rng() * 14,
      speed: oncoming ? 16 + rng() * 10 : 9 + rng() * 6,
      type,
      paint,
      hlTint: HEADLIGHT_TINTS[Math.floor(rng() * HEADLIGHT_TINTS.length)],
      hasRoofRails: type === 'suv',
      phase: rng() * Math.PI * 2
    });
  }

  // Rain streaks & bokeh embers
  const rain = Array.from({ length: 200 }, () => ({
    x: rng(),
    y: rng(),
    len: 0.025 + rng() * 0.055,
    speed: 0.65 + rng() * 0.85,
    thick: 0.7 + rng() * 1.0,
    colorIdx: Math.floor(rng() * 7)
  }));
  const embers = Array.from({ length: 36 }, () => ({
    x: rng(),
    y: 0.2 + rng() * 0.68,
    r: 1.4 + rng() * 3.8,
    phase: rng() * Math.PI * 2,
    speed: 0.08 + rng() * 0.16,
    colorIdx: Math.floor(rng() * 7)
  }));

  function resize() {
    W = innerWidth;
    H = innerHeight;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  addEventListener('resize', resize);

  let prevAt = 0;
  let velocity = 0;
  let wheelPhase = 0;

  function project(wx, wy, wz, camX, camY, camZ, horizonY, fovScale) {
    const dz = wz - camZ;
    if (dz <= 0.6) return null;
    const scale = fovScale / dz;
    return {
      x: W * 0.5 + (wx - camX) * scale,
      y: horizonY - (wy - camY) * scale,
      s: scale,
      dz
    };
  }

  function quad(p0, p1, p2, p3, fill, stroke, lw = 1) {
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  // Draw an organic scalloped foliage blob instead of a flat circle/ellipse
  function traceScallopedOval(cx, cy, rx, ry, bumps, rot = 0) {
    const n = bumps.length;
    ctx.save();
    ctx.translate(cx, cy);
    if (rot) ctx.rotate(rot);
    ctx.beginPath();
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const b = bumps[i];
      pts.push({ x: Math.cos(a) * rx * b, y: Math.sin(a) * ry * b });
    }
    const last = pts[n - 1];
    const first = pts[0];
    ctx.moveTo((last.x + first.x) * 0.5, (last.y + first.y) * 0.5);
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const next = pts[(i + 1) % n];
      ctx.quadraticCurveTo(p.x, p.y, (p.x + next.x) * 0.5, (p.y + next.y) * 0.5);
    }
    ctx.closePath();
    ctx.restore();
  }

  function drawSky(t, horizonY, camX) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + H * 0.08);
    sky.addColorStop(0, mood.skyTop);
    sky.addColorStop(0.58, mood.skyMid);
    sky.addColorStop(1, mood.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizonY + 14);

    // Stars
    for (const st of stars) {
      const tw = 0.45 + 0.55 * Math.sin(t * 0.0018 * st.speed + st.twinkle);
      const sx = ((st.x * W - camX * 14) % W + W) % W;
      const sy = st.y * horizonY * 1.45;
      ctx.fillStyle = `rgba(255, 246, 226, ${(tw * mood.starAlpha * (1 - st.y * 1.45)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft atmospheric crescent moon with subtle earthshine
    const mx = W * 0.78 - camX * 10;
    const my = horizonY * 0.36;
    const mr = Math.min(W, H) * 0.032;
    const halo = ctx.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 5.6);
    halo.addColorStop(0, hexToRgba(mood.moonColor, 0.30));
    halo.addColorStop(0.32, hexToRgba(mood.moonColor, 0.09));
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 5.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mood.moonColor;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mixHex(mood.skyMid, mood.skyTop, 0.35, 0.96);
    ctx.beginPath();
    ctx.arc(mx - mr * 0.34, my - mr * 0.14, mr * 0.88, 0, Math.PI * 2);
    ctx.fill();

    // Horizon city-glow domes
    const g1 = ctx.createRadialGradient(W * 0.5 - camX * 18, horizonY, 10, W * 0.5 - camX * 18, horizonY, W * 0.62);
    g1.addColorStop(0, mood.horizonGlow);
    g1.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, W, horizonY + 80);

    const g2 = ctx.createRadialGradient(W * 0.18, horizonY * 0.88, 10, W * 0.18, horizonY * 0.88, W * 0.44);
    g2.addColorStop(0, mood.horizonGlow2);
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, horizonY + 80);

    const g3 = ctx.createRadialGradient(W * 0.84, horizonY * 0.9, 10, W * 0.84, horizonY * 0.9, W * 0.42);
    g3.addColorStop(0, mood.horizonGlow3);
    g3.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, W, horizonY + 80);

    // Subtle wispy low night clouds catching horizon glow
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 0.21 + t * 0.000004 * (i % 2 === 0 ? 1 : 0.7)) % 1.3 - 0.15) * W - camX * 12;
      const cy = horizonY * (0.42 + (i % 3) * 0.16);
      const cw = W * (0.14 + (i % 2) * 0.07);
      const ch = H * 0.028;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, cw);
      cg.addColorStop(0, hexToRgba(mood.skyBot, 0.28));
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw, ch, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Distant atmospheric skyline silhouette with subtle lit floor bands & haze
    for (let si = 0; si < skylineBack.length; si++) {
      const s = skylineBack[si];
      const bx = ((s.x * W * 1.2 - camX * 16) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1;
      const bw = s.w * W;
      const bh = s.h * H;
      const topY = horizonY - bh;

      const sg = ctx.createLinearGradient(0, topY, 0, horizonY);
      sg.addColorStop(0, mixHex(mood.skyTop, mood.fogHex, 0.35, 0.88));
      sg.addColorStop(1, mixHex(mood.fogHex, mood.skyBot, 0.28, 0.94));
      ctx.fillStyle = sg;
      ctx.fillRect(bx, topY, bw, bh + 4);

      if (s.hasStep) {
        const sw = bw * 0.62;
        const sh = bh * 0.14;
        ctx.fillRect(bx + (bw - sw) * 0.5, topY - sh, sw, sh + 1);
      }

      // Faint distant horizontal floor glow strips
      ctx.fillStyle = hexToRgba(mood.lamp, 0.12);
      for (let b = 0; b < s.litBands; b++) {
        const wy = topY + bh * (0.2 + b * 0.16);
        if (wy < horizonY - 8) {
          ctx.fillRect(bx + bw * 0.15, wy, bw * 0.7, 1.2);
        }
      }

      if (si % 4 === 0) {
        ctx.fillStyle = hexToRgba(mood.palette[si % mood.palette.length], 0.45);
        ctx.fillRect(bx, topY, bw, 1.5);
      }
      if (s.isDome) {
        ctx.fillStyle = mixHex(mood.skyTop, mood.fogHex, 0.4, 0.9);
        ctx.beginPath();
        ctx.arc(bx + bw * 0.5, topY, bw * 0.42, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(bx + bw * 0.48, topY - bw * 0.62, 2, bw * 0.25);
      }
      if (s.isTower) {
        ctx.fillStyle = mixHex(mood.skyTop, mood.fogHex, 0.38, 0.9);
        ctx.fillRect(bx + bw * 0.34, topY - H * 0.036, bw * 0.32, H * 0.04);
        ctx.fillRect(bx + bw * 0.485, topY - H * 0.082, 2, H * 0.048);
      }
      if (s.blink && Math.sin(t * 0.003 + s.x * 20) > 0.2) {
        ctx.fillStyle = si % 2 === 0 ? 'rgba(255, 84, 128, 0.85)' : 'rgba(92, 240, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(bx + bw * 0.5, topY - (s.isTower ? H * 0.082 : 2), 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft atmospheric mist band hugging the skyline base
    const mist = ctx.createLinearGradient(0, horizonY - H * 0.09, 0, horizonY + 8);
    mist.addColorStop(0, 'rgba(0,0,0,0)');
    mist.addColorStop(1, hexToRgba(mood.fogHex, 0.72));
    ctx.fillStyle = mist;
    ctx.fillRect(0, horizonY - H * 0.09, W, H * 0.09 + 8);
  }

  function drawRoad(camX, camY, camZ, horizonY, fovScale, speedFactor) {
    // Base wet asphalt
    const groundGrad = ctx.createLinearGradient(0, horizonY, 0, H);
    groundGrad.addColorStop(0, mood.roadFar);
    groundGrad.addColorStop(0.28, mood.roadMid);
    groundGrad.addColorStop(1, mood.roadNear);
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Raised 3D sidewalks with concrete curb faces and subtle paving joints
    for (const side of [-1, 1]) {
      const nInner = project(side * 8.15, 0.22, camZ + 1.1, camX, camY, camZ, horizonY, fovScale);
      const nInnerBot = project(side * 8.15, 0, camZ + 1.1, camX, camY, camZ, horizonY, fovScale);
      const nOuter = project(side * 16.8, 0.22, camZ + 1.1, camX, camY, camZ, horizonY, fovScale);
      const fInner = project(side * 8.15, 0.22, camZ + 225, camX, camY, camZ, horizonY, fovScale);
      const fInnerBot = project(side * 8.15, 0, camZ + 225, camX, camY, camZ, horizonY, fovScale);
      const fOuter = project(side * 16.8, 0.22, camZ + 225, camX, camY, camZ, horizonY, fovScale);

      if (nInner && nOuter && fInner && fOuter) {
        const swGrad = ctx.createLinearGradient(0, horizonY, 0, H);
        swGrad.addColorStop(0, mixHex(mood.fogHex, mood.sidewalkTop, 0.45, 0.96));
        swGrad.addColorStop(1, hexToRgba(mood.sidewalkTop, 0.98));
        quad(nInner, nOuter, fOuter, fInner, swGrad);

        // Concrete vertical curb step
        if (nInnerBot && fInnerBot) {
          quad(nInnerBot, nInner, fInner, fInnerBot, mixHex(mood.sidewalkEdge, '#000000', 0.35, 0.96));
        }

        // Subtle paving slab expansion joints
        const pStart = Math.floor(camZ / 6) * 6;
        for (let z = pStart; z < camZ + 150; z += 6) {
          const j1 = project(side * 8.2, 0.225, z, camX, camY, camZ, horizonY, fovScale);
          const j2 = project(side * 13.0, 0.225, z, camX, camY, camZ, horizonY, fovScale);
          if (!j1 || !j2) continue;
          const fogA = clamp(1 - j1.dz / 150);
          ctx.strokeStyle = `rgba(0, 0, 0, ${(0.28 * fogA).toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, j1.s * 0.04);
          ctx.beginPath();
          ctx.moveTo(j1.x, j1.y);
          ctx.lineTo(j2.x, j2.y);
          ctx.stroke();
        }

        // Soft curb highlight + restrained LED strip edge
        const curbCol = side < 0 ? mood.lampAlt : mood.lamp;
        ctx.strokeStyle = hexToRgba(curbCol, 0.52);
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(nInner.x, nInner.y);
        ctx.lineTo(fInner.x, fInner.y);
        ctx.stroke();
      }
    }

    // Wet center specular mirror strip
    const wl1 = project(-6.8, 0, camZ + 1.2, camX, camY, camZ, horizonY, fovScale);
    const wr1 = project(6.8, 0, camZ + 1.2, camX, camY, camZ, horizonY, fovScale);
    const wl2 = project(-6.8, 0, camZ + 210, camX, camY, camZ, horizonY, fovScale);
    const wr2 = project(6.8, 0, camZ + 210, camX, camY, camZ, horizonY, fovScale);
    if (wl1 && wr1 && wl2 && wr2) {
      const wetGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      wetGrad.addColorStop(0, hexToRgba(mood.palette[1], 0.14));
      wetGrad.addColorStop(0.42, hexToRgba(mood.palette[0], 0.10));
      wetGrad.addColorStop(0.8, hexToRgba(mood.lamp, 0.08));
      wetGrad.addColorStop(1, 'rgba(0,0,0,0)');
      quad(wl1, wr1, wr2, wl2, wetGrad);
    }

    // Dashed lane dividers + speed stretch
    const startZ = Math.floor(camZ / 10) * 10;
    const stretch = 3.2 + speedFactor * 2.2;
    for (let z = startZ; z < camZ + 215; z += 10) {
      const p1 = project(0, 0.01, z, camX, camY, camZ, horizonY, fovScale);
      const p2 = project(0, 0.01, z + stretch, camX, camY, camZ, horizonY, fovScale);
      if (!p1 || !p2) continue;
      const fogA = clamp(1 - p1.dz / 195);
      ctx.strokeStyle = hexToRgba(mood.lamp, 0.72 * fogA);
      ctx.lineWidth = Math.max(1.2, p1.s * 0.15);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      for (const lx of [-3.9, 3.9]) {
        const s1 = project(lx, 0.01, z + 2, camX, camY, camZ, horizonY, fovScale);
        const s2 = project(lx, 0.01, z + 2 + stretch * 0.65, camX, camY, camZ, horizonY, fovScale);
        if (!s1 || !s2) continue;
        ctx.strokeStyle = `rgba(216, 232, 250, ${(0.24 * fogA).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, s1.s * 0.075);
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y);
        ctx.lineTo(s2.x, s2.y);
        ctx.stroke();
      }
    }
  }

  // Pick realistic interior window lighting color
  function getWindowColor(w, primaryTint, alpha) {
    if (w.huePick < 0.56) {
      return `rgba(255, 214, 148, ${alpha.toFixed(3)})`; // Warm tungsten
    }
    if (w.huePick < 0.80) {
      return `rgba(255, 238, 200, ${alpha.toFixed(3)})`; // Soft halogen white
    }
    if (w.huePick < 0.93) {
      return `rgba(182, 224, 250, ${alpha.toFixed(3)})`; // Cool office fluorescent
    }
    return hexToRgba(primaryTint, alpha * 0.88); // Occasional accent studio floor
  }

  function drawBuilding(b, camX, camY, camZ, horizonY, fovScale, t) {
    const dz = b.z - camZ;
    if (dz < -b.depth || dz > 245) return;
    const zNear = Math.max(b.z, camZ + 0.9);
    const zFar = b.z + b.depth;
    if (zFar <= zNear + 0.4) return;

    const fogT = clamp(Math.pow(clamp(dz / 255), 1.2), 0, 0.82);
    const fogA = clamp(1 - dz / 245);
    const innerX = b.xBase;
    const outerX = b.xBase + b.side * b.w;

    const fBL = project(innerX, 0.2, zNear, camX, camY, camZ, horizonY, fovScale);
    const fTL = project(innerX, b.h, zNear, camX, camY, camZ, horizonY, fovScale);
    const bBL = project(innerX, 0.2, zFar, camX, camY, camZ, horizonY, fovScale);
    const bTL = project(innerX, b.h, zFar, camX, camY, camZ, horizonY, fovScale);
    const oBL = project(outerX, 0.2, zNear, camX, camY, camZ, horizonY, fovScale);
    const oTL = project(outerX, b.h, zNear, camX, camY, camZ, horizonY, fovScale);
    if (!fBL || !fTL || !bBL || !bTL || !oBL || !oTL) return;

    // Select architectural material base tones
    let baseFront = mood.buildingFront;
    let baseSide = mood.buildingSide;
    if (b.style === 'brutalist') {
      baseFront = mood.concreteFront;
      baseSide = mood.concreteSide;
    } else if (b.style === 'heritage') {
      baseFront = mood.brickFront;
      baseSide = mood.brickSide;
    } else if (b.style === 'curtain') {
      baseFront = mood.glassBot;
      baseSide = mood.glassTop;
    }

    const frontTopCol = mixHex(baseFront, mood.skyBot, 0.14);
    const frontBotCol = mixHex(baseFront, '#05070e', 0.28);
    const sideTopCol = mixHex(baseSide, mood.fogHex, Math.min(0.85, fogT + 0.12));
    const sideBotCol = mixHex(baseSide, mood.lamp, 0.06);

    // 1. Subtle ground contact shadow onto sidewalk
    const aoA = project(innerX - b.side * 0.85, 0.23, zNear, camX, camY, camZ, horizonY, fovScale);
    const aoB = project(innerX - b.side * 0.85, 0.23, zFar, camX, camY, camZ, horizonY, fovScale);
    if (aoA && aoB && dz < 160) {
      quad(fBL, aoA, aoB, bBL, `rgba(2, 4, 10, ${(0.48 * fogA).toFixed(3)})`);
    }

    // 2. Front face (facing camera) with vertical sky/ground gradient + fog blend
    const fg = ctx.createLinearGradient(0, Math.min(fTL.y, oTL.y), 0, Math.max(fBL.y, oBL.y));
    fg.addColorStop(0, mixHex(frontTopCol, mood.fogHex, fogT));
    fg.addColorStop(0.75, mixHex(baseFront, mood.fogHex, fogT));
    fg.addColorStop(1, mixHex(frontBotCol, mood.fogHex, fogT * 0.85));
    quad(fBL, oBL, oTL, fTL, fg);

    // 3. Inner avenue-facing facade with atmospheric perspective
    const sg = ctx.createLinearGradient(0, fTL.y, 0, fBL.y);
    sg.addColorStop(0, mixHex(sideTopCol, mood.fogHex, fogT));
    sg.addColorStop(0.68, mixHex(baseSide, mood.fogHex, fogT));
    sg.addColorStop(1, mixHex(sideBotCol, mood.fogHex, fogT * 0.85));
    quad(fBL, bBL, bTL, fTL, sg);

    const primaryTint = mood.palette[b.colorIdx % mood.palette.length];
    const secondaryTint = mood.palette[b.secondaryIdx % mood.palette.length];

    // 4. Facade architectural articulation (spandrel bands, curtain wall glass sheen, pilasters)
    if (dz < 185) {
      // Curtain wall vertical sky reflection sheen
      if (b.style === 'curtain' || b.style === 'stepped') {
        const reflG = ctx.createLinearGradient(fTL.x, fTL.y, bBL.x, bBL.y);
        reflG.addColorStop(0, hexToRgba(mood.moonRim, 0.08 * fogA));
        reflG.addColorStop(0.45, hexToRgba(mood.skyBot, 0.14 * fogA));
        reflG.addColorStop(1, 'rgba(0,0,0,0)');
        quad(fBL, bBL, bTL, fTL, reflG);
      }

      // Horizontal floor slab / cornice lines
      for (let r = 0; r <= b.winRows; r++) {
        const ly = b.podiumH + r * b.floorH;
        if (ly > b.h - 0.3) continue;
        const pL = project(innerX, ly, zNear, camX, camY, camZ, horizonY, fovScale);
        const pR = project(innerX, ly, zFar, camX, camY, camZ, horizonY, fovScale);
        const pO = project(outerX, ly, zNear, camX, camY, camZ, horizonY, fovScale);
        if (!pL || !pR || !pO) continue;
        const bandAlpha = b.style === 'brutalist' ? 0.42 : b.style === 'heritage' ? 0.32 : 0.22;
        ctx.strokeStyle = mixHex(mood.buildingTrim, '#05070e', 0.25, bandAlpha * fogA);
        ctx.lineWidth = Math.max(0.8, pL.s * (b.style === 'brutalist' ? 0.2 : 0.1));
        ctx.beginPath();
        ctx.moveTo(pL.x, pL.y);
        ctx.lineTo(pR.x, pR.y);
        ctx.moveTo(pL.x, pL.y);
        ctx.lineTo(pO.x, pO.y);
        ctx.stroke();
      }

      // Vertical mullions / piers for structural depth
      if (dz < 145) {
        for (let c = 1; c < b.winCols; c++) {
          const wz = b.z + (c / b.winCols) * b.depth;
          if (wz <= zNear + 0.15) continue;
          const mBot = project(innerX, b.podiumH, wz, camX, camY, camZ, horizonY, fovScale);
          const mTop = project(innerX, b.h, wz, camX, camY, camZ, horizonY, fovScale);
          if (!mBot || !mTop) continue;
          ctx.strokeStyle = mixHex(mood.buildingTrim, '#000000', 0.3, (b.style === 'heritage' ? 0.38 : 0.2) * fogA);
          ctx.lineWidth = Math.max(0.7, mBot.s * (b.style === 'heritage' ? 0.2 : 0.08));
          ctx.beginPath();
          ctx.moveTo(mBot.x, mBot.y);
          ctx.lineTo(mTop.x, mTop.y);
          ctx.stroke();
        }
      }

      // 5. Realistic recessed upper windows on inner facade
      const cellZ = b.depth / b.winCols;
      const winPadZ = b.style === 'curtain' ? cellZ * 0.08 : cellZ * 0.2;
      const winH = b.style === 'curtain' ? b.floorH * 0.64 : b.style === 'heritage' ? b.floorH * 0.56 : b.floorH * 0.54;

      for (let r = 0; r < b.winRows; r++) {
        const wy0 = b.podiumH + r * b.floorH + (b.floorH - winH) * 0.45;
        const wy1 = wy0 + winH;
        if (wy1 > b.h - 0.6) continue;
        const rowData = b.windows[r];
        for (let c = 0; c < b.winCols; c++) {
          const w0 = b.z + c * cellZ + winPadZ;
          const w1 = b.z + (c + 1) * cellZ - winPadZ;
          if (w1 <= zNear + 0.1) continue;
          const cw0 = Math.max(w0, zNear + 0.05);
          const p0 = project(innerX, wy0, cw0, camX, camY, camZ, horizonY, fovScale);
          const p1 = project(innerX, wy0, w1, camX, camY, camZ, horizonY, fovScale);
          const p2 = project(innerX, wy1, w1, camX, camY, camZ, horizonY, fovScale);
          const p3 = project(innerX, wy1, cw0, camX, camY, camZ, horizonY, fovScale);
          if (!p0 || !p1 || !p2 || !p3) continue;

          const wd = rowData[c];
          if (!wd.lit) {
            // Dark reflective glass pane instead of flat wall
            if (dz < 140) {
              quad(p0, p1, p2, p3, hexToRgba(mood.skyBot, 0.22 * fogA));
            }
            continue;
          }

          const alpha = wd.brightness * 0.72 * fogA * (1 - fogT * 0.35);
          const wCol = getWindowColor(wd, primaryTint, alpha);
          quad(p0, p1, p2, p3, wCol);

          // Partial Venetian blind / upper shadow for depth
          if (wd.blind > 0 && dz < 105) {
            const byMid = lerp(wy1, wy0, wd.blind);
            const bm0 = project(innerX, byMid, cw0, camX, camY, camZ, horizonY, fovScale);
            const bm1 = project(innerX, byMid, w1, camX, camY, camZ, horizonY, fovScale);
            if (bm0 && bm1) {
              quad(bm0, bm1, p2, p3, `rgba(12, 16, 28, ${(0.42 * fogA).toFixed(3)})`);
            }
          }

          // Brutalist balcony railing bar across lower third
          if (b.style === 'brutalist' && dz < 110) {
            const ry = wy0 + winH * 0.34;
            const rl0 = project(innerX - b.side * 0.12, ry, cw0, camX, camY, camZ, horizonY, fovScale);
            const rl1 = project(innerX - b.side * 0.12, ry, w1, camX, camY, camZ, horizonY, fovScale);
            if (rl0 && rl1) {
              ctx.strokeStyle = `rgba(14, 18, 28, ${(0.72 * fogA).toFixed(3)})`;
              ctx.lineWidth = Math.max(0.8, rl0.s * 0.1);
              ctx.beginPath();
              ctx.moveTo(rl0.x, rl0.y);
              ctx.lineTo(rl1.x, rl1.y);
              ctx.stroke();
            }
          }
        }
      }

      // Subtle front-face corner windows for genuine 3D wrap-around
      if (dz < 145) {
        const fwCell = b.w / b.frontCols;
        for (let r = 0; r < b.winRows; r++) {
          const wy0 = b.podiumH + r * b.floorH + (b.floorH - winH) * 0.45;
          const wy1 = wy0 + winH;
          if (wy1 > b.h - 0.6) continue;
          const fr = b.frontWindows[r];
          for (let c = 0; c < Math.min(b.frontCols, 3); c++) {
            const fw = fr[c];
            if (!fw.lit) continue;
            const fx0 = innerX + b.side * (c * fwCell + fwCell * 0.25);
            const fx1 = innerX + b.side * (c * fwCell + fwCell * 0.72);
            const p0 = project(fx0, wy0, zNear, camX, camY, camZ, horizonY, fovScale);
            const p1 = project(fx1, wy0, zNear, camX, camY, camZ, horizonY, fovScale);
            const p2 = project(fx1, wy1, zNear, camX, camY, camZ, horizonY, fovScale);
            const p3 = project(fx0, wy1, zNear, camX, camY, camZ, horizonY, fovScale);
            if (!p0 || !p1 || !p2 || !p3) continue;
            const col = fw.warm
              ? `rgba(255, 206, 134, ${(fw.brightness * 0.48 * fogA).toFixed(3)})`
              : `rgba(176, 222, 248, ${(fw.brightness * 0.42 * fogA).toFixed(3)})`;
            quad(p0, p1, p2, p3, col);
          }
        }
      }
    }

    // 6. Ground-floor storefronts, warm lobby glazing & projecting awning canopies
    if (dz < 165) {
      const podTopL = project(innerX, b.podiumH, zNear, camX, camY, camZ, horizonY, fovScale);
      const podTopR = project(innerX, b.podiumH, zFar, camX, camY, camZ, horizonY, fovScale);
      const podTopO = project(outerX, b.podiumH, zNear, camX, camY, camZ, horizonY, fovScale);
      if (podTopL && podTopR && podTopO) {
        // Dark stone podium plinth base
        quad(fBL, bBL, podTopR, podTopL, mixHex('#0e121e', mood.fogHex, fogT, 0.92));

        // Glowing shopfront/lobby bays along sidewalk
        const bayLen = b.depth / b.shopCount;
        for (let i = 0; i < b.shopCount; i++) {
          const bz0 = b.z + i * bayLen + bayLen * 0.14;
          const bz1 = b.z + (i + 1) * bayLen - bayLen * 0.14;
          if (bz1 <= zNear + 0.2) continue;
          const cbz0 = Math.max(bz0, zNear + 0.08);
          const s0 = project(innerX, 0.35, cbz0, camX, camY, camZ, horizonY, fovScale);
          const s1 = project(innerX, 0.35, bz1, camX, camY, camZ, horizonY, fovScale);
          const s2 = project(innerX, b.podiumH - 0.95, bz1, camX, camY, camZ, horizonY, fovScale);
          const s3 = project(innerX, b.podiumH - 0.95, cbz0, camX, camY, camZ, horizonY, fovScale);
          if (!s0 || !s1 || !s2 || !s3) continue;
          const isLit = (i + Math.floor(b.seed)) % 3 !== 0;
          if (isLit) {
            const sgBay = ctx.createLinearGradient(0, s3.y, 0, s0.y);
            const warmCol = b.shopWarm ? '#ffca78' : primaryTint;
            sgBay.addColorStop(0, hexToRgba(warmCol, 0.34 * fogA));
            sgBay.addColorStop(1, hexToRgba(warmCol, 0.62 * fogA));
            quad(s0, s1, s2, s3, sgBay);
          } else {
            quad(s0, s1, s2, s3, `rgba(10, 14, 24, ${(0.78 * fogA).toFixed(3)})`);
          }

          // Projecting storefront awning / canopy overhang
          if (dz < 115) {
            const awY = b.podiumH - 0.65;
            const awOut = innerX - b.side * 0.9;
            const a0 = project(innerX, awY, cbz0, camX, camY, camZ, horizonY, fovScale);
            const a1 = project(innerX, awY, bz1, camX, camY, camZ, horizonY, fovScale);
            const a2 = project(awOut, awY - 0.25, bz1, camX, camY, camZ, horizonY, fovScale);
            const a3 = project(awOut, awY - 0.25, cbz0, camX, camY, camZ, horizonY, fovScale);
            if (a0 && a1 && a2 && a3) {
              const awCol = b.awningTint === 0 ? '#1b2638' : b.awningTint === 1 ? '#2a1c28' : '#16292d';
              quad(a0, a1, a2, a3, mixHex(awCol, mood.fogHex, fogT, 0.95));
            }
          }
        }

        // Cornice ledge separating podium from tower
        ctx.strokeStyle = mixHex(mood.buildingTrim, mood.moonRim, 0.22, 0.62 * fogA);
        ctx.lineWidth = Math.max(1.1, podTopL.s * 0.22);
        ctx.beginPath();
        ctx.moveTo(podTopL.x, podTopL.y);
        ctx.lineTo(podTopR.x, podTopR.y);
        ctx.moveTo(podTopL.x, podTopL.y);
        ctx.lineTo(podTopO.x, podTopO.y);
        ctx.stroke();
      }
    }

    // 7. Rooftop parapet ledge + crisp specular edge + optional restrained neon accent
    ctx.strokeStyle = mixHex(mood.buildingTrim, mood.moonRim, 0.35, 0.55 * fogA);
    ctx.lineWidth = Math.max(1, fTL.s * 0.16);
    ctx.beginPath();
    ctx.moveTo(fBL.x, fBL.y);
    ctx.lineTo(fTL.x, fTL.y);
    ctx.lineTo(oTL.x, oTL.y);
    ctx.moveTo(fTL.x, fTL.y);
    ctx.lineTo(bTL.x, bTL.y);
    ctx.stroke();

    if (b.hasNeonAccent && dz < 165) {
      ctx.strokeStyle = hexToRgba(primaryTint, 0.62 * fogA);
      ctx.lineWidth = clamp(fTL.s * 0.14, 1.2, 3.2);
      ctx.beginPath();
      ctx.moveTo(fBL.x, fBL.y);
      ctx.lineTo(fTL.x, fTL.y);
      ctx.stroke();
    }
    if (b.hasCrownLight && dz < 195) {
      ctx.strokeStyle = hexToRgba(secondaryTint, 0.72 * fogA);
      ctx.lineWidth = clamp(fTL.s * 0.16, 1.4, 3.8);
      ctx.beginPath();
      ctx.moveTo(fTL.x, fTL.y);
      ctx.lineTo(bTL.x, bTL.y);
      ctx.moveTo(fTL.x, fTL.y);
      ctx.lineTo(oTL.x, oTL.y);
      ctx.stroke();
    }

    // 8. Stepped upper crown / mechanical penthouse / HVAC / water tank / antenna
    if (dz < 185) {
      const rt = b.rooftop;
      if (b.hasStep) {
        const sH = b.h + 3.2;
        const sx0 = innerX + b.side * 1.4;
        const sx1 = sx0 + b.side * (b.w * b.stepRatio);
        const sz0 = Math.max(b.z + b.stepOffsetZ, camZ + 1);
        const sz1 = b.z + b.stepOffsetZ + b.stepDepth;
        if (sz1 > sz0 + 0.5) {
          const p0 = project(sx0, b.h, sz0, camX, camY, camZ, horizonY, fovScale);
          const p1 = project(sx1, b.h, sz0, camX, camY, camZ, horizonY, fovScale);
          const p2 = project(sx1, sH, sz0, camX, camY, camZ, horizonY, fovScale);
          const p3 = project(sx0, sH, sz0, camX, camY, camZ, horizonY, fovScale);
          const s0 = project(sx0, b.h, sz1, camX, camY, camZ, horizonY, fovScale);
          const s3 = project(sx0, sH, sz1, camX, camY, camZ, horizonY, fovScale);
          if (p0 && p1 && p2 && p3 && s0 && s3) {
            quad(p0, p1, p2, p3, mixHex(baseFront, mood.fogHex, fogT));
            quad(p0, s0, s3, p3, mixHex(baseSide, mood.fogHex, fogT));
            if (b.hasCrownLight) {
              ctx.strokeStyle = hexToRgba(primaryTint, 0.72 * fogA);
              ctx.lineWidth = Math.max(1.2, p3.s * 0.14);
              ctx.beginPath();
              ctx.moveTo(p3.x, p3.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.moveTo(p3.x, p3.y);
              ctx.lineTo(s3.x, s3.y);
              ctx.stroke();
            }
          }
        }
      }

      if (rt.hasPenthouse) {
        const px0 = innerX + b.side * 1.2;
        const px1 = px0 + b.side * 4.2;
        const pz0 = Math.max(b.z + rt.phZ, camZ + 1);
        const pz1 = b.z + rt.phZ + rt.phDepth;
        const py1 = b.h + rt.phH + (b.hasStep ? 3.2 : 0);
        const py0 = b.h + (b.hasStep ? 3.2 : 0);
        if (pz1 > pz0 + 0.4) {
          const p0 = project(px0, py0, pz0, camX, camY, camZ, horizonY, fovScale);
          const p1 = project(px1, py0, pz0, camX, camY, camZ, horizonY, fovScale);
          const p2 = project(px1, py1, pz0, camX, camY, camZ, horizonY, fovScale);
          const p3 = project(px0, py1, pz0, camX, camY, camZ, horizonY, fovScale);
          const s0 = project(px0, py0, pz1, camX, camY, camZ, horizonY, fovScale);
          const s3 = project(px0, py1, pz1, camX, camY, camZ, horizonY, fovScale);
          if (p0 && p1 && p2 && p3 && s0 && s3) {
            quad(p0, p1, p2, p3, mixHex('#101522', mood.fogHex, fogT));
            quad(p0, s0, s3, p3, mixHex('#182034', mood.fogHex, fogT));
            if (rt.phLit) {
              const ly = lerp(py0, py1, 0.52);
              const l0 = project(px0 - b.side * 0.04, ly, pz0 + 0.4, camX, camY, camZ, horizonY, fovScale);
              const l1 = project(px0 - b.side * 0.04, ly + 0.55, pz1 - 0.5, camX, camY, camZ, horizonY, fovScale);
              if (l0 && l1) {
                ctx.fillStyle = `rgba(255, 214, 146, ${(0.58 * fogA).toFixed(3)})`;
                ctx.fillRect(Math.min(l0.x, l1.x), Math.min(l0.y, l1.y), Math.max(2, Math.abs(l1.x - l0.x)), Math.max(1.5, Math.abs(l1.y - l0.y)));
              }
            }
          }
        }
      }

      // Rooftop HVAC box silhouettes
      if (rt.hasHvac && dz < 145) {
        const baseY = b.h + (b.hasStep ? 3.2 : 0);
        for (let hi = 0; hi < rt.hvacCount; hi++) {
          const hx = innerX + b.side * (1.8 + hi * 2.2);
          const hz = b.z + 2.2 + hi * 2.6;
          const h0 = project(hx, baseY, hz, camX, camY, camZ, horizonY, fovScale);
          const h1 = project(hx + b.side * 1.3, baseY + 1.15, hz, camX, camY, camZ, horizonY, fovScale);
          if (h0 && h1) {
            ctx.fillStyle = mixHex('#171e2d', mood.fogHex, fogT);
            ctx.fillRect(Math.min(h0.x, h1.x), Math.min(h0.y, h1.y), Math.max(3, Math.abs(h1.x - h0.x)), Math.max(2, Math.abs(h1.y - h0.y)));
          }
        }
      }

      // Cylindrical rooftop water tank silhouette (classic Bengaluru skyline detail!)
      if (rt.hasTank && dz < 150) {
        const ty = b.h + (b.hasStep ? 3.2 : 0);
        const tk = project(innerX + b.side * 3.4, ty, b.z + rt.tankZ, camX, camY, camZ, horizonY, fovScale);
        const tkTop = project(innerX + b.side * 3.4, ty + 2.1, b.z + rt.tankZ, camX, camY, camZ, horizonY, fovScale);
        if (tk && tkTop) {
          const tw = Math.max(4, tk.s * 1.8);
          ctx.fillStyle = mixHex('#202636', mood.fogHex, fogT);
          ctx.fillRect(tk.x - tw * 0.5, tkTop.y, tw, Math.max(3, tk.y - tkTop.y));
          ctx.fillStyle = mixHex('#303a50', mood.fogHex, fogT);
          ctx.beginPath();
          ctx.ellipse(tkTop.x, tkTop.y, tw * 0.5, Math.max(1.2, tw * 0.16), 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Lattice rooftop mast + blinking aviation beacon
      if (rt.hasAntenna && dz < 180) {
        const baseY = b.h + (b.hasStep ? 3.2 : 0);
        const aBot = project(innerX + b.side * 2.2, baseY, b.z + rt.antZ, camX, camY, camZ, horizonY, fovScale);
        const aTop = project(innerX + b.side * 2.2, baseY + rt.antH, b.z + rt.antZ, camX, camY, camZ, horizonY, fovScale);
        if (aTop && aBot) {
          ctx.strokeStyle = `rgba(170, 192, 218, ${(0.42 * fogA).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(aBot.x - Math.max(1, aBot.s * 0.35), aBot.y);
          ctx.lineTo(aTop.x, aTop.y);
          ctx.lineTo(aBot.x + Math.max(1, aBot.s * 0.35), aBot.y);
          ctx.stroke();
          if (Math.sin(t * 0.004 + b.z) > 0) {
            ctx.fillStyle = `rgba(255, 72, 72, ${(0.92 * fogA).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(aTop.x, aTop.y, Math.max(1.5, aTop.s * 0.24), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // 9. Perspective-aware mounted building signage (instead of flat floating stickers)
    if (b.hasBillboard && dz < 145) {
      const bbY0 = b.h * 0.50;
      const bbY1 = bbY0 + 2.55;
      const bbZ0 = b.z + b.depth * 0.26;
      const bbZ1 = bbZ0 + 5.2;
      if (bbZ0 > zNear + 0.3) {
        const bp0 = project(innerX - b.side * 0.22, bbY0, bbZ0, camX, camY, camZ, horizonY, fovScale);
        const bp1 = project(innerX - b.side * 0.22, bbY0, bbZ1, camX, camY, camZ, horizonY, fovScale);
        const bp2 = project(innerX - b.side * 0.22, bbY1, bbZ1, camX, camY, camZ, horizonY, fovScale);
        const bp3 = project(innerX - b.side * 0.22, bbY1, bbZ0, camX, camY, camZ, horizonY, fovScale);
        if (bp0 && bp1 && bp2 && bp3) {
          quad(bp0, bp1, bp2, bp3, `rgba(10, 14, 24, ${(0.88 * fogA).toFixed(3)})`, hexToRgba(primaryTint, 0.85 * fogA), 1.6);
          const cx = (bp0.x + bp1.x + bp2.x + bp3.x) * 0.25;
          const cy = (bp0.y + bp1.y + bp2.y + bp3.y) * 0.25;
          const boxH = Math.abs(bp0.y - bp3.y);
          if (boxH >= 11) {
            const halo = ctx.createRadialGradient(cx, cy, 1, cx, cy, boxH * 2.2);
            halo.addColorStop(0, hexToRgba(primaryTint, 0.26 * fogA));
            halo.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.ellipse(cx, cy, boxH * 2.1, boxH * 1.4, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 250, 240, ${(0.92 * fogA).toFixed(3)})`;
            ctx.font = `700 ${Math.round(clamp(boxH * 0.44, 7, 15))}px "Space Grotesk", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(b.billLabel, cx, cy);
          }
        }
      }
    }

    // 10. Soft wet road reflection spill beneath building
    if (dz < 150) {
      const refl = project(b.side * 6.2, 0.01, b.z + b.depth * 0.5, camX, camY, camZ, horizonY, fovScale);
      if (refl) {
        const rx = Math.max(16, refl.s * 6.6);
        const rg = ctx.createRadialGradient(refl.x, refl.y, 1, refl.x, refl.y, rx);
        rg.addColorStop(0, hexToRgba(b.shopWarm ? mood.lamp : primaryTint, 0.22 * fogA));
        rg.addColorStop(0.58, hexToRgba(secondaryTint, 0.1 * fogA));
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(refl.x, refl.y, rx, Math.max(4, refl.s * 1.35), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Draw a realistic night-lit boulevard tree with stone pit, bark, branching boughs & layered canopy
  function drawTree(tr, camX, camY, camZ, horizonY, fovScale, t, reduced) {
    const dz = tr.z - camZ;
    if (dz < 1.0 || dz > 220) return;

    const fogT = clamp(Math.pow(clamp(dz / 230), 1.2), 0, 0.80);
    const fogA = clamp(1 - dz / 220);

    const sway = reduced ? 0 : Math.sin(t * 0.0011 * tr.swaySpeed + tr.swayPhase) * 0.18;
    const base = project(tr.x, 0.22, tr.z, camX, camY, camZ, horizonY, fovScale);
    if (!base) return;
    const s = base.s;

    // 1. Recessed square stone tree pit + soil bed on the sidewalk
    if (dz < 125) {
      const pr = 1.05;
      const pit0 = project(tr.x - pr, 0.23, tr.z - pr, camX, camY, camZ, horizonY, fovScale);
      const pit1 = project(tr.x + pr, 0.23, tr.z - pr, camX, camY, camZ, horizonY, fovScale);
      const pit2 = project(tr.x + pr, 0.23, tr.z + pr, camX, camY, camZ, horizonY, fovScale);
      const pit3 = project(tr.x - pr, 0.23, tr.z + pr, camX, camY, camZ, horizonY, fovScale);
      if (pit0 && pit1 && pit2 && pit3) {
        quad(pit0, pit1, pit2, pit3, mixHex('#181412', mood.fogHex, fogT, 0.92), mixHex(mood.sidewalkEdge, mood.fogHex, fogT, 0.72), Math.max(1, s * 0.08));
      }
    }

    // Soft cast shadow on sidewalk
    const shadowX = base.x + tr.side * s * 1.1;
    ctx.fillStyle = `rgba(3, 6, 12, ${(0.38 * fogA).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(shadowX, base.y, Math.max(6, s * (tr.crownW * 0.72)), Math.max(2, s * 0.42), 0, 0, Math.PI * 2);
    ctx.fill();

    const trunkDark = mixHex(mood.trunkDark, mood.fogHex, fogT);
    const trunkMid = mixHex(mood.trunkMid, mood.fogHex, fogT);
    const lampRimCol = (Math.round(tr.z / 26) + (tr.side > 0 ? 1 : 0)) % 2 === 0 ? mood.lamp : mood.lampAlt;

    // 2. Species-specific realistic silhouette
    if (tr.species === 'palm') {
      const topPt = project(tr.x + tr.lean + sway * 0.9, tr.height, tr.z, camX, camY, camZ, horizonY, fovScale);
      const midPt = project(tr.x + tr.lean * 0.42 + sway * 0.35, tr.height * 0.52, tr.z, camX, camY, camZ, horizonY, fovScale);
      if (!topPt || !midPt) return;

      // Curved ringed palm trunk
      const bw = Math.max(2.2, tr.trunkBaseR * s * 2.1);
      const tw = Math.max(1.2, bw * 0.48);
      ctx.strokeStyle = trunkDark;
      ctx.lineWidth = bw;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.quadraticCurveTo(midPt.x, midPt.y, topPt.x, topPt.y);
      ctx.stroke();

      // Lighter road-facing rim along palm trunk
      ctx.strokeStyle = mixHex(trunkMid, lampRimCol, 0.25, 0.72 * fogA);
      ctx.lineWidth = Math.max(1, tw * 0.55);
      ctx.beginPath();
      ctx.moveTo(base.x - tr.side * bw * 0.26, base.y);
      ctx.quadraticCurveTo(midPt.x - tr.side * tw * 0.35, midPt.y, topPt.x - tr.side * tw * 0.25, topPt.y);
      ctx.stroke();

      // Graceful arching palm fronds with leaflet feathering
      const fDark = mixHex(mood.foliageDeep, mood.fogHex, fogT);
      const fMid = mixHex(mood.foliageMid, mood.fogHex, fogT);
      const fLight = mixHex(mood.foliageLight, mood.fogHex, fogT);

      for (let i = 0; i < tr.fronds.length; i++) {
        const fr = tr.fronds[i];
        const fxEnd = tr.x + tr.lean + sway * 1.4 + Math.sin(fr.angle) * fr.len;
        const fyMid = tr.height + fr.heightBoost * 1.15;
        const fyEnd = tr.height - fr.droop * 1.35;
        const midF = project(
          tr.x + tr.lean + sway * 1.1 + Math.sin(fr.angle) * fr.len * 0.52,
          fyMid,
          tr.z,
          camX, camY, camZ, horizonY, fovScale
        );
        const endF = project(fxEnd, fyEnd, tr.z, camX, camY, camZ, horizonY, fovScale);
        if (!midF || !endF) continue;

        ctx.strokeStyle = i % 2 === 0 ? fDark : fMid;
        ctx.lineWidth = Math.max(1.4, s * 0.14);
        ctx.beginPath();
        ctx.moveTo(topPt.x, topPt.y);
        ctx.quadraticCurveTo(midF.x, midF.y, endF.x, endF.y);
        ctx.stroke();

        // Leaflet feathery strokes hanging beneath the rachis
        if (dz < 130) {
          const steps = 6;
          for (let k = 1; k <= steps; k++) {
            const u = k / (steps + 1);
            const qx = (1 - u) * (1 - u) * topPt.x + 2 * (1 - u) * u * midF.x + u * u * endF.x;
            const qy = (1 - u) * (1 - u) * topPt.y + 2 * (1 - u) * u * midF.y + u * u * endF.y;
            const drop = (0.35 + (1 - Math.abs(u - 0.45)) * 0.85) * s * 0.82;
            const leanX = Math.sin(fr.angle) * drop * 0.25;
            ctx.strokeStyle = u < 0.4 ? fLight : i % 2 === 0 ? fMid : fDark;
            ctx.lineWidth = Math.max(0.9, s * 0.11);
            ctx.beginPath();
            ctx.moveTo(qx, qy);
            ctx.lineTo(qx + leanX, qy + drop);
            ctx.stroke();
          }
        }
      }
      return;
    }

    if (tr.species === 'cypress') {
      const fDeep = mixHex(mood.foliageDeep, mood.fogHex, fogT);
      const fMid = mixHex(mood.foliageMid, mood.fogHex, fogT);
      const fLit = mixHex(mood.foliageLight, lampRimCol, 0.22 * (1 - fogT));
      const trunkTop = project(tr.x + tr.lean * 0.25, tr.height * 0.28, tr.z, camX, camY, camZ, horizonY, fovScale);
      if (trunkTop) {
        ctx.strokeStyle = trunkDark;
        ctx.lineWidth = Math.max(1.8, tr.trunkBaseR * s * 1.9);
        ctx.beginPath();
        ctx.moveTo(base.x, base.y);
        ctx.lineTo(trunkTop.x, trunkTop.y);
        ctx.stroke();
      }
      for (let i = 0; i < tr.puffs.length; i++) {
        const pf = tr.puffs[i];
        const u = i / Math.max(1, tr.puffs.length - 1);
        const pt = project(tr.x + pf.ox + sway * (0.2 + u * 0.8), pf.oy, tr.z, camX, camY, camZ, horizonY, fovScale);
        if (!pt) continue;
        const rx = Math.max(2, pf.rx * s);
        const ry = Math.max(3, pf.ry * s);
        traceScallopedOval(pt.x, pt.y, rx, ry, pf.bumps, pf.rot);
        ctx.fillStyle = fDeep;
        ctx.fill();
        traceScallopedOval(pt.x - tr.side * rx * 0.14, pt.y - ry * 0.08, rx * 0.78, ry * 0.82, pf.bumps, pf.rot);
        ctx.fillStyle = i > tr.puffs.length - 3 ? fLit : fMid;
        ctx.fill();
      }
      return;
    }

    // ---- Broad Spreading Canopy Tree (Bengaluru Rain Tree / Gulmohar) ----
    const forkPt = project(tr.x + tr.lean * 0.45 + sway * 0.22, tr.height * 0.42, tr.z, camX, camY, camZ, horizonY, fovScale);
    if (!forkPt) return;

    const fDeep = mixHex(mood.foliageDeep, mood.fogHex, fogT);
    const fMid = mixHex(mood.foliageMid, mood.fogHex, fogT);
    const fLight = mixHex(mood.foliageLight, mood.fogHex, fogT * 0.85);
    const fSkyRim = mixHex(mood.foliageRim, mood.moonColor, 0.25, 0.42 * fogA);
    const fLampBounce = mixHex(mood.foliageLight, lampRimCol, 0.48, 0.56 * fogA);

    // Back canopy shadow pass (behind branches so limbs peek organically between leaves)
    for (let i = 0; i < tr.puffs.length; i++) {
      const pf = tr.puffs[i];
      if (pf.depth > 0.15) continue;
      const p = project(tr.x + pf.ox + sway, pf.oy + 0.12, tr.z, camX, camY, camZ, horizonY, fovScale);
      if (!p) continue;
      traceScallopedOval(p.x, p.y, Math.max(2.5, pf.rx * s * 1.08), Math.max(2, pf.ry * s * 1.06), pf.bumps, pf.rot);
      ctx.fillStyle = fDeep;
      ctx.fill();
    }

    // Tapered flared trunk with subtle bark grain + streetlamp rim highlight
    const bRad = Math.max(2.2, tr.trunkBaseR * s);
    const tRad = Math.max(1.2, bRad * 0.62);
    const ctrlX = lerp(base.x, forkPt.x, 0.45) - tr.side * bRad * 0.25;
    const ctrlY = lerp(base.y, forkPt.y, 0.5);

    // Flared base root collar polygon
    ctx.fillStyle = trunkDark;
    ctx.beginPath();
    ctx.moveTo(base.x - bRad * 1.38, base.y + 1);
    ctx.quadraticCurveTo(ctrlX - bRad * 0.8, ctrlY, forkPt.x - tRad, forkPt.y);
    ctx.lineTo(forkPt.x + tRad, forkPt.y);
    ctx.quadraticCurveTo(ctrlX + bRad * 0.8, ctrlY, base.x + bRad * 1.38, base.y + 1);
    ctx.closePath();
    ctx.fill();

    // Directional streetlamp rim along road-facing side of trunk
    ctx.strokeStyle = mixHex(trunkMid, lampRimCol, 0.24, 0.72 * fogA);
    ctx.lineWidth = Math.max(1, bRad * 0.42);
    ctx.beginPath();
    ctx.moveTo(base.x - tr.side * bRad * 0.72, base.y);
    ctx.quadraticCurveTo(ctrlX - tr.side * bRad * 0.55, ctrlY, forkPt.x - tr.side * tRad * 0.55, forkPt.y);
    ctx.stroke();

    // Subtle vertical bark texture lines up close
    if (dz < 75 && bRad > 4) {
      ctx.strokeStyle = `rgba(0, 0, 0, ${(0.35 * fogA).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.7, bRad * 0.12);
      ctx.beginPath();
      ctx.moveTo(base.x, base.y - bRad * 0.2);
      ctx.lineTo(forkPt.x, forkPt.y + tRad);
      ctx.moveTo(base.x + tr.side * bRad * 0.4, base.y - bRad * 0.3);
      ctx.lineTo(forkPt.x + tr.side * tRad * 0.35, forkPt.y + tRad * 1.2);
      ctx.stroke();
    }

    // Primary & secondary visible wooden boughs fanning up into canopy
    ctx.lineCap = 'round';
    for (const br of tr.branches) {
      const p0 = project(tr.x + br.x0 + sway * 0.22, br.y0, tr.z, camX, camY, camZ, horizonY, fovScale);
      const p1 = project(tr.x + br.x1 + sway * 0.85, br.y1, tr.z, camX, camY, camZ, horizonY, fovScale);
      if (!p0 || !p1) continue;
      ctx.strokeStyle = trunkDark;
      ctx.lineWidth = Math.max(1.2, br.thick * s * 2.0);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();

      if (dz < 110) {
        ctx.strokeStyle = mixHex(trunkMid, lampRimCol, 0.18, 0.48 * fogA);
        ctx.lineWidth = Math.max(0.7, br.thick * s * 0.72);
        ctx.beginPath();
        ctx.moveTo(p0.x - tr.side * 0.8, p0.y);
        ctx.lineTo(p1.x - tr.side * 0.5, p1.y);
        ctx.stroke();

        for (const sb of br.subBranches) {
          const sp0 = project(tr.x + sb.x0 + sway * 0.55, sb.y0, tr.z, camX, camY, camZ, horizonY, fovScale);
          const sp1 = project(tr.x + sb.x1 + sway * 0.95, sb.y1, tr.z, camX, camY, camZ, horizonY, fovScale);
          if (!sp0 || !sp1) continue;
          ctx.strokeStyle = trunkDark;
          ctx.lineWidth = Math.max(0.8, br.thick * s * 0.9);
          ctx.beginPath();
          ctx.moveTo(sp0.x, sp0.y);
          ctx.lineTo(sp1.x, sp1.y);
          ctx.stroke();
        }
      }
    }

    // Mid foliage masses
    for (let i = 0; i < tr.puffs.length; i++) {
      const pf = tr.puffs[i];
      const p = project(tr.x + pf.ox + sway, pf.oy, tr.z, camX, camY, camZ, horizonY, fovScale);
      if (!p) continue;
      const rx = Math.max(2.2, pf.rx * s);
      const ry = Math.max(1.8, pf.ry * s);
      traceScallopedOval(p.x, p.y, rx, ry, pf.bumps, pf.rot);
      ctx.fillStyle = pf.depth < -0.1 ? fDeep : fMid;
      ctx.fill();

      // Moonlit upper rim highlight on top-tier canopy puffs
      if (pf.oy > tr.height - tr.crownH * 0.58 && dz < 165) {
        traceScallopedOval(p.x - tr.side * rx * 0.08, p.y - ry * 0.16, rx * 0.86, ry * 0.68, pf.bumps, pf.rot);
        ctx.fillStyle = fLight;
        ctx.fill();

        if (dz < 115) {
          traceScallopedOval(p.x + rx * 0.05, p.y - ry * 0.34, rx * 0.68, ry * 0.42, pf.bumps, pf.rot);
          ctx.fillStyle = fSkyRim;
          ctx.fill();
        }
      }

      // Warm/cyan streetlamp under-lit leaf bounce on road-facing lower clusters
      if (dz < 120 && pf.ox * tr.side < 0.6 && pf.oy < tr.height - tr.crownH * 0.25) {
        traceScallopedOval(p.x - tr.side * rx * 0.18, p.y + ry * 0.24, rx * 0.64, ry * 0.44, pf.bumps, pf.rot);
        ctx.fillStyle = fLampBounce;
        ctx.fill();
      }
    }
  }

  function drawShrub(sh, camX, camY, camZ, horizonY, fovScale) {
    const dz = sh.z - camZ;
    if (dz < 1.0 || dz > 140) return;
    const fogT = clamp(Math.pow(clamp(dz / 150), 1.2), 0, 0.78);
    const fogA = clamp(1 - dz / 145);
    const p = project(sh.x, 0.22 + sh.h * 0.38, sh.z, camX, camY, camZ, horizonY, fovScale);
    const b = project(sh.x, 0.22, sh.z, camX, camY, camZ, horizonY, fovScale);
    if (!p || !b) return;
    const rx = Math.max(4, sh.w * b.s);
    const ry = Math.max(2.6, sh.h * b.s);

    // Concrete planter box
    ctx.fillStyle = mixHex(mood.sidewalkEdge, mood.fogHex, fogT, 0.92);
    ctx.fillRect(b.x - rx * 0.85, b.y - ry * 0.45, rx * 1.7, Math.max(2.5, ry * 0.5));

    // Rounded organic foliage mound
    ctx.fillStyle = mixHex(mood.foliageDeep, mood.fogHex, fogT);
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mixHex(mood.foliageLight, sh.accent || mood.lamp, sh.accent ? 0.18 : 0.12, 0.88 * fogA);
    ctx.beginPath();
    ctx.ellipse(p.x - sh.side * rx * 0.15, p.y - ry * 0.18, rx * 0.68, ry * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawLandmark(stop, idx, camX, camY, camZ, horizonY, fovScale, api, t) {
    const dz = stop.s - camZ;
    if (dz < -12 || dz > 265) return;

    const fogT = clamp(Math.pow(clamp(dz / 260), 1.2), 0, 0.78);
    const fogA = clamp(1 - dz / 250);
    const xFace = stop.side * 10.6;
    const xOut = stop.side * 20.4;
    const h = stop.id === 'cricshift' ? 21 : stop.id === 'estateiq' ? 32 : stop.id === 'library' ? 17 : 18.5;
    const z0 = Math.max(stop.s - 5.5, camZ + 0.9);
    const z1 = stop.s + 12;
    if (z1 <= z0 + 0.5) return;

    const pFace0 = project(xFace, 0.2, z0, camX, camY, camZ, horizonY, fovScale);
    const pFaceT = project(xFace, h, z0, camX, camY, camZ, horizonY, fovScale);
    const pFace1 = project(xFace, 0.2, z1, camX, camY, camZ, horizonY, fovScale);
    const pFace1T = project(xFace, h, z1, camX, camY, camZ, horizonY, fovScale);
    const pOut0 = project(xOut, 0.2, z0, camX, camY, camZ, horizonY, fovScale);
    const pOutT = project(xOut, h, z0, camX, camY, camZ, horizonY, fovScale);
    if (!pFace0 || !pFaceT || !pFace1 || !pFace1T || !pOut0 || !pOutT) return;

    // Distinct architectural base tones per landmark
    let wallFront = '#111829';
    let wallSide = '#18243a';
    if (stop.id === 'library') { wallFront = '#252129'; wallSide = '#342e34'; }
    else if (stop.id === 'contact') { wallFront = '#2d1e24'; wallSide = '#3f2a30'; }
    else if (stop.id === 'studio') { wallFront = '#1d1b24'; wallSide = '#292531'; }
    else if (stop.id === 'estateiq') { wallFront = '#0d1e2e'; wallSide = '#143045'; }
    else if (stop.id === 'cricshift') { wallFront = '#111a2c'; wallSide = '#192942'; }
    else if (stop.id === 'buildlab') { wallFront = '#18182e'; wallSide = '#232342'; }

    quad(pFace0, pOut0, pOutT, pFaceT, mixHex(wallFront, mood.fogHex, fogT));
    quad(pFace0, pFace1, pFace1T, pFaceT, mixHex(wallSide, mood.fogHex, fogT));

    // Architectural roof trim / cornice
    ctx.strokeStyle = mixHex(stop.color, '#ffffff', 0.25, 0.65 * fogA);
    ctx.lineWidth = Math.max(1.2, pFaceT.s * 0.16);
    ctx.beginPath();
    ctx.moveTo(pOutT.x, pOutT.y);
    ctx.lineTo(pFaceT.x, pFaceT.y);
    ctx.lineTo(pFace1T.x, pFace1T.y);
    ctx.stroke();

    // Unique architectural detailing per landmark
    if (dz < 190) {
      if (stop.id === 'estateiq') {
        // Curtain-wall glass grid + glowing crown step
        for (let r = 1; r <= 8; r++) {
          const ly = 5.4 + r * 3.1;
          if (ly >= h - 1) break;
          const l0 = project(xFace, ly, z0, camX, camY, camZ, horizonY, fovScale);
          const l1 = project(xFace, ly, z1, camX, camY, camZ, horizonY, fovScale);
          if (l0 && l1) {
            ctx.strokeStyle = hexToRgba(stop.color, 0.25 * fogA);
            ctx.lineWidth = Math.max(0.8, l0.s * 0.1);
            ctx.beginPath(); ctx.moveTo(l0.x, l0.y); ctx.lineTo(l1.x, l1.y); ctx.stroke();
          }
        }
        for (let c = 1; c < 5; c++) {
          const mz = lerp(stop.s - 5.5, z1, c / 5);
          if (mz <= z0 + 0.2) continue;
          const m0 = project(xFace, 5.4, mz, camX, camY, camZ, horizonY, fovScale);
          const m1 = project(xFace, h, mz, camX, camY, camZ, horizonY, fovScale);
          if (m0 && m1) {
            ctx.strokeStyle = `rgba(180, 232, 248, ${(0.22 * fogA).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, m0.s * 0.08);
            ctx.beginPath(); ctx.moveTo(m0.x, m0.y); ctx.lineTo(m1.x, m1.y); ctx.stroke();
          }
        }
        // Lit stepped crown spire
        const cr0 = project(xFace + stop.side * 1.4, h, z0 + 2, camX, camY, camZ, horizonY, fovScale);
        const cr1 = project(xFace + stop.side * 1.4, h, z1 - 2.5, camX, camY, camZ, horizonY, fovScale);
        const cr2 = project(xFace + stop.side * 1.4, h + 5.5, z1 - 2.5, camX, camY, camZ, horizonY, fovScale);
        const cr3 = project(xFace + stop.side * 1.4, h + 5.5, z0 + 2, camX, camY, camZ, horizonY, fovScale);
        if (cr0 && cr1 && cr2 && cr3) {
          quad(cr0, cr1, cr2, cr3, mixHex('#10263a', mood.fogHex, fogT), hexToRgba(stop.color, 0.75 * fogA), 1.6);
        }
      } else if (stop.id === 'library') {
        // Neoclassical fluted columns & warm tall reading windows
        for (let i = 0; i < 4; i++) {
          const cz = stop.s - 3.6 + i * 4.4;
          if (cz <= z0 + 0.1) continue;
          const cb = project(xFace - stop.side * 0.25, 0.2, cz, camX, camY, camZ, horizonY, fovScale);
          const ct = project(xFace - stop.side * 0.25, 13.5, cz, camX, camY, camZ, horizonY, fovScale);
          if (cb && ct) {
            ctx.strokeStyle = mixHex('#b8ad99', mood.fogHex, fogT, 0.85);
            ctx.lineWidth = Math.max(2, cb.s * 0.55);
            ctx.beginPath(); ctx.moveTo(cb.x, cb.y); ctx.lineTo(ct.x, ct.y); ctx.stroke();
          }
          if (i < 3) {
            const wz0 = cz + 0.9, wz1 = cz + 3.4;
            const w0 = project(xFace, 6.2, wz0, camX, camY, camZ, horizonY, fovScale);
            const w1 = project(xFace, 6.2, wz1, camX, camY, camZ, horizonY, fovScale);
            const w2 = project(xFace, 12.6, wz1, camX, camY, camZ, horizonY, fovScale);
            const w3 = project(xFace, 12.6, wz0, camX, camY, camZ, horizonY, fovScale);
            if (w0 && w1 && w2 && w3) {
              quad(w0, w1, w2, w3, `rgba(255, 224, 152, ${(0.56 * fogA).toFixed(3)})`);
            }
          }
        }
      } else if (stop.id === 'cricshift') {
        // Curved stadium canopy ribs + glowing LED scoreboard band
        const sb0 = project(xFace - stop.side * 0.1, 13.2, z0 + 0.5, camX, camY, camZ, horizonY, fovScale);
        const sb1 = project(xFace - stop.side * 0.1, 13.2, z1 - 0.5, camX, camY, camZ, horizonY, fovScale);
        const sb2 = project(xFace - stop.side * 0.1, 15.6, z1 - 0.5, camX, camY, camZ, horizonY, fovScale);
        const sb3 = project(xFace - stop.side * 0.1, 15.6, z0 + 0.5, camX, camY, camZ, horizonY, fovScale);
        if (sb0 && sb1 && sb2 && sb3) {
          quad(sb0, sb1, sb2, sb3, hexToRgba(stop.color, 0.72 * fogA));
        }
        // Stadium lattice floodlight towers with volumetric mist beams
        const pulse = 0.8 + 0.2 * Math.sin(t * 0.004);
        for (const lz of [stop.s - 2.5, stop.s + 9.2]) {
          if (lz <= camZ + 1) continue;
          const pBot = project(xFace + stop.side * 1.4, h, lz, camX, camY, camZ, horizonY, fovScale);
          const pTop = project(xFace + stop.side * 1.4, h + 9.5, lz, camX, camY, camZ, horizonY, fovScale);
          if (!pBot || !pTop) continue;
          ctx.strokeStyle = `rgba(180, 200, 224, ${(0.62 * fogA).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.4, pBot.s * 0.28);
          ctx.beginPath(); ctx.moveTo(pBot.x, pBot.y); ctx.lineTo(pTop.x, pTop.y); ctx.stroke();

          // Floodlight lamp bank
          const bw = Math.max(8, pTop.s * 2.2);
          const bh = Math.max(3, pTop.s * 0.9);
          ctx.fillStyle = `rgba(255, 248, 214, ${(0.95 * fogA * pulse).toFixed(3)})`;
          ctx.fillRect(pTop.x - bw * 0.5, pTop.y - bh * 0.5, bw, bh);

          const rg = ctx.createRadialGradient(pTop.x, pTop.y, 1, pTop.x, pTop.y, Math.max(22, pTop.s * 10));
          rg.addColorStop(0, `rgba(255, 246, 206, ${(0.76 * fogA * pulse).toFixed(3)})`);
          rg.addColorStop(0.28, `rgba(255, 226, 132, ${(0.24 * fogA * pulse).toFixed(3)})`);
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(pTop.x, pTop.y, Math.max(22, pTop.s * 10), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (stop.id === 'contact') {
        // Heritage Post Office clock dial above entrance
        const clk = project(xFace - stop.side * 0.15, 14.2, stop.s + 3.2, camX, camY, camZ, horizonY, fovScale);
        if (clk && dz < 140) {
          const cr = Math.max(5, clk.s * 1.35);
          ctx.fillStyle = `rgba(255, 242, 206, ${(0.92 * fogA).toFixed(3)})`;
          ctx.strokeStyle = mixHex('#5c3d32', mood.fogHex, fogT);
          ctx.lineWidth = Math.max(1.2, cr * 0.16);
          ctx.beginPath(); ctx.arc(clk.x, clk.y, cr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Clock hands
          ctx.strokeStyle = '#1d1414';
          ctx.lineWidth = Math.max(1, cr * 0.1);
          ctx.beginPath();
          ctx.moveTo(clk.x, clk.y);
          ctx.lineTo(clk.x + cr * 0.45, clk.y - cr * 0.25);
          ctx.moveTo(clk.x, clk.y);
          ctx.lineTo(clk.x, clk.y - cr * 0.62);
          ctx.stroke();
        }
      } else {
        // Studio / Build Lab tall loft mullion windows
        for (let r = 0; r < 2; r++) {
          const wy0 = 6.4 + r * 5.2;
          const wy1 = wy0 + 3.8;
          for (let c = 0; c < 3; c++) {
            const wz0 = stop.s - 3.6 + c * 4.8;
            const wz1 = wz0 + 3.8;
            if (wz1 <= z0 + 0.2) continue;
            const cw0 = Math.max(wz0, z0 + 0.05);
            const w0 = project(xFace, wy0, cw0, camX, camY, camZ, horizonY, fovScale);
            const w1 = project(xFace, wy0, wz1, camX, camY, camZ, horizonY, fovScale);
            const w2 = project(xFace, wy1, wz1, camX, camY, camZ, horizonY, fovScale);
            const w3 = project(xFace, wy1, cw0, camX, camY, camZ, horizonY, fovScale);
            if (!w0 || !w1 || !w2 || !w3) continue;
            const tint = stop.id === 'studio' ? '#ffcf80' : stop.color;
            quad(w0, w1, w2, w3, hexToRgba(tint, (0.34 + (c % 2) * 0.2) * fogA));
          }
        }
      }
    }

    // Glowing architectural portal frame on sidewalk
    const portal0 = project(xFace - stop.side * 0.1, 0.22, stop.s - 2, camX, camY, camZ, horizonY, fovScale);
    const portal1 = project(xFace - stop.side * 0.1, 0.22, stop.s + 5.5, camX, camY, camZ, horizonY, fovScale);
    const portal1T = project(xFace - stop.side * 0.1, 5.4, stop.s + 5.5, camX, camY, camZ, horizonY, fovScale);
    const portal0T = project(xFace - stop.side * 0.1, 5.4, stop.s - 2, camX, camY, camZ, horizonY, fovScale);
    if (portal0 && portal1 && portal1T && portal0T) {
      const doorGlow = ctx.createLinearGradient(portal0.x, portal0T.y, portal0.x, portal0.y);
      doorGlow.addColorStop(0, hexToRgba(stop.color, 0.42 * fogA));
      doorGlow.addColorStop(1, hexToRgba(stop.color, 0.92 * fogA));
      quad(portal0, portal1, portal1T, portal0T, doorGlow);
    }

    // Illuminated neon fascia signboard
    const signAnchor = project(xFace - stop.side * 0.5, 9.2, stop.s + 1.5, camX, camY, camZ, horizonY, fovScale);
    if (signAnchor && dz < 165) {
      const sw = Math.max(54, signAnchor.s * 9.5);
      const sh = Math.max(16, signAnchor.s * 2.4);
      const sx = signAnchor.x - sw * 0.5;
      const sy = signAnchor.y - sh * 0.5;

      const halo = ctx.createRadialGradient(signAnchor.x, signAnchor.y, 2, signAnchor.x, signAnchor.y, sw * 0.85);
      halo.addColorStop(0, hexToRgba(stop.color, 0.34 * fogA));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.ellipse(signAnchor.x, signAnchor.y, sw * 0.9, sh * 1.9, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(6, 12, 24, ${(0.88 * fogA).toFixed(3)})`;
      ctx.strokeStyle = hexToRgba(stop.color, 0.95 * fogA);
      ctx.lineWidth = clamp(signAnchor.s * 0.14, 1.2, 2.8);
      ctx.beginPath();
      ctx.roundRect(sx, sy, sw, sh, Math.min(8, sh * 0.28));
      ctx.fill();
      ctx.stroke();

      if (sh >= 13) {
        ctx.fillStyle = hexToRgba(stop.color, fogA);
        ctx.font = `700 ${Math.round(clamp(sh * 0.48, 8, 22))}px "Space Grotesk", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stop.name.toUpperCase(), signAnchor.x, signAnchor.y + 0.5);
      }
    }

    // Glowing puddle reflection spilled onto wet asphalt
    const roadGlow = project(stop.side * 4.5, 0.02, stop.s + 1.5, camX, camY, camZ, horizonY, fovScale);
    if (roadGlow) {
      const rx = Math.max(24, roadGlow.s * 8.5);
      const ry = Math.max(8, roadGlow.s * 2.1);
      const rg = ctx.createRadialGradient(roadGlow.x, roadGlow.y, 1, roadGlow.x, roadGlow.y, rx);
      rg.addColorStop(0, hexToRgba(stop.color, 0.34 * fogA));
      rg.addColorStop(0.5, hexToRgba(stop.color, 0.12 * fogA));
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(roadGlow.x, roadGlow.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    if (signAnchor && api.pin) {
      const nx = (signAnchor.x / W) * 2 - 1;
      const ny = 1 - (signAnchor.y / H) * 2;
      const zNorm = clamp(dz / 120, -1, 1);
      api.pin(idx, nx, ny - 0.12, zNorm);
    }
  }

  function drawStreetLampPair(z, camX, camY, camZ, horizonY, fovScale) {
    for (const side of [-1, 1]) {
      const base = project(side * 8.85, 0.22, z, camX, camY, camZ, horizonY, fovScale);
      const top = project(side * 8.85, 9.2, z, camX, camY, camZ, horizonY, fovScale);
      const arm = project(side * 6.5, 9.2, z, camX, camY, camZ, horizonY, fovScale);
      if (!base || !top || !arm) continue;
      const fogA = clamp(1 - base.dz / 215);

      // Tapered steel streetlamp post with curved neck
      ctx.strokeStyle = `rgba(38, 50, 68, ${(0.92 * fogA).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, base.s * 0.17);
      ctx.beginPath();
      ctx.moveTo(base.x, base.y);
      ctx.lineTo(top.x, top.y);
      ctx.lineTo(arm.x, arm.y);
      ctx.stroke();

      const lampColor = (Math.round(z / 26) + (side > 0 ? 1 : 0)) % 2 === 0 ? mood.lamp : mood.lampAlt;
      const lr = Math.max(3.5, arm.s * 2.5);
      const halo = ctx.createRadialGradient(arm.x, arm.y, 0.5, arm.x, arm.y, lr);
      halo.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fogA).toFixed(3)})`);
      halo.addColorStop(0.18, hexToRgba(lampColor, 0.78 * fogA));
      halo.addColorStop(0.45, hexToRgba(lampColor, 0.26 * fogA));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(arm.x, arm.y, lr, 0, Math.PI * 2);
      ctx.fill();

      // Volumetric light cone onto wet road
      const pool = project(side * 5.2, 0.02, z, camX, camY, camZ, horizonY, fovScale);
      if (pool && base.dz < 145) {
        const cone = ctx.createLinearGradient(arm.x, arm.y, pool.x, pool.y);
        cone.addColorStop(0, hexToRgba(lampColor, 0.18 * fogA));
        cone.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(arm.x - lr * 0.08, arm.y);
        ctx.lineTo(arm.x + lr * 0.08, arm.y);
        ctx.lineTo(pool.x + Math.max(12, pool.s * 4.2), pool.y);
        ctx.lineTo(pool.x - Math.max(12, pool.s * 4.2), pool.y);
        ctx.closePath();
        ctx.fill();

        const rg = ctx.createRadialGradient(pool.x, pool.y, 1, pool.x, pool.y, Math.max(12, pool.s * 4.2));
        rg.addColorStop(0, hexToRgba(lampColor, 0.30 * fogA));
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(pool.x, pool.y, Math.max(10, pool.s * 4.2), Math.max(3, pool.s * 1.1), 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawTrafficVehicle(c, camX, camY, camZ, horizonY, fovScale, dt) {
    c.z += c.dir * c.speed * dt;
    if (c.z < 5) c.z = 215 + Math.random() * 18;
    if (c.z > 235) c.z = 12;

    const wz = camZ + c.z;
    const base = project(c.lane, 0.02, wz, camX, camY, camZ, horizonY, fovScale);
    if (!base || base.dz > 210 || base.dz < 3) return;

    const s = base.s;
    const fogT = clamp(Math.pow(clamp(base.dz / 210), 1.2), 0, 0.82);
    const fogA = clamp(1 - base.dz / 210);
    const oncoming = c.dir < 0;

    // Physical vehicle dimensions in world metres
    const isSuv = c.type === 'suv';
    const isCoupe = c.type === 'coupe';
    const isHatch = c.type === 'hatch';
    const vehW = isSuv ? 2.02 : isCoupe ? 1.94 : 1.84;
    const lowerH = isSuv ? 0.92 : isCoupe ? 0.66 : 0.78;
    const roofH = isSuv ? 1.72 : isCoupe ? 1.24 : isHatch ? 1.48 : 1.40;
    const roofW = vehW * (isSuv ? 0.82 : isCoupe ? 0.70 : 0.76);
    const groundClear = 0.18;

    const hw = vehW * s * 0.5;
    const rw = roofW * s * 0.5;
    const cx = base.x;
    const by = base.y;
    const yBodyBot = by - groundClear * s;
    const yBelt = by - lowerH * s;
    const yRoof = by - roofH * s;
    const rad = Math.max(1.5, s * 0.14);

    // Distant cars become sleek compact light-wrapped silhouettes smoothly
    const paintTop = mixHex(c.paint.body, mood.fogHex, fogT);
    const paintBot = mixHex(c.paint.shade, mood.fogHex, fogT);
    const darkTrim = mixHex('#0d121a', mood.fogHex, fogT * 0.8);

    // 1. Headlight volumetric beams or taillight glow pools on wet asphalt
    if (oncoming) {
      const beamLen = Math.max(12, s * 8.5);
      const beamW = Math.max(8, hw * 1.45);
      const hlY = yBelt + (yBodyBot - yBelt) * 0.42;
      for (const side of [-1, 1]) {
        const hx = cx + side * hw * 0.74;
        const beam = ctx.createLinearGradient(hx, hlY, hx + side * beamW * 0.2, by + beamLen);
        beam.addColorStop(0, hexToRgba(c.hlTint, 0.30 * fogA));
        beam.addColorStop(0.45, hexToRgba(c.hlTint, 0.10 * fogA));
        beam.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(hx - hw * 0.12, hlY);
        ctx.lineTo(hx + hw * 0.12, hlY);
        ctx.lineTo(hx + side * beamW * 0.65 + beamW * 0.35, by + beamLen);
        ctx.lineTo(hx + side * beamW * 0.15 - beamW * 0.55, by + beamLen);
        ctx.closePath();
        ctx.fill();
      }
      // Wet asphalt twin headlight mirror streaks
      const refl = ctx.createRadialGradient(cx, by + s * 1.1, 1, cx, by + s * 1.1, Math.max(14, hw * 2.1));
      refl.addColorStop(0, hexToRgba(c.hlTint, 0.28 * fogA));
      refl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.ellipse(cx, by + s * 1.1, Math.max(12, hw * 1.85), Math.max(3, s * 0.65), 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const refl = ctx.createRadialGradient(cx, by + s * 0.55, 1, cx, by + s * 0.55, Math.max(10, hw * 1.65));
      refl.addColorStop(0, `rgba(255, 48, 42, ${(0.28 * fogA).toFixed(3)})`);
      refl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.ellipse(cx, by + s * 0.55, Math.max(8, hw * 1.5), Math.max(2, s * 0.42), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Contact shadow underneath chassis
    ctx.fillStyle = `rgba(2, 5, 12, ${(0.72 * fogA).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(cx, by + Math.max(1, s * 0.04), hw * 1.14, Math.max(1.8, s * 0.24), 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Tires (left & right rubber treads)
    const tireW = Math.max(2, hw * 0.24);
    const tireH = Math.max(2, (groundClear + 0.14) * s);
    ctx.fillStyle = mixHex('#080b10', mood.fogHex, fogT * 0.7);
    ctx.beginPath();
    ctx.roundRect(cx - hw * 0.96, yBodyBot - tireH * 0.35, tireW, tireH * 1.35, Math.max(1, rad * 0.55));
    ctx.roundRect(cx + hw * 0.96 - tireW, yBodyBot - tireH * 0.35, tireW, tireH * 1.35, Math.max(1, rad * 0.55));
    ctx.fill();

    // 4. Side mirrors (protruding past beltline)
    if (hw > 10) {
      const mW = Math.max(2.5, hw * 0.18);
      const mH = Math.max(1.8, s * 0.12);
      ctx.fillStyle = paintBot;
      ctx.beginPath();
      ctx.roundRect(cx - hw * 0.98 - mW * 0.6, yBelt - mH * 1.3, mW, mH, 2);
      ctx.roundRect(cx + hw * 0.98 - mW * 0.4, yBelt - mH * 1.3, mW, mH, 2);
      ctx.fill();
    }

    // 5. Roof rails for SUVs
    if (c.hasRoofRails && hw > 11) {
      ctx.strokeStyle = mixHex('#8f9aae', mood.fogHex, fogT, 0.78);
      ctx.lineWidth = Math.max(1, s * 0.05);
      ctx.beginPath();
      ctx.moveTo(cx - rw * 0.82, yRoof);
      ctx.lineTo(cx - rw * 0.82, yRoof - s * 0.08);
      ctx.moveTo(cx + rw * 0.82, yRoof);
      ctx.lineTo(cx + rw * 0.82, yRoof - s * 0.08);
      ctx.stroke();
    }

    // 6. Upper cabin greenhouse + pillars
    const cabinGrad = ctx.createLinearGradient(cx, yRoof, cx, yBelt);
    cabinGrad.addColorStop(0, paintTop);
    cabinGrad.addColorStop(1, paintBot);
    ctx.fillStyle = cabinGrad;
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.90, yBelt + 1);
    ctx.lineTo(cx - rw * 1.02, yRoof + rad * 0.5);
    ctx.quadraticCurveTo(cx - rw * 0.96, yRoof, cx - rw * 0.72, yRoof);
    ctx.lineTo(cx + rw * 0.72, yRoof);
    ctx.quadraticCurveTo(cx + rw * 0.96, yRoof, cx + rw * 1.02, yRoof + rad * 0.5);
    ctx.lineTo(cx + hw * 0.90, yBelt + 1);
    ctx.closePath();
    ctx.fill();

    // Windshield / Rear glass with night-sky reflection gradient
    const gPad = Math.max(1, hw * 0.09);
    const gGrad = ctx.createLinearGradient(cx - rw, yRoof, cx + rw, yBelt);
    gGrad.addColorStop(0, mixHex('#091322', mood.fogHex, fogT * 0.6));
    gGrad.addColorStop(0.45, mixHex(mood.skyBot, '#2a4d78', 0.45, 0.92));
    gGrad.addColorStop(1, mixHex('#0a1220', mood.fogHex, fogT * 0.6));
    ctx.fillStyle = gGrad;
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.80 + gPad * 0.5, yBelt - Math.max(1, s * 0.05));
    ctx.lineTo(cx - rw * 0.86, yRoof + Math.max(1.2, s * 0.09));
    ctx.lineTo(cx + rw * 0.86, yRoof + Math.max(1.2, s * 0.09));
    ctx.lineTo(cx + hw * 0.80 - gPad * 0.5, yBelt - Math.max(1, s * 0.05));
    ctx.closePath();
    ctx.fill();

    // Subtle interior sky-shine slash across glass
    if (hw > 14) {
      ctx.strokeStyle = hexToRgba(mood.moonRim, 0.28 * fogA);
      ctx.lineWidth = Math.max(1, s * 0.05);
      ctx.beginPath();
      ctx.moveTo(cx - rw * 0.55, yRoof + s * 0.16);
      ctx.lineTo(cx - rw * 0.18, yBelt - s * 0.14);
      ctx.stroke();

      // Faint headrest/silhouette inside cabin for real depth
      ctx.fillStyle = `rgba(6, 10, 18, ${(0.58 * fogA).toFixed(3)})`;
      for (const sx of [-rw * 0.36, rw * 0.36]) {
        ctx.beginPath();
        ctx.roundRect(cx + sx - s * 0.13, yBelt - s * 0.32, s * 0.26, s * 0.24, Math.max(1, s * 0.06));
        ctx.fill();
      }
    }

    // 7. Lower main body chassis (hood / trunk + bumper)
    const bodyGrad = ctx.createLinearGradient(cx, yBelt, cx, yBodyBot);
    bodyGrad.addColorStop(0, paintTop);
    bodyGrad.addColorStop(0.55, mixHex(c.paint.body, c.paint.shade, 0.35 + fogT * 0.4));
    bodyGrad.addColorStop(1, paintBot);
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(cx - hw, yBodyBot - rad * 0.8);
    ctx.lineTo(cx - hw * 0.98, yBelt + rad * 0.8);
    ctx.quadraticCurveTo(cx - hw * 0.94, yBelt, cx - hw * 0.78, yBelt);
    ctx.lineTo(cx + hw * 0.78, yBelt);
    ctx.quadraticCurveTo(cx + hw * 0.94, yBelt, cx + hw * 0.98, yBelt + rad * 0.8);
    ctx.lineTo(cx + hw, yBodyBot - rad * 0.8);
    ctx.quadraticCurveTo(cx + hw, yBodyBot, cx + hw * 0.86, yBodyBot);
    ctx.lineTo(cx - hw * 0.86, yBodyBot);
    ctx.quadraticCurveTo(cx - hw, yBodyBot, cx - hw, yBodyBot - rad * 0.8);
    ctx.closePath();
    ctx.fill();

    // Subtle specular streetlamp edge line across hood/trunk
    ctx.strokeStyle = `rgba(255, 248, 232, ${(0.34 * fogA).toFixed(3)})`;
    ctx.lineWidth = Math.max(0.8, s * 0.04);
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.82, yBelt + 1);
    ctx.lineTo(cx + hw * 0.82, yBelt + 1);
    ctx.stroke();

    const bodyH = yBodyBot - yBelt;

    if (oncoming) {
      // ---- FRONT VIEW: Grille, bumper intake, fog lamps, projector headlights, plate ----
      // Radiator grille
      const gw = hw * 0.84;
      const gh = Math.max(2, bodyH * 0.34);
      const gy = yBelt + bodyH * 0.28;
      ctx.fillStyle = darkTrim;
      ctx.beginPath();
      ctx.roundRect(cx - gw * 0.5, gy, gw, gh, Math.max(1, gh * 0.24));
      ctx.fill();
      if (hw > 14) {
        ctx.strokeStyle = mixHex('#9ca8bc', mood.fogHex, fogT, 0.55);
        ctx.lineWidth = Math.max(0.7, s * 0.03);
        ctx.stroke();
        // Horizontal chrome slat + emblem
        ctx.beginPath();
        ctx.moveTo(cx - gw * 0.44, gy + gh * 0.5);
        ctx.lineTo(cx + gw * 0.44, gy + gh * 0.5);
        ctx.stroke();
        ctx.fillStyle = mixHex('#dce4f0', mood.fogHex, fogT, 0.85);
        ctx.beginPath();
        ctx.arc(cx, gy + gh * 0.5, Math.max(1.2, gh * 0.22), 0, Math.PI * 2);
        ctx.fill();
      }

      // Lower bumper air intake
      ctx.fillStyle = `rgba(6, 9, 14, ${(0.82 * fogA).toFixed(3)})`;
      ctx.beginPath();
      ctx.roundRect(cx - hw * 0.54, yBodyBot - bodyH * 0.24, hw * 1.08, Math.max(1.5, bodyH * 0.16), 2);
      ctx.fill();

      // Front license plate
      if (hw > 14) {
        const pw = hw * 0.38;
        const ph = Math.max(2.5, bodyH * 0.19);
        ctx.fillStyle = mixHex('#edf0f2', mood.fogHex, fogT * 0.65);
        ctx.fillRect(cx - pw * 0.5, yBodyBot - bodyH * 0.32, pw, ph);
      }

      // Projector headlights with crisp LED DRLs & soft lens flare
      const hlW = Math.max(3.5, hw * 0.34);
      const hlH = Math.max(2.0, bodyH * 0.24);
      const hlY = yBelt + bodyH * 0.26;
      for (const side of [-1, 1]) {
        const hx = side < 0 ? cx - hw * 0.88 : cx + hw * 0.88 - hlW;
        const hcx = hx + hlW * 0.5;
        const hcy = hlY + hlH * 0.5;

        // Soft ambient glare halo
        const glareR = Math.max(5, s * 1.15);
        const glare = ctx.createRadialGradient(hcx, hcy, 0.5, hcx, hcy, glareR);
        glare.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * fogA).toFixed(3)})`);
        glare.addColorStop(0.28, hexToRgba(c.hlTint, 0.62 * fogA));
        glare.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glare;
        ctx.beginPath();
        ctx.arc(hcx, hcy, glareR, 0, Math.PI * 2);
        ctx.fill();

        // Housing + bright projector bulb
        ctx.fillStyle = c.hlTint;
        ctx.beginPath();
        ctx.roundRect(hx, hlY, hlW, hlH, Math.max(1, hlH * 0.4));
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(hcx, hcy, Math.max(1.2, hlH * 0.38), 0, Math.PI * 2);
        ctx.fill();

        // Lower fog lamps
        if (hw > 16) {
          ctx.fillStyle = hexToRgba('#ffe6a8', 0.78 * fogA);
          ctx.beginPath();
          ctx.arc(cx + side * hw * 0.70, yBodyBot - bodyH * 0.16, Math.max(1.2, s * 0.08), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // ---- REAR VIEW: Taillight clusters, rear plate, diffuser ----
      const tlW = Math.max(3.5, hw * 0.38);
      const tlH = Math.max(2.0, bodyH * 0.24);
      const tlY = yBelt + bodyH * 0.22;
      for (const side of [-1, 1]) {
        const tx = side < 0 ? cx - hw * 0.90 : cx + hw * 0.90 - tlW;
        const tcx = tx + tlW * 0.5;
        const tcy = tlY + tlH * 0.5;

        const halo = ctx.createRadialGradient(tcx, tcy, 0.5, tcx, tcy, Math.max(4.5, s * 0.85));
        halo.addColorStop(0, `rgba(255, 72, 62, ${(0.88 * fogA).toFixed(3)})`);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(tcx, tcy, Math.max(4.5, s * 0.85), 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ff362e';
        ctx.beginPath();
        ctx.roundRect(tx, tlY, tlW, tlH, Math.max(1, tlH * 0.35));
        ctx.fill();
        ctx.fillStyle = '#ffd2c8';
        ctx.fillRect(tx + tlW * 0.18, tlY + tlH * 0.32, tlW * 0.64, Math.max(1, tlH * 0.28));
      }

      // Rear diffuser
      ctx.fillStyle = darkTrim;
      ctx.beginPath();
      ctx.roundRect(cx - hw * 0.72, yBodyBot - bodyH * 0.24, hw * 1.44, Math.max(1.8, bodyH * 0.22), 2);
      ctx.fill();

      // Rear plate
      if (hw > 13) {
        const pw = hw * 0.36;
        const ph = Math.max(2.5, bodyH * 0.20);
        ctx.fillStyle = mixHex('#f2ece0', mood.fogHex, fogT * 0.6);
        ctx.fillRect(cx - pw * 0.5, yBelt + bodyH * 0.44, pw, ph);
      }
    }
  }

  function drawTraffic(camX, camY, camZ, horizonY, fovScale, dt) {
    // Update & draw back-to-front so closer vehicles naturally occlude farther ones
    const sorted = [...traffic].sort((a, b) => b.z - a.z);
    for (const c of sorted) {
      drawTrafficVehicle(c, camX, camY, camZ, horizonY, fovScale, dt);
    }
  }

  function drawHeroCar(t, speedFactor, braking, steer, enterU) {
    const scaleBase = clamp(Math.min(W / 1280, H / 720), 0.56, 1.18);
    const entryScale = 1 + enterU * 0.45;
    const bounce = Math.sin(t * 0.011 + wheelPhase * 0.3) * (0.9 + speedFactor * 2.1);
    const cx = W * 0.5 + steer * 24;
    const cy = H * 0.79 + bounce + enterU * 26;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleBase * entryScale, scaleBase * entryScale);
    ctx.rotate(steer * 0.025);

    // Headlight volumetric cones slicing forward down the wet road
    for (const sx of [-62, 62]) {
      const cone = ctx.createLinearGradient(sx, -18, sx * 2.5, -210);
      cone.addColorStop(0, hexToRgba(mood.lamp, 0.24));
      cone.addColorStop(0.65, hexToRgba(mood.lamp, 0.07));
      cone.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(sx - 12, -16);
      ctx.lineTo(sx + 12, -16);
      ctx.lineTo(sx * 2.3 + 75, -215);
      ctx.lineTo(sx * 2.3 - 75, -215);
      ctx.closePath();
      ctx.fill();
    }

    // Contact shadow + red OLED reflection on wet asphalt
    ctx.fillStyle = 'rgba(2, 5, 12, 0.85)';
    ctx.beginPath();
    ctx.ellipse(0, 48, 126, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    const brakeBoost = braking ? 0.68 : 0.34;
    const tailRefl = ctx.createRadialGradient(0, 56, 8, 0, 56, 138);
    tailRefl.addColorStop(0, `rgba(255, 58, 52, ${brakeBoost})`);
    tailRefl.addColorStop(0.5, `rgba(255, 42, 42, ${(brakeBoost * 0.32).toFixed(3)})`);
    tailRefl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = tailRefl;
    ctx.beginPath();
    ctx.ellipse(0, 58, 148, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tires
    ctx.fillStyle = '#070a10';
    for (const tx of [-92, 58]) {
      ctx.beginPath();
      ctx.roundRect(tx, 18, 34, 34, 10);
      ctx.fill();
      ctx.fillStyle = '#182230';
      ctx.fillRect(tx + 4, 24, 26, 3);
      ctx.fillStyle = '#070a10';
    }

    // Wide sculpted rear haunches & body
    const bodyGrad = ctx.createLinearGradient(0, -48, 0, 32);
    bodyGrad.addColorStop(0, mood.heroPaint);
    bodyGrad.addColorStop(0.45, mood.heroPaint);
    bodyGrad.addColorStop(1, mood.heroShade);

    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#1a1b22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-102, 24);
    ctx.lineTo(-100, -10);
    ctx.quadraticCurveTo(-96, -28, -76, -34);
    ctx.lineTo(-56, -74);
    ctx.quadraticCurveTo(-48, -86, -28, -86);
    ctx.lineTo(28, -86);
    ctx.quadraticCurveTo(48, -86, 56, -74);
    ctx.lineTo(76, -34);
    ctx.quadraticCurveTo(96, -28, 100, -10);
    ctx.lineTo(102, 24);
    ctx.quadraticCurveTo(102, 34, 86, 34);
    ctx.lineTo(-86, 34);
    ctx.quadraticCurveTo(-102, 34, -102, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Side mirrors
    ctx.fillStyle = '#161b26';
    ctx.beginPath();
    ctx.roundRect(-84, -46, 22, 10, 4);
    ctx.roundRect(62, -46, 22, 10, 4);
    ctx.fill();

    // Fastback dark-glass rear windshield
    const glassGrad = ctx.createLinearGradient(-44, -82, 42, -30);
    glassGrad.addColorStop(0, '#0b1836');
    glassGrad.addColorStop(0.32, '#2a4a82');
    glassGrad.addColorStop(0.55, '#4c2668');
    glassGrad.addColorStop(0.82, '#1d566b');
    glassGrad.addColorStop(1, '#261a44');
    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(-50, -34);
    ctx.lineTo(-39, -74);
    ctx.quadraticCurveTo(0, -80, 39, -74);
    ctx.lineTo(50, -34);
    ctx.closePath();
    ctx.fill();

    // Specular trim line
    ctx.strokeStyle = 'rgba(255, 244, 210, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-78, -28);
    ctx.lineTo(78, -28);
    ctx.stroke();

    // Full-width cyber OLED taillight bar
    ctx.shadowColor = '#ff3838';
    ctx.shadowBlur = braking ? 28 : 16;
    ctx.fillStyle = braking ? '#ff6b5a' : '#ff3c30';
    ctx.beginPath();
    ctx.roundRect(-88, -14, 176, 8, 4);
    ctx.fill();
    ctx.fillStyle = '#ffd2c8';
    ctx.beginPath();
    ctx.roundRect(-84, -12, 38, 4, 2);
    ctx.roundRect(46, -12, 38, 4, 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Rear diffuser & exhaust tips
    ctx.fillStyle = '#0e131d';
    ctx.beginPath();
    ctx.roundRect(-82, 16, 164, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#404c61';
    for (const ex of [-66, 48]) {
      ctx.beginPath();
      ctx.roundRect(ex, 22, 18, 9, 4);
      ctx.fill();
    }

    // Illuminated custom plate: PG · 01
    ctx.fillStyle = '#f8f2df';
    ctx.strokeStyle = '#d4a334';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(-31, 4, 62, 16, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f1623';
    ctx.font = '700 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PG · 01', 0, 12.5);

    ctx.restore();
  }

  function drawAtmosphere(dt, speedFactor, t) {
    const count = mood.rainCount;
    ctx.lineCap = 'round';
    for (let i = 0; i < count; i++) {
      const r = rain[i];
      r.y += r.speed * dt * (1.2 + speedFactor * 0.9);
      r.x -= r.speed * dt * 0.14;
      if (r.y > 1.05) { r.y = -0.05; r.x = Math.random() * 1.15; }
      if (r.x < -0.05) r.x = 1.05;
      const rx = r.x * W;
      const ry = r.y * H;
      const len = r.len * H * (0.75 + speedFactor * 0.55);
      const rc = i % 3 === 0 ? mood.palette[r.colorIdx % mood.palette.length] : '#c8e4ff';
      ctx.strokeStyle = hexToRgba(rc, mood.rainAlpha * 0.52);
      ctx.lineWidth = r.thick;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - len * 0.14, ry + len);
      ctx.stroke();
    }

    for (const e of embers) {
      const ex = ((e.x + Math.sin(t * 0.0005 + e.phase) * 0.028) * W + W) % W;
      const ey = ((e.y - t * 0.000018 * e.speed) * H + H) % H;
      const pulse = 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.002 + e.phase));
      const ec = mood.palette[e.colorIdx % mood.palette.length];
      ctx.fillStyle = hexToRgba(ec, 0.32 * pulse);
      ctx.beginPath();
      ctx.arc(ex, ey, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let lastFrame = performance.now();

  function drawCity(t) {
    const api = window.cityTrip;
    if (!api) return;
    if (!worldBuilt) buildWorld(api.stops || []);

    const dt = clamp((t - lastFrame) / 1000, 0.001, 0.05);
    lastFrame = t;

    const at = api.at;
    const rawVel = (at - prevAt) / dt;
    prevAt = at;
    velocity = lerp(velocity, rawVel, 0.14);
    const speedFactor = clamp(Math.abs(velocity) / 42, 0, 1);
    const braking = velocity < -1.5 || (api.at > 0 && Math.abs(velocity) < 0.8 && api.targetSpeed === 0);
    wheelPhase += velocity * dt;

    pointer.nx = lerp(pointer.nx, pointer.tx, 0.07);
    pointer.ny = lerp(pointer.ny, pointer.ty, 0.07);

    const enterU = api.entry || 0;
    const camZ = at - 1.5 + enterU * 9;
    const camX = pointer.nx * 1.45 + Math.sin(at * 0.03) * 0.3;
    const camY = 3.25 - pointer.ny * 0.38 - enterU * 0.6;
    const horizonY = H * (0.47 - pointer.ny * 0.025);
    const fovScale = Math.min(W, H * 1.45) * 0.72;

    drawSky(t, horizonY, camX);
    drawRoad(camX, camY, camZ, horizonY, fovScale, speedFactor);

    // Unified Painter's Algorithm queue: buildings, landmarks, trees, shrubs & street lamps sorted back-to-front
    const queue = [];

    for (const b of blocks) {
      if (b.z > camZ - b.depth && b.z < camZ + 245) {
        queue.push({ sortZ: b.z + b.depth * 0.9, kind: 'building', ref: b });
      }
    }
    api.stops.forEach((s, idx) => {
      if (s.s > camZ - 14 && s.s < camZ + 265) {
        queue.push({ sortZ: s.s + 11, kind: 'landmark', ref: s, idx });
      }
    });
    for (const tr of trees) {
      if (tr.z > camZ + 0.8 && tr.z < camZ + 220) {
        queue.push({ sortZ: tr.z, kind: 'tree', ref: tr });
      }
    }
    for (const sh of shrubs) {
      if (sh.z > camZ + 0.8 && sh.z < camZ + 140) {
        queue.push({ sortZ: sh.z, kind: 'shrub', ref: sh });
      }
    }
    const lampStart = Math.max(0, Math.floor(camZ / 26) * 26);
    for (let z = lampStart; z < camZ + 220; z += 26) {
      if (z > camZ + 0.8) {
        queue.push({ sortZ: z, kind: 'lamp', z });
      }
    }

    queue.sort((a, b) => b.sortZ - a.sortZ);

    for (const item of queue) {
      if (item.kind === 'building') {
        drawBuilding(item.ref, camX, camY, camZ, horizonY, fovScale, t);
      } else if (item.kind === 'landmark') {
        drawLandmark(item.ref, item.idx, camX, camY, camZ, horizonY, fovScale, api, t);
      } else if (item.kind === 'tree') {
        drawTree(item.ref, camX, camY, camZ, horizonY, fovScale, t, api.reduced);
      } else if (item.kind === 'shrub') {
        drawShrub(item.ref, camX, camY, camZ, horizonY, fovScale);
      } else if (item.kind === 'lamp') {
        drawStreetLampPair(item.z, camX, camY, camZ, horizonY, fovScale);
      }
    }

    drawTraffic(camX, camY, camZ, horizonY, fovScale, api.reduced ? 0 : dt);
    drawHeroCar(t, speedFactor, braking, pointer.nx, enterU);

    if (!api.reduced) {
      drawAtmosphere(dt, speedFactor, t);
    }

    api.speedKmh = Math.round(speedFactor * 94);
    window.rideAudio?.updateDrive(speedFactor, api.inside >= 0);
  }

  window.cityRenderer = {
    draw: drawCity,
    setMood(next) {
      if (!MOODS[next]) return;
      moodKey = next;
      mood = MOODS[next];
      window.rideAudio?.setMood(next);
    },
    getMood: () => moodKey
  };

  if (window.cityTrip) {
    window.cityTrip.draw = drawCity;
    document.body.classList.add('rendered');
  }
})();
