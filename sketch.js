// ============================================================
// ROCK CYCLE EXPLORER — sketch.js
// Interactive Earth Science Simulation for Grades 5-8
// Built with p5.js (global mode)
// ============================================================

// ── Layout constants ──────────────────────────────────────
const CW = 1000, CH = 700;
const LEFT_W = 215;
const RIGHT_W = 228;
const TOP_H = 56;
const VIS_X = LEFT_W + 5;
const VIS_Y = TOP_H + 4;
const VIS_W = CW - LEFT_W - RIGHT_W - 10;
const VIS_H = CH - TOP_H - 8;
const VCX = VIS_X + VIS_W / 2;   // vis center x
const VCY = VIS_Y + VIS_H / 2;   // vis center y

// ── Rock type identifiers ─────────────────────────────────
const R = { MAGMA:'magma', IGNEOUS:'igneous', SEDIMENT:'sediment',
            SEDIMENTARY:'sedimentary', METAMORPHIC:'metamorphic' };

// ── Color palette per rock ────────────────────────────────
const ROCK_COLORS = {
  magma:        [255,  80,  20],
  igneous:      [130, 118, 108],
  sediment:     [210, 178, 128],
  sedimentary:  [172, 144,  98],
  metamorphic:  [130,  98, 162]
};

// ── Educational content ───────────────────────────────────
const ROCK_INFO = {
  magma: {
    name:'Magma', cat:'Molten Rock',
    desc:'Magma is superheated molten rock found beneath Earth\'s surface. When it reaches the surface through a volcano it\'s called lava.',
    examples:[
      {n:'Basaltic Magma',  d:'Thin, fast-flowing lava that creates shield volcanoes like those in Hawaii'},
      {n:'Rhyolitic Magma', d:'Thick, sticky magma that traps gas and can cause explosive eruptions'}
    ],
    fact:'Magma can reach 700–1300°C — hot enough to melt most metals including steel and iron!'
  },
  igneous: {
    name:'Igneous Rock', cat:'Igneous',
    desc:'Igneous rock forms when magma or lava cools and solidifies. The size of crystals depends on how fast cooling occurs.',
    examples:[
      {n:'Granite',   d:'Slow-cooled intrusive rock with visible crystals — used in countertops and monuments'},
      {n:'Basalt',    d:'Fast-cooled extrusive rock, dark and fine-grained — forms the ocean floor'},
      {n:'Obsidian',  d:'Very rapidly cooled volcanic glass, shiny black — used as ancient cutting tools'},
      {n:'Pumice',    d:'Frothy volcanic rock full of gas bubbles — so porous it can float on water!'}
    ],
    fact:'About 90% of Earth\'s crust is made of igneous rock — it\'s the foundation of all other rock types!'
  },
  sediment: {
    name:'Sediment', cat:'Loose Material',
    desc:'Sediment is loose fragments of rock, mineral grains, and organic matter created when rocks are broken down by weathering and moved by erosion.',
    examples:[
      {n:'Sand',   d:'Medium-sized rock fragments — found on beaches and in deserts'},
      {n:'Silt',   d:'Very fine particles carried by rivers and deposited on floodplains'},
      {n:'Clay',   d:'Microscopic particles that form smooth sticky mud when wet'},
      {n:'Gravel', d:'Larger fragments tumbled smooth by rivers and streams'}
    ],
    fact:'It can take over 1 million years for sediment to become sedimentary rock — Earth works on a huge time scale!'
  },
  sedimentary: {
    name:'Sedimentary Rock', cat:'Sedimentary',
    desc:'Sedimentary rock forms when layers of sediment are buried, compacted under pressure, and cemented together over long periods of time.',
    examples:[
      {n:'Sandstone',     d:'Compacted sand — forms dramatic canyon walls like the Grand Canyon'},
      {n:'Limestone',     d:'Forms from shells and coral — packed with marine fossils'},
      {n:'Shale',         d:'Compacted clay and mud — splits into thin flat layers'},
      {n:'Conglomerate',  d:'Mixed gravel and sand cemented together — looks like a rock fruitcake!'}
    ],
    fact:'Sedimentary rocks are the ONLY type that can contain fossils — they preserve ancient life like nature\'s history books!'
  },
  metamorphic: {
    name:'Metamorphic Rock', cat:'Metamorphic',
    desc:'Metamorphic rock forms when any existing rock is subjected to intense heat and pressure deep underground, transforming it without melting.',
    examples:[
      {n:'Marble',     d:'Metamorphosed limestone — used in sculptures and buildings for thousands of years'},
      {n:'Slate',      d:'Metamorphosed shale — traditionally used for roofing tiles and chalkboards'},
      {n:'Quartzite',  d:'Metamorphosed sandstone — extremely hard and resistant to erosion'},
      {n:'Gneiss',     d:'Highly metamorphosed rock with distinctive alternating light and dark bands'}
    ],
    fact:'Metamorphic rocks don\'t melt — they change while staying solid, like clay hardening in a kiln!'
  }
};

const GUIDED_STEPS = [
  { rock:R.MAGMA, next:R.IGNEOUS, animType:'cooling',
    title:'Step 1: Magma Cools into Igneous Rock',
    explain:'Deep underground, molten rock called MAGMA is slowly losing heat. As temperature drops, minerals begin to crystallize and solid igneous rock forms.\n\nYour job: Lower the Temperature slider below 30 to cool the magma!',
    instruction:'Lower Temperature below 30',
    check: s => s.temperature < 30,
    result:'The magma cooled and crystallized into IGNEOUS ROCK! The rate of cooling determines crystal size — very slow cooling (deep underground) makes large crystals like granite. Fast cooling at the surface makes tiny crystals like basalt.',
    ngss:'MS-ESS2-1: Magma cooling demonstrates heat energy transfer from Earth\'s interior, driving the cycling of Earth\'s materials.' },

  { rock:R.IGNEOUS, next:R.SEDIMENT, animType:'weathering',
    title:'Step 2: Igneous Rock Weathers into Sediment',
    explain:'Over thousands to millions of years, wind, rain, ice, and chemical reactions slowly break rocks into tiny fragments through WEATHERING and EROSION.\n\nYour job: Increase the Weathering & Erosion slider above 75!',
    instruction:'Increase Weathering & Erosion above 75',
    check: s => s.weathering > 75,
    result:'The rock crumbled into SEDIMENT! Physical weathering (freeze-thaw cycles, abrasion) and chemical weathering (acid rain, oxidation) break rocks apart. Erosion then carries these particles away by water, wind, or ice.',
    ngss:'MS-ESS2-2: Weathering and erosion change Earth\'s surface — this shows how geoscience processes reshape landscapes over varying time scales.' },

  { rock:R.SEDIMENT, next:R.SEDIMENTARY, animType:'compaction',
    title:'Step 3: Sediment Compacts into Sedimentary Rock',
    explain:'When sediment accumulates in layers — in lakes, oceans, or river deltas — the weight above creates PRESSURE. Given enough TIME, mineral-rich water cements the grains into solid rock.\n\nYour job: Raise Pressure above 70 AND Time Scale above 55!',
    instruction:'Raise Pressure above 70 AND Time Scale above 55',
    check: s => s.pressure > 70 && s.timeScale > 55,
    result:'The sediment was compacted and cemented into SEDIMENTARY ROCK! Notice the distinct layers — each represents a different time period. Fossils can be preserved within these layers, preserving evidence of ancient life.',
    ngss:'MS-ESS2-1: Compaction under pressure is a key step in Earth\'s material cycle, showing how energy and forces transform loose sediment into solid rock.' },

  { rock:R.SEDIMENTARY, next:R.METAMORPHIC, animType:'metamorphism',
    title:'Step 4: Rock Transforms into Metamorphic Rock',
    explain:'Deep inside mountain roots and subduction zones, both intense HEAT and extreme PRESSURE act together to transform rock without melting it. Minerals recrystallize into new forms.\n\nYour job: Set Temperature between 50–78 AND Pressure above 75!',
    instruction:'Set Temperature 50–78 AND Pressure above 75',
    check: s => s.temperature >= 50 && s.temperature <= 78 && s.pressure > 75,
    result:'The rock METAMORPHOSED! Heat and pressure caused mineral atoms to rearrange into new crystal structures, creating the distinctive folded bands. This happens where tectonic plates collide, deep in mountain roots.',
    ngss:'MS-ESS2-1: Metamorphism demonstrates how Earth\'s internal heat energy and tectonic forces drive transformation of materials deep within Earth.' },

  { rock:R.METAMORPHIC, next:R.MAGMA, animType:'melting',
    title:'Step 5: Rock Melts Back into Magma',
    explain:'At extreme temperatures — in subduction zones or near magma chambers — any rock can melt completely and return to MAGMA, completing the full cycle!\n\nYour job: Push Temperature above 88 to melt the rock!',
    instruction:'Raise Temperature above 88',
    check: s => s.temperature > 88,
    result:'The rock MELTED into magma, completing the full rock cycle! Earth\'s materials are continuously recycled through these processes, driven by heat from Earth\'s interior. The same atoms may have cycled through all rock types many times over billions of years!',
    ngss:'MS-ESS2-1: The complete rock cycle shows that Earth\'s materials continuously cycle through all states, driven by internal heat energy and surface processes.' }
];

const CHALLENGES = [
  'Can you turn magma directly into sediment? (Hint: first cool it, then weather it!)',
  'Try making metamorphic rock from sediment without forming sedimentary rock first.',
  'Start with sedimentary rock — can you melt it directly into magma?',
  'Create igneous rock with a VERY slow cooling rate. What real rock does that make?',
  'Complete the full rock cycle starting from metamorphic rock.',
  'What\'s the shortest path from igneous rock to metamorphic rock?',
  'Can you create sedimentary rock starting from magma? How many steps does it take?'
];

// ── Global state ──────────────────────────────────────────
let st; // state object
let sliders = [];
let modeBtn, ngssBtn, infoBtn;
let dragIdx = -1;

// ── p5 noiseSeed for rock textures ────────────────────────
let nSeed = 42;

// =============================================================
// SETUP
// =============================================================
function setup() {
  createCanvas(CW, CH);
  colorMode(RGB, 255, 255, 255, 255);
  textFont('Arial');
  initState();
  initSliders();
  initDiagramNodes();
  frameRate(60);
}

function initState() {
  st = {
    mode: 'guided',
    rock: R.MAGMA,

    // sliders 0–100
    sl: { temperature:50, pressure:20, weathering:10, coolingRate:50, timeScale:30 },

    // animation
    anim: false, animType:null, animProg:0, animFrom:null, animTo:null,

    // guided
    gStep: 0, gPhase:'explain', gTimer:0, gTriggerDelay:0, gComplete:false,

    // overlays
    showInfo: false, showNGSS: false,

    // particles
    particles: [],

    // magma blobs
    blobs: [],

    // sediment particles
    sedPts: [],

    // crystals for igneous
    crystals: [],

    // challenge
    challengeIdx: 0, challengeTimer: 0,

    // diagram nodes
    nodes: {},

    // celebration
    celebrate: false, celebTimer: 0
  };

  // Init magma blobs
  for (let i = 0; i < 9; i++) {
    st.blobs.push({
      ox: random(-90, 90), oy: random(-70, 70),
      r: random(28, 65), speed: random(0.25, 0.7),
      phase: random(TWO_PI), ct: random(1)
    });
  }

  // Init sediment pile
  randomSeed(1234);
  for (let i = 0; i < 72; i++) {
    let angle = random(TWO_PI);
    let dist = random(0, 100);
    st.sedPts.push({
      ox: cos(angle) * dist * 1.3 * random(0.6, 1.0),
      oy: 60 + sin(angle) * dist * 0.45 * random(0.6, 1.0),
      r: random(3, 9), ct: random(1),
      drift: random(-0.5, 0.5)
    });
  }
  randomSeed();

  // Init crystals for igneous
  randomSeed(555);
  for (let i = 0; i < 22; i++) {
    st.crystals.push({
      ox: random(-115, 115), oy: random(-100, 100),
      sz: random(7, 22), angle: random(TWO_PI), ct: random(1)
    });
  }
  randomSeed();
}

function initSliders() {
  const defs = [
    { key:'temperature', label:'Temperature / Heat', icon:'🌡️', col:[220,60,30] },
    { key:'pressure',    label:'Pressure',            icon:'⬇️', col:[80,80,190] },
    { key:'weathering',  label:'Weathering & Erosion',icon:'🌧️', col:[55,130,200] },
    { key:'coolingRate', label:'Cooling Rate',         icon:'❄️', col:[90,190,225] },
    { key:'timeScale',   label:'Time Scale',           icon:'⏳', col:[155,120,55] }
  ];

  const startY = 120, spacing = 96;
  sliders = defs.map((d, i) => ({
    ...d,
    x: 14, y: startY + i * spacing,
    w: LEFT_W - 28, h: 20
  }));
}

function initDiagramNodes() {
  const cx = CW - RIGHT_W / 2, cy = CH - 130, r = 62;
  st.nodes = {
    [R.MAGMA]:       { x: cx,              y: cy - r,          lbl:'Magma' },
    [R.IGNEOUS]:     { x: cx + r * 0.95,   y: cy - r * 0.31,   lbl:'Igneous' },
    [R.SEDIMENT]:    { x: cx + r * 0.59,   y: cy + r * 0.81,   lbl:'Sediment' },
    [R.SEDIMENTARY]: { x: cx - r * 0.59,   y: cy + r * 0.81,   lbl:'Sedimentary' },
    [R.METAMORPHIC]: { x: cx - r * 0.95,   y: cy - r * 0.31,   lbl:'Metamorphic' }
  };
}

// =============================================================
// DRAW LOOP
// =============================================================
function draw() {
  background(22, 25, 36);

  // ── Animation progress ────────────────────────────────
  if (st.anim) {
    st.animProg += 0.007;
    if (st.animProg >= 1) { st.animProg = 1; finishAnim(); }
  }

  // ── Guided timing ─────────────────────────────────────
  if (st.mode === 'guided' && !st.gComplete) {
    if (st.gPhase === 'explain') {
      st.gTimer++;
      if (st.gTimer > 150) { st.gTimer = 0; st.gPhase = 'interact'; }
    }
    if (st.gPhase === 'interact' && !st.anim) {
      let step = GUIDED_STEPS[st.gStep];
      if (step && step.check(st.sl)) {
        st.gTriggerDelay++;
        if (st.gTriggerDelay > 45) {
          st.gTriggerDelay = 0;
          st.gPhase = 'animating';
          startAnim(step.next, step.animType);
        }
      } else {
        st.gTriggerDelay = 0;
      }
    }
  }

  // ── Free mode: check transformations every frame ──────
  if (st.mode === 'free' && !st.anim) checkTransform();

  // ── Update particles & blobs ──────────────────────────
  updateParticles();

  // ── Challenge timer ───────────────────────────────────
  if (st.mode === 'free') {
    st.challengeTimer++;
    if (st.challengeTimer > 720) {
      st.challengeTimer = 0;
      st.challengeIdx = (st.challengeIdx + 1) % CHALLENGES.length;
    }
  }

  // ── Draw layers ───────────────────────────────────────
  drawEnv();
  drawLeftPanel();
  drawMainVis();
  drawRightPanel();
  drawTopBar();

  // ── Overlays ──────────────────────────────────────────
  if (st.showInfo)  drawInfoCard();
  if (st.showNGSS)  drawNGSSPanel();
  if (st.celebrate) drawCelebration();
}

// =============================================================
// ENVIRONMENT / BACKGROUND EFFECTS
// =============================================================
function drawEnv() {
  let t = st.sl.temperature, w = st.sl.weathering;

  // Temp tint behind vis
  if (t > 55) {
    let a = map(t, 55, 100, 0, 38);
    noStroke(); fill(255, 90, 0, a);
    rect(VIS_X, VIS_Y, VIS_W, VIS_H, 8);
  }
  // Heat shimmer
  if (t > 72 && !st.anim) {
    stroke(255, 120, 30, 18); strokeWeight(1);
    for (let i = 0; i < 6; i++) {
      let x = VIS_X + 20 + random(VIS_W - 40);
      let y = VIS_Y + 20 + random(VIS_H - 40);
      line(x + sin(frameCount*0.04+i)*4, y, x, y - random(15,40));
    }
  }
  // Rain
  if (w > 35 && !st.anim) {
    let cnt = floor(map(w, 35, 100, 4, 28));
    stroke(90, 155, 215, 120); strokeWeight(1);
    for (let i = 0; i < cnt; i++) {
      let rx = VIS_X + random(VIS_W), ry = VIS_Y + random(VIS_H);
      line(rx, ry, rx - 2, ry + 11);
    }
  }
}

// =============================================================
// TOP BAR
// =============================================================
function drawTopBar() {
  fill(30, 33, 50); noStroke();
  rect(0, 0, CW, TOP_H);
  stroke(52, 58, 82); strokeWeight(1);
  line(0, TOP_H, CW, TOP_H);

  // Title
  fill(240, 228, 208); textSize(19); textStyle(BOLD); textAlign(LEFT, CENTER);
  text('Rock Cycle Explorer', 16, 27); textStyle(NORMAL);
  fill(140, 132, 118); textSize(11); text('Interactive Earth Science  |  NGSS MS-ESS2-1, MS-ESS2-2', 16, 42);

  // Mode toggle
  let bx = CW / 2 - 100, by = 8, bw = 200, bh = 39;
  modeBtn = {x:bx, y:by, w:bw, h:bh};
  fill(st.mode === 'guided' ? color(55,120,195) : color(55,170,90));
  noStroke(); rect(bx, by, bw, bh, 8);
  fill(255); textSize(13); textStyle(BOLD); textAlign(CENTER, CENTER);
  text(st.mode === 'guided' ? '📚  GUIDED MODE' : '🔬  FREE EXPLORE', bx+bw/2, by+bh/2);
  textStyle(NORMAL);

  // NGSS button
  let nx = CW - 158, ny = 10, nw = 148, nh = 35;
  ngssBtn = {x:nx, y:ny, w:nw, h:nh};
  fill(st.showNGSS ? color(160,80,160) : color(65,65,140));
  noStroke(); rect(nx, ny, nw, nh, 6);
  fill(255); textSize(11); textAlign(CENTER, CENTER);
  text('NGSS Standards', nx+nw/2, ny+nh/2);
}

// =============================================================
// LEFT PANEL — SLIDERS
// =============================================================
function drawLeftPanel() {
  fill(28, 32, 48); noStroke();
  rect(0, TOP_H, LEFT_W, CH - TOP_H);
  stroke(48, 54, 75); strokeWeight(1);
  line(LEFT_W, TOP_H, LEFT_W, CH);

  fill(190, 182, 165); textSize(12); textStyle(BOLD); textAlign(LEFT, TOP);
  text('CONDITIONS', 14, TOP_H + 12); textStyle(NORMAL);
  fill(110, 105, 90); textSize(10);
  text('Adjust to transform rock', 14, TOP_H + 27);

  sliders.forEach((sl, i) => drawSlider(sl, i));
}

function drawSlider(sl, i) {
  let locked = isLocked(sl.key);
  let a = locked ? 0.4 : 1.0;

  // Label
  let lc = locked ? color(90,86,74) : color(195,188,170);
  fill(lc); textSize(11); textStyle(BOLD); textAlign(LEFT, TOP);
  text(sl.icon + ' ' + sl.label, sl.x, sl.y - 26); textStyle(NORMAL);

  // Value badge
  fill(locked ? color(90,86,74) : color(160,155,140));
  textSize(11); textAlign(RIGHT, TOP);
  text(Math.round(sl.key === 'temperature' ? map(st.sl[sl.key],0,100,0,1300) : st.sl[sl.key])
    + (sl.key === 'temperature' ? '°' : ''), sl.x + sl.w, sl.y - 26);

  // Track
  fill(locked ? color(32,34,48) : color(46,50,68)); noStroke();
  rect(sl.x, sl.y, sl.w, sl.h, sl.h/2);

  if (!locked) {
    // Gradient fill
    let fw = map(st.sl[sl.key], 0, 100, 0, sl.w);
    let [r1,g1,b1] = sl.col;
    for (let x = 0; x < fw; x++) {
      let t2 = x / sl.w;
      stroke(lerp(r1,min(r1+50,255),t2), lerp(g1,min(g1+50,255),t2), lerp(b1,min(b1+50,255),t2));
      strokeWeight(1);
      line(sl.x+x, sl.y+1, sl.x+x, sl.y+sl.h-1);
    }
    // Thumb
    let tx = sl.x + map(st.sl[sl.key], 0, 100, 0, sl.w);
    if (dragIdx === i) { fill(sl.col[0],sl.col[1],sl.col[2],55); noStroke(); circle(tx,sl.y+sl.h/2,34); }
    fill(255); stroke(sl.col[0],sl.col[1],sl.col[2]); strokeWeight(2);
    circle(tx, sl.y + sl.h/2, 21);
  } else {
    fill(90,86,74); noStroke(); textSize(14); textAlign(CENTER,CENTER);
    text('🔒', sl.x + sl.w/2, sl.y + sl.h/2);
  }

  noStroke(); fill(locked ? color(45,48,64) : color(72,78,100));
  noFill(); stroke(locked ? color(44,47,62) : color(78,85,108));
  strokeWeight(1); rect(sl.x, sl.y, sl.w, sl.h, sl.h/2);
}

function isLocked(key) {
  if (st.mode !== 'guided') return false;
  if (st.gPhase !== 'interact') return true;
  const unlocks = [
    ['temperature','coolingRate'],  // step 0
    ['weathering'],                  // step 1
    ['pressure','timeScale'],        // step 2
    ['temperature','pressure'],      // step 3
    ['temperature']                  // step 4
  ];
  return !(unlocks[st.gStep] || []).includes(key);
}

// =============================================================
// MAIN VISUALIZATION
// =============================================================
function drawMainVis() {
  // Background
  fill(19, 22, 34); noStroke();
  rect(VIS_X, VIS_Y, VIS_W, VIS_H, 8);
  stroke(48, 54, 80); strokeWeight(1); noFill();
  rect(VIS_X, VIS_Y, VIS_W, VIS_H, 8);

  // Rock or animation
  if (st.anim) drawTransAnim();
  else          drawRock(st.rock, VCX, VCY, 250, 210);

  // Rock label
  drawRockLabel();

  // Guided overlay
  if (st.mode === 'guided' && !st.gComplete) drawGuidedOverlay();
  else if (st.mode === 'free') drawFreeHints();

  // Info button
  let ibx = VIS_X + VIS_W - 42, iby = VIS_Y + 10;
  infoBtn = {x:ibx, y:iby, w:32, h:32};
  fill(st.showInfo ? color(190,80,80) : color(55,85,150));
  noStroke(); rect(ibx, iby, 32, 32, 6);
  fill(255); textSize(17); textAlign(CENTER,CENTER);
  text('ⓘ', ibx+16, iby+16);
}

function drawRockLabel() {
  let info = ROCK_INFO[st.rock];
  let c = ROCK_COLORS[st.rock];
  fill(18, 21, 32, 215); noStroke();
  rect(VIS_X + 10, VIS_Y + 10, 190, 48, 7);
  fill(c[0],c[1],c[2]); textSize(15); textStyle(BOLD); textAlign(LEFT,TOP);
  text(info.name, VIS_X + 20, VIS_Y + 17); textStyle(NORMAL);
  fill(150,145,132); textSize(11);
  text(info.cat, VIS_X + 20, VIS_Y + 37);
}

function drawGuidedOverlay() {
  let step = GUIDED_STEPS[st.gStep];
  if (!step) return;

  if (st.gPhase === 'explain' || st.gPhase === 'interact') {
    // Progress bar at top
    let prog = st.gStep / GUIDED_STEPS.length;
    fill(35,40,60); noStroke();
    rect(VIS_X + 5, VIS_Y + 5, VIS_W - 10, 6, 3);
    fill(80,160,220);
    rect(VIS_X + 5, VIS_Y + 5, (VIS_W - 10) * prog, 6, 3);

    // Bottom instruction panel
    let oy = VIS_Y + VIS_H - 108;
    fill(16, 20, 40, 235); noStroke();
    rect(VIS_X + 5, oy, VIS_W - 10, 100, 7);
    stroke(60,80,120,180); strokeWeight(1); noFill();
    rect(VIS_X + 5, oy, VIS_W - 10, 100, 7);

    fill(100,165,225); textSize(10); textStyle(BOLD); textAlign(LEFT,TOP);
    text('STEP ' + (st.gStep+1) + ' of ' + GUIDED_STEPS.length + '  ·  ' + step.title, VIS_X+15, oy+9);
    textStyle(NORMAL);

    // Check indicator
    let ok = step.check(st.sl);
    fill(ok ? color(70,200,80) : color(220,160,60));
    textSize(11); textStyle(BOLD); textAlign(RIGHT,TOP);
    text(ok ? '✓ READY!' : '◌ ' + step.instruction, VIS_X + VIS_W - 15, oy + 9);
    textStyle(NORMAL);

    // Explain text (wrap)
    fill(185,178,162); textSize(11); textAlign(LEFT,TOP);
    wrapText(step.explain.replace(/\n\n.*/,''), VIS_X+15, oy+28, VIS_W-30, 14, 5);

    // Timer bar
    if (st.gPhase === 'explain') {
      fill(55,65,95); noStroke();
      rect(VIS_X+5, oy+97, VIS_W-10, 4, 0,0,7,7);
      fill(80,160,220);
      rect(VIS_X+5, oy+97, (VIS_W-10)*min(st.gTimer/150,1), 4, 0,0,7,7);
    }
  }

  if (st.gPhase === 'result') {
    let oy = VIS_Y + 6;
    fill(14, 28, 20, 245); noStroke();
    rect(VIS_X + 5, oy, VIS_W - 10, 120, 7);
    stroke(55,130,80); strokeWeight(1); noFill();
    rect(VIS_X + 5, oy, VIS_W - 10, 120, 7);

    fill(60,215,105); textSize(14); textStyle(BOLD); textAlign(CENTER,TOP);
    text('✓  TRANSFORMATION COMPLETE!', VCX, oy+10); textStyle(NORMAL);

    fill(175,215,188); textSize(11); textAlign(LEFT,TOP);
    wrapText(step.result, VIS_X+16, oy+32, VIS_W-32, 14, 4);

    // Continue button
    let btnY = oy + 92;
    let isLast = st.gStep >= GUIDED_STEPS.length - 1;
    fill(isLast ? color(55,165,90) : color(55,120,200));
    noStroke(); rect(VCX - 95, btnY, 190, 24, 6);
    fill(255); textSize(12); textStyle(BOLD); textAlign(CENTER,CENTER);
    text(isLast ? '🎉  Start Free Explore!' : 'Next Step  →', VCX, btnY+12);
    textStyle(NORMAL);
  }
}

function drawFreeHints() {
  // Subtle "try transforming" hint at bottom of vis if nothing active
}

// =============================================================
// ROCK DRAWINGS
// =============================================================
function drawRock(type, cx, cy, w, h, alpha) {
  alpha = (alpha === undefined) ? 255 : alpha;
  drawingContext.save();
  drawingContext.globalAlpha = alpha / 255;
  push();
  switch(type) {
    case R.MAGMA:       _drawMagma(cx,cy,w,h);       break;
    case R.IGNEOUS:     _drawIgneous(cx,cy,w,h);     break;
    case R.SEDIMENT:    _drawSediment(cx,cy,w,h);    break;
    case R.SEDIMENTARY: _drawSedimentary(cx,cy,w,h); break;
    case R.METAMORPHIC: _drawMetamorphic(cx,cy,w,h); break;
  }
  pop();
  drawingContext.restore();
}

// ── MAGMA ─────────────────────────────────────────────────
function _drawMagma(cx, cy, w, h) {
  let t = frameCount * 0.018;

  // Outer glow rings
  noStroke();
  for (let rr = 155; rr > 0; rr -= 22) {
    fill(255, 70, 0, map(rr,0,155,85,0));
    ellipse(cx, cy, rr*2, rr*1.65);
  }

  // Blobs
  st.blobs.forEach(b => {
    let bx = cx + b.ox + sin(t*b.speed + b.phase) * 18;
    let by = cy + b.oy + cos(t*b.speed*0.6 + b.phase) * 12;
    let cr = lerp(200,255,b.ct), cg = lerp(25,130,b.ct);

    fill(cr,cg,0,55); ellipse(bx,by,b.r*2.8,b.r*2.2);
    fill(cr,cg,5,220); ellipse(bx,by,b.r*2,b.r*1.6);
    fill(255,210,90,110); ellipse(bx-b.r*0.28,by-b.r*0.28,b.r*0.55,b.r*0.42);
  });

  // Bubbles spawning
  if (frameCount % 18 === 0) addParticle('bubble', cx+random(-85,85), cy+random(15,65), random(3,9));

  // Surface ripples
  noFill();
  for (let i=0; i<3; i++) {
    let rt = ((frameCount*0.012) + i*0.7) % 2.0;
    let rr = rt * 90;
    stroke(255, 100, 0, map(rt,0,2,160,0));
    strokeWeight(1.5);
    ellipse(cx, cy, rr*2, rr*1.3);
  }
}

// ── IGNEOUS ───────────────────────────────────────────────
function _drawIgneous(cx, cy, w, h) {
  let cr = st.sl.coolingRate;
  let isFast = cr > 68, isSlow = cr < 32;

  // Rock body
  noStroke(); fill(isFast ? 45 : isSlow ? 110 : 82, isFast ? 40 : isSlow ? 100 : 75, isFast ? 40 : isSlow ? 92 : 68);
  noiseSeed(nSeed);
  beginShape();
  for (let i=0; i<16; i++) {
    let a = (i/16)*TWO_PI;
    let rx = (w*0.46) * (0.82+0.18*noise(cos(a)*1.5+2, sin(a)*1.5+2));
    let ry = (h*0.44) * (0.82+0.18*noise(cos(a)*1.5+5, sin(a)*1.5+5));
    curveVertex(cx+cos(a)*rx, cy+sin(a)*ry);
  }
  endShape(CLOSE);
  noiseSeed();

  // Crystals
  st.crystals.forEach(c => {
    let sz = isSlow ? c.sz*1.9 : isFast ? c.sz*0.35 : c.sz*0.9;
    let brightness = isSlow ? map(c.ct,0,1,155,215) : isFast ? map(c.ct,0,1,35,62) : map(c.ct,0,1,100,155);
    let cr2 = isFast ? brightness*0.9 : isSlow ? brightness*1.05 : brightness;
    fill(cr2, brightness*0.92, brightness*0.85, 200);
    stroke(isSlow ? 210 : 55, isSlow ? 190 : 50, isSlow ? 175 : 48, 130);
    strokeWeight(0.5);
    push(); translate(cx+c.ox, cy+c.oy); rotate(c.angle);
    beginShape(); vertex(0,-sz); vertex(sz*0.38,0); vertex(0,sz); vertex(-sz*0.38,0); endShape(CLOSE);
    pop();
  });

  // Obsidian glassy sheen
  if (isFast) {
    fill(255,255,255,28); noStroke();
    ellipse(cx-35, cy-44, 65, 28);
  }

  // Crack lines texture
  stroke(40,36,34,70); strokeWeight(0.7); noFill();
  for (let i=0; i<7; i++) {
    let x1=cx+random(-90,90), y1=cy+random(-75,75);
    line(x1,y1, x1+random(-18,18), y1+random(-10,10));
  }
}

// ── SEDIMENT ──────────────────────────────────────────────
function _drawSediment(cx, cy, w, h) {
  // Shadow
  fill(0,0,0,60); noStroke(); ellipse(cx, cy+68, 220, 28);

  st.sedPts.forEach(p => {
    let driftX = sin(frameCount*0.015 + p.drift*10)*p.drift*3;
    let px2 = cx + p.ox + driftX;
    let py2 = cy + p.oy;
    let rc = lerp(190,215,p.ct), gc = lerp(150,182,p.ct), bc = lerp(88,128,p.ct);
    fill(rc,gc,bc); noStroke();
    ellipse(px2, py2, p.r*2.1, p.r*1.55);
    // tiny highlight
    fill(rc+30,gc+25,bc+20,120);
    ellipse(px2-p.r*0.22, py2-p.r*0.22, p.r*0.5, p.r*0.38);
  });
}

// ── SEDIMENTARY ───────────────────────────────────────────
function _drawSedimentary(cx, cy, w, h) {
  let rw = w*0.88, rh = h*0.82;
  let numL = 7, lh = rh / numL;
  let rx = cx - rw/2, ry = cy - rh/2;

  let lCols = [
    [192,165,112],[158,138,98],[202,178,128],
    [142,120,88],[176,154,112],[154,132,94],[168,146,104]
  ];

  // Base rect
  fill(138,116,86); noStroke(); rect(rx,ry,rw,rh,5);

  for (let i=0; i<numL; i++) {
    let ly = ry + i*lh;
    fill(lCols[i%lCols.length]); noStroke();
    rect(rx, ly, rw, lh-1.5, 1);
    // grain texture
    stroke(0,0,0,18); strokeWeight(0.6);
    for (let j=0; j<6; j++) {
      let gx = rx+random(rw);
      line(gx,ly+2, gx+random(8,22), ly+2.5);
    }
  }

  // Fossil (ammonite) in 3rd layer
  let fy = ry + lh*2.5;
  push(); translate(cx+22, fy);
  noFill(); stroke(108,86,64,185); strokeWeight(1.4);
  for (let r2=4; r2<=16; r2+=4) arc(0,0,r2*2,r2*2,0,PI+HALF_PI);
  // ribs
  stroke(108,86,64,100); strokeWeight(0.8);
  for (let r2=6; r2<=15; r2+=3) {
    let a = PI+HALF_PI;
    for (let da=0; da<PI+HALF_PI; da+=0.25) {
      let r3a=r2, r3b=r2+2;
      line(cos(a+da)*r3a,sin(a+da)*r3a, cos(a+da)*r3b,sin(a+da)*r3b);
    }
  }
  pop();

  // Outline
  noFill(); stroke(108,92,70); strokeWeight(1.8); rect(rx,ry,rw,rh,5);
}

// ── METAMORPHIC ───────────────────────────────────────────
function _drawMetamorphic(cx, cy, w, h) {
  let t = frameCount * 0.004;
  let rx = w*0.46, ry = h*0.44;

  // Base
  fill(85,68,108); noStroke();
  ellipse(cx,cy,rx*2,ry*2);

  // Clip to ellipse for bands
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.ellipse(cx, cy, rx, ry, 0, 0, Math.PI*2);
  drawingContext.clip();

  let bandCols = [
    [128,98,158],[160,128,192],[78,118,98],
    [108,82,138],[138,168,118],[98,72,122],[175,142,200]
  ];
  for (let b=0; b<9; b++) {
    let c2 = bandCols[b%bandCols.length];
    stroke(c2[0],c2[1],c2[2],195); strokeWeight(10); noFill();
    beginShape();
    for (let x=cx-w*0.52; x<=cx+w*0.52; x+=5) {
      let rel = (x-cx)/(w*0.52);
      let wy = cy + (b-4.5)*24
             + sin(rel*2.8+t+b*0.9)*16
             + sin(rel*1.1-t*0.65+b*1.6)*11
             + cos(rel*4.2+t*1.4+b*0.5)*5;
      vertex(x, wy);
    }
    endShape();
  }

  drawingContext.restore();

  // Sheen
  fill(255,255,255,18); noStroke(); ellipse(cx-38,cy-50,78,35);

  // Outline
  noFill(); stroke(62,48,80); strokeWeight(1.8); ellipse(cx,cy,rx*2,ry*2);
}

// =============================================================
// TRANSFORMATION ANIMATIONS
// =============================================================
function drawTransAnim() {
  switch(st.animType) {
    case 'cooling':      animCooling(st.animProg);      break;
    case 'weathering':   animWeathering(st.animProg);   break;
    case 'compaction':   animCompaction(st.animProg);   break;
    case 'metamorphism': animMetamorphism(st.animProg); break;
    case 'melting':      animMelting(st.animProg);      break;
  }
}

function animCooling(p) {
  if (p < 0.55) {
    drawRock(R.MAGMA, VCX, VCY, 250, 210);
    // Darkening crust from outside
    let crustA = map(p, 0, 0.55, 0, 200);
    noStroke(); fill(50,44,40,crustA);
    beginShape();
    for (let i=0; i<32; i++) {
      let a=(i/32)*TWO_PI;
      let fr=130*(0.85+0.15*sin(a*3+p*8));
      curveVertex(VCX+cos(a)*fr, VCY+sin(a)*fr*0.85);
    }
    endShape(CLOSE);
    // Crystal buds at edges
    let nc = floor(map(p,0,0.55,0,14));
    for (let i=0; i<nc; i++) {
      let a=(i/14)*TWO_PI;
      let bx=VCX+cos(a)*118, by=VCY+sin(a)*100;
      fill(180,168,158); noStroke();
      push(); translate(bx,by); rotate(a);
      let cs=map(p,0,0.55,2,10);
      beginShape(); vertex(0,-cs); vertex(cs*0.4,0); vertex(0,cs); vertex(-cs*0.4,0); endShape(CLOSE);
      pop();
    }
    // Cool particles
    if (frameCount%4===0) addParticle('cool',VCX+random(-100,100),VCY+random(-80,80),random(3,7));
  } else {
    let t2 = map(p, 0.55, 1.0, 0, 1);
    drawRock(R.MAGMA,   VCX, VCY, 250, 210, floor((1-t2)*255));
    drawRock(R.IGNEOUS, VCX, VCY, 250, 210, floor(t2*255));
  }
}

function animWeathering(p) {
  // Rock fades, pieces fly off, sediment pile grows
  let intactA = floor(map(p, 0, 0.65, 255, 0));
  if (intactA > 0) drawRock(st.animFrom, VCX, VCY, 250, 210, intactA);

  // Flying chunks
  let nc = floor(map(p, 0.05, 0.85, 0, 36));
  randomSeed(77);
  for (let i=0; i<nc; i++) {
    let a = (i/36)*TWO_PI + p*0.5;
    let dist2 = 80 + 150*p*p;
    let px2 = VCX + cos(a)*dist2 + random(-10,10);
    let py2 = VCY + sin(a)*dist2*0.75 + 40*p*p + random(-8,8);
    fill(map(i,0,36,155,205),map(i,0,36,128,168),95,220);
    noStroke(); ellipse(px2,py2,random(4,11),random(3,8));
  }
  randomSeed();

  // Rain intensifies
  stroke(90,155,215,160); strokeWeight(1);
  for (let i=0; i<25; i++) { let rx=VIS_X+random(VIS_W),ry=VIS_Y+random(VIS_H); line(rx,ry,rx-2,ry+12); }

  if (p > 0.58) {
    let sa = floor(map(p, 0.58, 1.0, 0, 255));
    drawRock(R.SEDIMENT, VCX, VCY+18, 250, 210, sa);
  }
}

function animCompaction(p) {
  if (p < 0.62) {
    let sc = 1 - p*0.35;
    push(); translate(VCX,VCY); scale(1, lerp(1,sc,p/0.62)); drawRock(R.SEDIMENT,0,0,250,210); pop();

    // Pressure arrows
    if (p > 0.12) {
      let arrowA = map(p,0.12,0.62,0,55);
      stroke(90,90,200,140); strokeWeight(2.5); noFill();
      for (let i=0; i<5; i++) {
        let ax=VCX-100+i*50, ay1=VCY-130, ay2=ay1+arrowA;
        line(ax,ay1,ax,ay2);
        line(ax-5,ay2-7,ax,ay2); line(ax+5,ay2-7,ax,ay2);
      }
    }
  } else {
    let t2=map(p,0.62,1.0,0,1);
    drawRock(R.SEDIMENT,    VCX,VCY,250,210,floor((1-t2)*255));
    drawRock(R.SEDIMENTARY, VCX,VCY,250,210,floor(t2*255));
  }
}

function animMetamorphism(p) {
  if (p < 0.5) {
    let wobble = sin(frameCount*0.35)*p*9;
    drawRock(st.animFrom, VCX+wobble, VCY, 250, 210);
    // Heat glow
    fill(200,80,255,map(p,0,0.5,0,60)); noStroke(); ellipse(VCX,VCY,290,250);
    // Pressure bands
    stroke(170,90,240,map(p,0,0.5,0,110)); strokeWeight(1.5); noFill();
    for (let i=0; i<5; i++) {
      let ly=VCY-100+i*50+sin(frameCount*0.05+i)*4;
      line(VCX-145,ly,VCX+145,ly);
    }
  } else {
    let t2=map(p,0.5,1.0,0,1);
    drawRock(st.animFrom,   VCX,VCY,250,210,floor((1-t2)*255));
    drawRock(R.METAMORPHIC, VCX,VCY,250,210,floor(t2*255));
  }
}

function animMelting(p) {
  if (p < 0.58) {
    drawRock(st.animFrom, VCX, VCY, 250, 210);
    fill(255,70,0,map(p,0,0.58,0,115)); noStroke(); ellipse(VCX,VCY,295,255);
    // Drip effects
    let nd=floor(map(p,0.18,0.58,0,10));
    for (let i=0; i<nd; i++) {
      let dx=VCX-90+i*20, dy=VCY+90+p*50;
      fill(255,map(i,0,9,55,115),0,200); noStroke();
      ellipse(dx,dy,10,18);
    }
    if (frameCount%5===0) addParticle('ember',VCX+random(-100,100),VCY+random(50,110),random(3,7));
  } else {
    let t2=map(p,0.58,1.0,0,1);
    drawRock(st.animFrom, VCX,VCY,250,210,floor((1-t2)*255));
    drawRock(R.MAGMA,     VCX,VCY,250,210,floor(t2*255));
  }
}

// =============================================================
// RIGHT PANEL
// =============================================================
function drawRightPanel() {
  let rx = CW - RIGHT_W;
  fill(28,32,48); noStroke(); rect(rx, TOP_H, RIGHT_W, CH-TOP_H);
  stroke(48,54,75); strokeWeight(1); line(rx, TOP_H, rx, CH);

  drawWhatsHappening(rx);
  drawCycleDiagram();
  if (st.mode === 'free') drawChallenge(rx);
}

function drawWhatsHappening(rx) {
  let py = TOP_H + 10;
  fill(192,185,168); textSize(11); textStyle(BOLD); textAlign(LEFT,TOP);
  text('WHAT\'S HAPPENING?', rx+10, py); textStyle(NORMAL);

  fill(18,22,34); noStroke();
  rect(rx+8, py+18, RIGHT_W-16, 168, 5);

  fill(165,160,145); textSize(10.5); textAlign(LEFT,TOP);
  let msg = getStatusMsg();
  wrapText(msg, rx+14, py+26, RIGHT_W-24, 14.5, 11);
}

function getStatusMsg() {
  if (st.anim) {
    let msgs = {
      cooling:      'The magma is cooling fast! Minerals are crystallizing from the outside in. The surface is darkening and hardening as a crystalline structure forms...',
      weathering:   'Wind and rain attack the rock surface! Water wedges into cracks and expands. Acids slowly dissolve minerals. Watch the rock crumble into fragments...',
      compaction:   'Layer upon layer presses down with enormous weight! Grains are squeezing together. Mineral-rich water is cementing the particles into solid rock...',
      metamorphism: 'Deep underground, enormous heat and pressure rearrange minerals WITHOUT melting! Atoms migrate to new positions, creating folded banded patterns...',
      melting:      'Extreme temperatures are breaking down the rock\'s crystalline structure. Minerals liquefy. Solid rock is dissolving back into flowing molten magma...'
    };
    return msgs[st.animType] || 'Transforming...';
  }
  let s=st.sl, rock=st.rock;
  if (rock===R.MAGMA) {
    if (s.temperature<30) return 'Crystallization beginning! Lower the temperature further to fully solidify into igneous rock.';
    return `Magma at ~${Math.round(map(s.temperature,0,100,0,1300))}°C. Lower temperature below 30 to cool it into igneous rock!`;
  }
  if (rock===R.IGNEOUS) {
    if (s.temperature>88) return 'Extreme heat! The igneous rock is beginning to melt back to magma!';
    if (s.temperature>=50&&s.temperature<=78&&s.pressure>75) return 'High heat + pressure! Metamorphism threshold nearly reached!';
    if (s.weathering>60) return `Weathering at ${Math.round(s.weathering)}/75 needed. Keep increasing to break the rock into sediment!`;
    return 'Stable igneous rock. Try: weathering it to sediment, applying heat+pressure for metamorphism, or extreme heat to melt it.';
  }
  if (rock===R.SEDIMENT) {
    if (s.temperature>88) return 'Extreme heat is melting the sediment directly into magma! Skipping the rock stages!';
    if (s.pressure>70&&s.timeScale>55) return 'Compaction threshold reached! Cementing into sedimentary rock now!';
    if (s.pressure>45||s.timeScale>35) return `Pressure: ${Math.round(s.pressure)}/70, Time: ${Math.round(s.timeScale)}/55. Keep increasing both to compact sediment!`;
    return 'Loose sediment is settling. Increase Pressure AND Time Scale to compact it, or extreme heat to melt it directly.';
  }
  if (rock===R.SEDIMENTARY) {
    if (s.temperature>88) return 'Extreme heat! The sedimentary rock is melting directly to magma — no metamorphism needed!';
    if (s.temperature>=50&&s.temperature<=78&&s.pressure>75) return 'Metamorphism threshold reached! Mineral recrystallization underway!';
    if (s.temperature>40&&s.pressure>50) return `Heat: ${Math.round(s.temperature)}/50–78, Pressure: ${Math.round(s.pressure)}/75. Getting close to metamorphism!`;
    if (s.weathering>55) return `Weathering at ${Math.round(s.weathering)}/75. Even layered rock can weather back to sediment!`;
    return 'Layered sedimentary rock. Apply moderate heat + high pressure for metamorphism, or extreme heat to melt it.';
  }
  if (rock===R.METAMORPHIC) {
    if (s.temperature>88) return 'Extreme temperatures! The metamorphic rock is melting into magma — completing the cycle!';
    if (s.temperature>70) return `Temperature at ${Math.round(s.temperature)} — approaching melting point (>88). Push further!`;
    if (s.weathering>55) return `Weathering at ${Math.round(s.weathering)}/75. Even hard metamorphic rock can be weathered!`;
    return 'Dense metamorphic rock. Push temperature above 88 to melt it into magma and complete the cycle!';
  }
  return 'Adjust the sliders to trigger a rock transformation!';
}

// =============================================================
// CYCLE DIAGRAM
// =============================================================
function drawCycleDiagram() {
  let rx = CW - RIGHT_W, titY = CH - 272;
  fill(162,155,138); textSize(10); textStyle(BOLD); textAlign(CENTER,TOP);
  text('ROCK CYCLE MAP', CW - RIGHT_W/2, titY); textStyle(NORMAL);

  // Edges
  let edges = [
    [R.MAGMA,R.IGNEOUS,'cooling'],
    [R.IGNEOUS,R.SEDIMENT,'weathering'],
    [R.SEDIMENT,R.SEDIMENTARY,'compaction'],
    [R.SEDIMENTARY,R.METAMORPHIC,'metamorphism'],
    [R.METAMORPHIC,R.MAGMA,'melting'],
    [R.IGNEOUS,R.MAGMA,'melting'],
    [R.SEDIMENTARY,R.MAGMA,'melting'],
    [R.METAMORPHIC,R.SEDIMENT,'weathering'],
    [R.IGNEOUS,R.METAMORPHIC,'metamorphism']
  ];

  edges.forEach(([fr,to,proc]) => {
    let fn=st.nodes[fr], tn=st.nodes[to];
    let active = st.rock===fr && st.anim && st.animType===proc;
    let pending = st.rock===fr && !st.anim;
    stroke(active ? color(230,210,70) : pending ? color(90,100,130) : color(55,60,78));
    strokeWeight(active ? 2.2 : 1);
    let ang=atan2(tn.y-fn.y, tn.x-fn.x);
    let sx=fn.x+cos(ang)*13, sy=fn.y+sin(ang)*13;
    let ex=tn.x-cos(ang)*13, ey=tn.y-sin(ang)*13;
    line(sx,sy,ex,ey);
    push(); translate(ex,ey); rotate(ang);
    fill(active ? color(230,210,70) : pending ? color(90,100,130) : color(55,60,78)); noStroke();
    triangle(0,0,-7,-3,-7,3); pop();
  });

  // Nodes
  Object.entries(st.nodes).forEach(([type,nd]) => {
    let cur = st.rock===type;
    let c=ROCK_COLORS[type];
    if (cur) { fill(c[0],c[1],c[2],45); noStroke(); circle(nd.x,nd.y,38); }
    fill(cur?color(c[0],c[1],c[2]):color(c[0]*0.55,c[1]*0.55,c[2]*0.55));
    stroke(cur?color(255,255,255,180):color(72,78,98)); strokeWeight(cur?2:1);
    circle(nd.x,nd.y,22);
    fill(cur?color(240,230,210):color(130,126,112)); noStroke();
    textSize(8); textAlign(CENTER,TOP);
    text(nd.lbl, nd.x, nd.y+13);
  });
}

function drawChallenge(rx) {
  let py = TOP_H + 200;
  fill(46,46,30); noStroke(); rect(rx+8,py,RIGHT_W-16,82,5);
  stroke(115,105,48); strokeWeight(1); noFill(); rect(rx+8,py,RIGHT_W-16,82,5);

  fill(200,185,75); textSize(11); textStyle(BOLD); textAlign(LEFT,TOP);
  text('🎯  CHALLENGE', rx+14, py+8); textStyle(NORMAL);

  fill(188,178,135); textSize(10); textAlign(LEFT,TOP);
  wrapText(CHALLENGES[st.challengeIdx], rx+14, py+26, RIGHT_W-26, 14, 4);

  fill(115,110,72); textSize(9);
  text('Challenge '+(st.challengeIdx+1)+'/'+CHALLENGES.length, rx+14, py+70);
}

// =============================================================
// INFO CARD OVERLAY
// =============================================================
function drawInfoCard() {
  let info = ROCK_INFO[st.rock];
  let c = ROCK_COLORS[st.rock];
  let cw2=450, ch2=420, cx2=CW/2-cw2/2, cy2=CH/2-ch2/2;

  fill(0,0,0,165); noStroke(); rect(0,0,CW,CH);

  fill(26,30,46); stroke(72,78,105); strokeWeight(2);
  rect(cx2,cy2,cw2,ch2,10);

  // Header
  fill(c[0],c[1],c[2],210); noStroke();
  rect(cx2,cy2,cw2,52,10,10,0,0);
  fill(255); textSize(20); textStyle(BOLD); textAlign(LEFT,TOP);
  text(info.name, cx2+20, cy2+10); textStyle(NORMAL);
  fill(225,215,200); textSize(13); text(info.cat, cx2+20, cy2+34);

  // Close
  fill(175,55,55); noStroke(); rect(cx2+cw2-36,cy2+6,30,30,5);
  fill(255); textSize(15); textAlign(CENTER,CENTER); text('✕',cx2+cw2-21,cy2+21);

  // Description
  fill(188,182,168); textSize(12); textAlign(LEFT,TOP);
  wrapText(info.desc, cx2+20, cy2+64, cw2-40, 16, 3);

  // Examples
  fill(155,150,136); textSize(11); textStyle(BOLD);
  text('REAL-WORLD EXAMPLES:', cx2+20, cy2+118); textStyle(NORMAL);

  info.examples.forEach((ex,i) => {
    fill(200,178,118); textSize(11); textStyle(BOLD);
    text(ex.n, cx2+20, cy2+138+i*44); textStyle(NORMAL);
    fill(162,158,145); textSize(10.5);
    text(ex.d, cx2+20, cy2+154+i*44, cw2-40);
  });

  // Fact box
  let factY = cy2+138+info.examples.length*44+8;
  fill(52,82,122); noStroke(); rect(cx2+14,factY,cw2-28,56,6);
  fill(128,178,220); textSize(11); textStyle(BOLD); textAlign(LEFT,TOP);
  text('💡  DID YOU KNOW?', cx2+24, factY+8); textStyle(NORMAL);
  fill(198,218,240); textSize(11);
  text(info.fact, cx2+24, factY+24, cw2-50);
}

// =============================================================
// NGSS PANEL OVERLAY
// =============================================================
function drawNGSSPanel() {
  let px=90, py=72, pw=CW-180, ph=360;
  fill(0,0,0,170); noStroke(); rect(0,0,CW,CH);
  fill(24,28,44); stroke(72,88,128); strokeWeight(2); rect(px,py,pw,ph,10);

  fill(55,95,175); noStroke(); rect(px,py,pw,48,10,10,0,0);
  fill(255); textSize(17); textStyle(BOLD); textAlign(LEFT,TOP);
  text('NGSS Standards Alignment', px+20, py+14); textStyle(NORMAL);
  fill(205,200,190); textSize(12); text('Next Generation Science Standards — Middle School Earth Science', px+20, py+34);

  fill(175,55,55); noStroke(); rect(px+pw-36,py+6,30,30,5);
  fill(255); textSize(15); textAlign(CENTER,CENTER); text('✕',px+pw-21,py+21);

  let sy = py+62;
  fill(195,188,172); textSize(13); textStyle(BOLD); textAlign(LEFT,TOP);
  text('MS-ESS2-1:', px+20, sy); textStyle(NORMAL);
  fill(165,160,146); textSize(11.5);
  text('Develop a model to describe the cycling of Earth\'s materials and the flow of energy that drives this process.', px+20, sy+18, pw-40);
  fill(132,168,128); textSize(11);
  text('➤ This simulation IS the model — every transformation demonstrates how heat energy and pressure forces cycle materials through Earth\'s layers.', px+30, sy+50, pw-60);

  sy += 92;
  fill(195,188,172); textSize(13); textStyle(BOLD);
  text('MS-ESS2-2:', px+20, sy); textStyle(NORMAL);
  fill(165,160,146); textSize(11.5);
  text('Construct an explanation based on evidence for how geoscience processes have changed Earth\'s surface at varying time and spatial scales.', px+20, sy+18, pw-40);
  fill(132,168,128); textSize(11);
  text('➤ The Time Scale slider and Weathering effects show how surface features change over millions of years. Guided mode builds explanations step by step.', px+30, sy+50, pw-60);

  sy += 92;
  fill(52,52,30); noStroke(); rect(px+14,sy,pw-28,56,6);
  fill(198,184,75); textSize(11); textStyle(BOLD); textAlign(LEFT,TOP);
  text('CURRENT ACTIVITY CONNECTION:', px+24, sy+8); textStyle(NORMAL);
  fill(188,178,136); textSize(11);
  let note = st.mode==='guided' && st.gStep < GUIDED_STEPS.length
    ? GUIDED_STEPS[st.gStep].ngss
    : 'Freely exploring all rock cycle pathways — investigating how Earth\'s materials cycle through multiple energy-driven processes. (MS-ESS2-1)';
  text(note, px+24, sy+24, pw-50);
}

// =============================================================
// CELEBRATION SCREEN
// =============================================================
function drawCelebration() {
  st.celebTimer++;
  fill(0,0,0,180); noStroke(); rect(0,0,CW,CH);

  // Confetti particles
  if (st.celebTimer % 3 === 0) {
    for (let i=0; i<5; i++) {
      addParticle('confetti', random(CW), random(-10,CH/2), random(4,9), [random(255),random(255),random(255)]);
    }
  }
  drawParticles();

  // Card
  let cx2=CW/2, cy2=CH/2;
  fill(22,35,28); stroke(55,180,95); strokeWeight(3);
  rect(cx2-250,cy2-160,500,320,14);

  fill(55,215,105); textSize(32); textStyle(BOLD); textAlign(CENTER,CENTER);
  text('🎉 CYCLE COMPLETE! 🎉', cx2, cy2-108); textStyle(NORMAL);

  fill(195,230,210); textSize(14); textAlign(CENTER,CENTER);
  text('You guided Earth\'s materials through the FULL rock cycle!', cx2, cy2-68);

  let steps2 = ['Magma  →  Igneous  (cooling)',
                'Igneous  →  Sediment  (weathering)',
                'Sediment  →  Sedimentary  (compaction)',
                'Sedimentary  →  Metamorphic  (metamorphism)',
                'Metamorphic  →  Magma  (melting)'];

  fill(165,200,178); textSize(11.5); textAlign(LEFT,TOP);
  steps2.forEach((s2,i) => { text('✓  '+s2, cx2-210, cy2-40+i*26); });

  fill(55,170,90); noStroke(); rect(cx2-115,cy2+108,230,38,8);
  fill(255); textSize(14); textStyle(BOLD); textAlign(CENTER,CENTER);
  text('🔬  Start Free Explore Mode', cx2, cy2+127); textStyle(NORMAL);
}

// =============================================================
// PARTICLES
// =============================================================
function addParticle(type, x, y, r, col) {
  st.particles.push({ type, x, y, r, life:1.0,
    vx:random(-1.5,1.5), vy:random(-2.5,-0.4), col:col||null });
}

function updateParticles() {
  for (let i=st.particles.length-1; i>=0; i--) {
    let p=st.particles[i];
    p.life -= 0.022;
    p.x += p.vx; p.y += p.vy;
    if (p.type==='confetti') p.vy += 0.06;
    if (p.life<=0) st.particles.splice(i,1);
  }
}

function drawParticles() {
  st.particles.forEach(p => {
    noStroke();
    if (p.type==='bubble') {
      fill(255,148,45,p.life*145); circle(p.x,p.y,p.r*2);
      stroke(255,200,95,p.life*100); strokeWeight(1); noFill();
      circle(p.x,p.y,p.r*2+5);
    } else if (p.type==='cool') {
      fill(195,218,238,p.life*175); circle(p.x,p.y,p.r);
    } else if (p.type==='ember') {
      fill(255,map(p.life,0,1,90,195),0,p.life*195); circle(p.x,p.y,p.r);
    } else if (p.type==='confetti' && p.col) {
      fill(p.col[0],p.col[1],p.col[2],p.life*220);
      rect(p.x,p.y,p.r,p.r*0.55, 1);
    }
  });
}

// =============================================================
// TRANSFORMATION LOGIC (FREE MODE)
// =============================================================
function checkTransform() {
  let s=st.sl, rock=st.rock, to=null, type=null;

  if (s.temperature > 88 && rock !== R.MAGMA) {
    to=R.MAGMA; type='melting';
  } else if (rock===R.MAGMA && s.temperature < 30) {
    to=R.IGNEOUS; type='cooling';
  } else if (s.weathering > 75 && rock!==R.MAGMA && rock!==R.SEDIMENT) {
    to=R.SEDIMENT; type='weathering';
  } else if (rock===R.SEDIMENT && s.pressure>70 && s.timeScale>55) {
    to=R.SEDIMENTARY; type='compaction';
  } else if ((rock===R.SEDIMENTARY||rock===R.IGNEOUS||rock===R.METAMORPHIC)
             && s.temperature>=50 && s.temperature<=78 && s.pressure>75) {
    if (rock !== R.METAMORPHIC) { to=R.METAMORPHIC; type='metamorphism'; }
  }

  if (to) startAnim(to, type);
}

function startAnim(toRock, animType) {
  st.anim=true; st.animType=animType;
  st.animProg=0; st.animFrom=st.rock; st.animTo=toRock;
}

function finishAnim() {
  st.anim=false; st.rock=st.animTo; st.animProg=0;
  if (st.mode==='guided') {
    st.gPhase='result';
    if (st.gStep >= GUIDED_STEPS.length-1) {
      st.gComplete=true;
      st.celebrate=true;
    }
  }
}

// =============================================================
// GUIDED MODE STATE
// =============================================================
function setGuidedStep(step) {
  st.gStep=step; st.gPhase='explain'; st.gTimer=0; st.gTriggerDelay=0;
  if (step < GUIDED_STEPS.length) {
    st.rock = GUIDED_STEPS[step].rock;
    st.sl = {temperature:50,pressure:20,weathering:10,coolingRate:50,timeScale:30};
    sliders.forEach(sl => sl.value = st.sl[sl.key]);
  }
}

function advanceGuided() {
  let next = st.gStep+1;
  if (next >= GUIDED_STEPS.length) {
    st.mode='free'; st.gComplete=true; st.celebrate=true;
  } else {
    setGuidedStep(next);
  }
  st.anim=false;
}

function toggleMode() {
  if (st.mode==='guided') {
    st.mode='free'; st.gPhase='none'; st.celebrate=false;
    sliders.forEach(sl => sl.locked=false);
  } else {
    st.mode='guided'; st.gComplete=false; st.celebrate=false;
    setGuidedStep(0);
  }
  st.anim=false;
}

// =============================================================
// INPUT
// =============================================================
function mousePressed() {
  // Celebration screen → free explore
  if (st.celebrate) {
    let cx2=CW/2;
    if (mouseX>cx2-115&&mouseX<cx2+115&&mouseY>CH/2+108&&mouseY<CH/2+146) {
      st.celebrate=false; st.mode='free'; st.gComplete=false;
      sliders.forEach(sl=>sl.locked=false);
    }
    return;
  }

  // Close overlays
  if (st.showInfo) {
    let cw2=450, cx2=CW/2-225, cy2=CH/2-210;
    if (mouseX>cx2+cw2-36&&mouseY>cy2+6&&mouseY<cy2+36) { st.showInfo=false; return; }
    if (mouseX<cx2||mouseX>cx2+cw2||mouseY<cy2||mouseY>cy2+420) { st.showInfo=false; return; }
    return;
  }
  if (st.showNGSS) {
    let px=90,py=72,pw=CW-180;
    if (mouseX>px+pw-36&&mouseY>py+6&&mouseY<py+36) { st.showNGSS=false; return; }
    st.showNGSS=false; return;
  }

  // Top bar buttons
  if (inBtn(modeBtn)) { toggleMode(); return; }
  if (inBtn(ngssBtn)) { st.showNGSS=!st.showNGSS; return; }
  if (inBtn(infoBtn)) { st.showInfo=!st.showInfo; return; }

  // Guided continue button
  if (st.mode==='guided' && st.gPhase==='result') {
    let oy=VIS_Y+6, btnY=oy+92;
    if (mouseX>VCX-95&&mouseX<VCX+95&&mouseY>btnY&&mouseY<btnY+24) {
      advanceGuided(); return;
    }
  }

  // Sliders
  sliders.forEach((sl,i) => {
    if (isLocked(sl.key)) return;
    if (mouseX>=sl.x&&mouseX<=sl.x+sl.w&&mouseY>=sl.y-6&&mouseY<=sl.y+sl.h+6) {
      dragIdx=i; updateSlider(i,mouseX);
    }
  });
}

function mouseDragged() {
  if (dragIdx>=0) updateSlider(dragIdx,mouseX);
}

function mouseReleased() { dragIdx=-1; }

function updateSlider(i, mx) {
  let sl=sliders[i];
  let val=constrain(map(mx,sl.x,sl.x+sl.w,0,100),0,100);
  sl.value=val; st.sl[sl.key]=val;
}

function inBtn(btn) {
  return btn && mouseX>=btn.x&&mouseX<=btn.x+btn.w&&mouseY>=btn.y&&mouseY<=btn.y+btn.h;
}

// =============================================================
// UTILITY: word-wrap text
// =============================================================
function wrapText(str, x, y, maxW, lineH, maxLines) {
  let words=str.split(' '), line='', lineY=y, count=0;
  for (let w of words) {
    let test=line+w+' ';
    if (textWidth(test)>maxW&&line.length>0) {
      text(line.trim(),x,lineY); line=w+' '; lineY+=lineH; count++;
      if (count>=maxLines) { text('...', x, lineY); return; }
    } else { line=test; }
  }
  text(line.trim(),x,lineY);
}
