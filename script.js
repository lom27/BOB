// ================= DOM =================
const viewport = document.getElementById("viewport");
const mainGameUI = document.getElementById("mainGameUI");
const startScreen = document.getElementById("startScreen");
const btnEasy = document.getElementById("btnEasy");
const btnMedium = document.getElementById("btnMedium");
const btnHard = document.getElementById("btnHard");

const dateInput = document.getElementById("date");
const powerInput = document.getElementById("power");
const angleInput = document.getElementById("angle");
const valDate = document.getElementById("valDate");
const valPower = document.getElementById("valPower");
const valAngle = document.getElementById("valAngle");
const hudTime = document.getElementById("hudTime");
const hudSpeed = document.getElementById("hudSpeed");
const hudDv = document.getElementById("hudDv");
const hudStatus = document.getElementById("hudStatus");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const correctionPanel = document.getElementById("correctionPanel");
const corrSpeedInput = document.getElementById("corrSpeed");
const applyCorrBtn = document.getElementById("applyCorrBtn");
const valCorrSpeed = document.getElementById("valCorrSpeed");
const simSpeedInput = document.getElementById("simSpeed");
const valSimSpeed = document.getElementById("valSimSpeed");
const hudSimSpeed = document.getElementById("hudSimSpeed");

const gameOverScreen = document.getElementById("gameOverScreen");
const gameResultTitle = document.getElementById("gameResultTitle");
const gameResultText = document.getElementById("gameResultText");
const restartBtn = document.getElementById("restartBtn");
const exitBtn = document.getElementById("exitBtn");
const backToMenuBtn = document.getElementById("backToMenuBtn");

// ================= Сцена =================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 2000);
camera.position.set(0, 30, 34);

// Улучшенный рендерер
const renderer = new THREE.WebGLRenderer({ 
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Четкость на Retina
renderer.toneMapping = THREE.ACESFilmicToneMapping; // Реалистичное свечение
renderer.toneMappingExposure = 1.2;
viewport.appendChild(renderer.domElement);

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 8;
controls.maxDistance = 120;
controls.target.set(0, 0, 0);

// Улучшенный свет
scene.add(new THREE.AmbientLight(0x556677, 1.2)); // Фоновый свет ярче
const sunLight = new THREE.PointLight(0xfff2cc, 5.0, 0, 0); // Солнце светит мощнее
scene.add(sunLight);

// ================= Текстуры (Высокое разрешение) =================
function createPlanetTexture(baseColor, noiseColor, type) {
  const canvas = document.createElement("canvas");
  // Увеличили разрешение до 1024x512
  canvas.width = 1024; canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = baseColor; ctx.fillRect(0, 0, 1024, 512);
  ctx.fillStyle = noiseColor;
  
  // Детализация шума
  if (type === "earth" || type === "mars") {
    for (let i = 0; i < 300; i++) {
      ctx.beginPath(); 
      ctx.arc(Math.random() * 1024, Math.random() * 512, Math.random() * 30 + 5, 0, Math.PI * 2); 
      ctx.fill();
    }
  } else {
    for (let i = 0; i < 40; i++) {
      ctx.fillRect(0, Math.random() * 512, 1024, Math.random() * 20 + 2);
    }
  }
  
  // Добавляем тени для объема
  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, "rgba(255,255,255,0.3)");
  grad.addColorStop(0.5, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.7)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1024, 512);
  
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); // Максимальная четкость
  return tex;
}

// ================= Модель =================
const S = 0.1; 
const PLANETS = {
  mercury: { orbit: 60,  period: 88,   color: 0xaaaaaa, radius: 0.4, name: "Меркурий", tex: createPlanetTexture("#aaaaaa", "#555555", "rock") },
  venus:   { orbit: 90,  period: 225,  color: 0xffcc88, radius: 0.6, name: "Венера",   tex: createPlanetTexture("#ffcc88", "#cc8844", "gas") },
  earth:   { orbit: 130, period: 365,  color: 0x44aaff, radius: 0.7, name: "Земля",    tex: createPlanetTexture("#44aaff", "#2266aa", "earth") },
  mars:    { orbit: 180, period: 687,  color: 0xff6633, radius: 0.6, name: "Марс",     tex: createPlanetTexture("#ff6633", "#993311", "mars") }
};

const ZONE_RADIUS_WORLD = 1.8;
const FUEL_LIMIT = 8.0;

// Солнце
const sunGeo = new THREE.SphereGeometry(2.2, 64, 64);
const sunMat = new THREE.MeshBasicMaterial({ color: 0xffee44, map: createPlanetTexture("#ffcc33", "#ff8800", "sun") });
const sunMesh = new THREE.Mesh(sunGeo, sunMat);
scene.add(sunMesh);

const coronaGeo = new THREE.SphereGeometry(2.8, 32, 32);
const coronaMat = new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.15, side: THREE.BackSide });
const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
scene.add(coronaMesh);

// Кольца орбит
for (const key of Object.keys(PLANETS)) {
  const pl = PLANETS[key];
  const ringGeo = new THREE.RingGeometry(pl.orbit * S - 0.03, pl.orbit * S + 0.03, 128);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x3a4a6e, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  scene.add(ring);
}

// Планеты
const planetMeshes = {};
for (const key of Object.keys(PLANETS)) {
  const pl = PLANETS[key];
  const geo = new THREE.SphereGeometry(pl.radius, 32, 32);
  const mat = new THREE.MeshStandardMaterial({ map: pl.tex, roughness: 0.7, metalness: 0.1 });
  const mesh = new THREE.Mesh(geo, mat);
  const glowGeo = new THREE.SphereGeometry(pl.radius * 1.15, 32, 32);
  const glowMat = new THREE.MeshBasicMaterial({ color: pl.color, transparent: true, opacity: 0.2, side: THREE.BackSide });
  const glow = new THREE.Mesh(glowGeo, glowMat);
  mesh.add(glow);
  scene.add(mesh);
  planetMeshes[key] = mesh;
}

// Зона Марса
const zoneMesh = new THREE.Mesh(
  new THREE.SphereGeometry(ZONE_RADIUS_WORLD, 24, 24),
  new THREE.MeshBasicMaterial({ color: 0xff6b3d, wireframe: true, transparent: true, opacity: 0.3 })
);
scene.add(zoneMesh);

// ================= АСТЕРОИДЫ =================
let asteroids = [];
const asteroidMaterial = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.9, metalness: 0.2 });

function createAsteroids(count) {
  asteroids.forEach(a => scene.remove(a.mesh));
  asteroids = [];

  for (let i = 0; i < count; i++) {
    const size = 0.1 + Math.random() * 0.3;
    const geo = new THREE.IcosahedronGeometry(size, 0);
    const mesh = new THREE.Mesh(geo, asteroidMaterial);
    
    const orbitRadius = 15 + Math.random() * 6;
    const angle = Math.random() * Math.PI * 2;
    const speed = (0.005 + Math.random() * 0.01) * (Math.random() > 0.5 ? 1 : -1);
    
    mesh.position.set(Math.cos(angle) * orbitRadius, 0, Math.sin(angle) * orbitRadius);
    
    asteroids.push({
      mesh: mesh,
      orbitRadius: orbitRadius,
      angle: angle,
      speed: speed,
      size: size
    });
    
    scene.add(mesh);
  }
}

// ================= Корабль =================
const shipGroup = new THREE.Group();
scene.add(shipGroup);

(function buildShip() {
  const metalMaterial = new THREE.MeshStandardMaterial({ color: 0x999999, roughness: 0.2, metalness: 1.0 });
  const darkMetalMaterial = new THREE.MeshStandardMaterial({ color: 0x444444, roughness: 0.3, metalness: 0.9 });
  const glassMaterial = new THREE.MeshStandardMaterial({ color: 0xffdd44, emissive: 0xffaa00, emissiveIntensity: 1.0, roughness: 0.1, metalness: 0.5 });
  const antennaMaterial = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.2, metalness: 1.0 });

  const bottomDome = new THREE.Mesh(new THREE.SphereGeometry(0.8, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), darkMetalMaterial);
  bottomDome.position.y = -0.1;
  shipGroup.add(bottomDome);

  const mainDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.15, 32), metalMaterial);
  mainDisk.position.y = 0;
  shipGroup.add(mainDisk);

  const windowGeo = new THREE.BoxGeometry(0.25, 0.1, 0.1);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const windowMesh = new THREE.Mesh(windowGeo, glassMaterial);
    windowMesh.position.set(Math.cos(angle) * 1.1, 0.05, Math.sin(angle) * 1.1);
    windowMesh.rotation.y = -angle;
    shipGroup.add(windowMesh);
  }

  const cabinGeo = new THREE.CylinderGeometry(0.5, 0.7, 0.4, 32);
  const cabin = new THREE.Mesh(cabinGeo, darkMetalMaterial);
  cabin.position.y = 0.25;
  shipGroup.add(cabin);

  const topDome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), metalMaterial);
  topDome.position.y = 0.45;
  shipGroup.add(topDome);

  const legGeo = new THREE.CylinderGeometry(0.05, 0.02, 0.8, 8);
  for (let i = 0; i < 3; i++) {
    const angle = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const leg = new THREE.Mesh(legGeo, antennaMaterial);
    leg.position.set(Math.cos(angle) * 0.6, -0.5, Math.sin(angle) * 0.6);
    leg.rotation.z = Math.cos(angle) * 0.5;
    leg.rotation.x = -Math.sin(angle) * 0.5;
    shipGroup.add(leg);
  }

  const spireGeo = new THREE.CylinderGeometry(0.02, 0.05, 0.4, 8);
  const spire = new THREE.Mesh(spireGeo, antennaMaterial);
  spire.position.y = 0.9;
  shipGroup.add(spire);

  const dishGeo = new THREE.SphereGeometry(0.25, 16, 16, 0, Math.PI * 2, 0, Math.PI / 3);
  const dishMat = new THREE.MeshStandardMaterial({ color: 0x666666, roughness: 0.4, metalness: 0.9, side: THREE.DoubleSide });

  const dishL = new THREE.Mesh(dishGeo, dishMat);
  dishL.position.set(-0.9, 0.3, 0);
  dishL.rotation.z = Math.PI / 3;
  shipGroup.add(dishL);

  const dishR = new THREE.Mesh(dishGeo, dishMat);
  dishR.position.set(0.9, 0.3, 0);
  dishR.rotation.z = -Math.PI / 3;
  shipGroup.add(dishR);

  const beacon1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0x00ffff }));
  beacon1.position.set(0, 1.1, 0);
  shipGroup.add(beacon1);

  const beacon2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff0055 }));
  beacon2.position.set(0, -0.8, 0);
  shipGroup.add(beacon2);

  shipGroup.scale.setScalar(0.25);
  shipGroup.visible = false;
})();

// Пламя двигателя
const flameGroup = new THREE.Group();
shipGroup.add(flameGroup);
(function buildFlame() {
  const geo = new THREE.ConeGeometry(0.5, 1.5, 16, 1, true);
  geo.translate(0, -0.75, 0);
  const mat = new THREE.MeshBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.9 });
  const cone = new THREE.Mesh(geo, mat);
  cone.position.set(0, -0.6, 0);
  flameGroup.add(cone);
})();

// След
const trailMax = 600;
const trailPositions = new Float32Array(trailMax * 3);
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute("position", new THREE.BufferAttribute(trailPositions, 3));
trailGeo.setDrawRange(0, 0);
const trailLine = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.9 }));
scene.add(trailLine);

let trailCount = 0;
function pushTrail(x, y, z) {
  if (trailCount < trailMax) {
    trailPositions[trailCount * 3] = x; trailPositions[trailCount * 3 + 1] = y; trailPositions[trailCount * 3 + 2] = z; trailCount++;
  } else {
    for (let i = 1; i < trailMax; i++) {
      trailPositions[(i - 1) * 3] = trailPositions[i * 3]; trailPositions[(i - 1) * 3 + 1] = trailPositions[i * 3 + 1]; trailPositions[(i - 1) * 3 + 2] = trailPositions[i * 3 + 2];
    }
    trailPositions[(trailMax - 1) * 3] = x; trailPositions[(trailMax - 1) * 3 + 1] = y; trailPositions[(trailMax - 1) * 3 + 2] = z;
  }
  trailGeo.attributes.position.needsUpdate = true;
  trailGeo.setDrawRange(0, trailCount);
}
function clearTrail() { trailCount = 0; trailGeo.setDrawRange(0, 0); }

// ================= Логика =================
let startAngles = { mercury: 0, venus: 0, earth: 0, mars: 0 };
const SIM_BASE_STEPS_PER_FRAME = 2;
let simSpeed = 1;
let simAccumulator = 0;
let asteroidCount = 10;

let state = {
  running: false, paused: false, finished: false,
  day: 0, previewDay: 0, speed: 0, dv: 0, result: null,
  orbitRadius: 0, orbitRadiusWorld: 0, orbitAngle: 0, orbitOmega: 0, linearSpeed: 0, shipActive: false,
  targetRadiusWorld: 0
};

function randomAngle() { return Math.random() * Math.PI * 2; }

function planetPos(pl, day, startAngle) {
  const a = -((day / pl.period) * Math.PI * 2) + startAngle;
  const r = pl.orbit * S;
  return { x: Math.cos(a) * r, z: Math.sin(a) * r, angle: a };
}

function updatePlanetMeshes(day) {
  for (const key of Object.keys(PLANETS)) {
    const pl = PLANETS[key];
    const p = planetPos(pl, day, startAngles[key]);
    planetMeshes[key].position.set(p.x, 0, p.z);
    planetMeshes[key].rotation.y += 0.01; 
  }
  const m = planetMeshes.mars.position;
  zoneMesh.position.copy(m);
}

function updateHud() {
  hudTime.textContent = Math.round(state.day) + " дн.";
  hudSpeed.textContent = state.speed.toFixed(2) + " км/с";
  
  const fuelLeft = Math.max(0, FUEL_LIMIT - state.dv);
  hudDv.textContent = fuelLeft.toFixed(1) + " ед.";
  hudDv.style.color = fuelLeft < 2 ? "#ff6b6b" : "#e8eefc";

  if (hudSimSpeed) hudSimSpeed.textContent = simSpeed.toFixed(1) + "×";

  if (state.finished) {
    hudStatus.textContent = state.result === "win" ? "Успех!" : "Неудача";
    if (gameOverScreen.style.display === "none" || gameOverScreen.style.display === "") {
      gameOverScreen.style.display = "flex";
      
      if (state.result === "win") {
        gameResultTitle.textContent = "Победа!";
        gameResultTitle.className = "win-title";
        gameResultText.textContent = "Вы успешно долетели до Марса!";
      } else {
        gameResultTitle.textContent = "Авария!";
        gameResultTitle.className = "lose-title";
        
        if (state.result === "asteroid") {
          gameResultText.textContent = "Корабль столкнулся с астероидом!";
        } else if (state.dv > FUEL_LIMIT) {
          gameResultText.textContent = "Закончилось топливо (ΔV). Вы не смогли завершить манёвр.";
        } else {
          gameResultText.textContent = "Вы вышли за пределы зоны перелёта (прошло слишком много времени).";
        }
      }
    }
  } else if (state.paused) {
    hudStatus.textContent = "Пауза (P)";
  } else if (state.running) {
    hudStatus.textContent = "В полёте";
  } else {
    hudStatus.textContent = "Готов к запуску";
  }
}

function shipWorldPos() {
  const r = state.orbitRadiusWorld;
  return { x: Math.cos(state.orbitAngle) * r, z: Math.sin(state.orbitAngle) * r };
}

function placeShip() {
  const p = shipWorldPos();
  shipGroup.position.set(p.x, 0, p.z);
  const dir = state.orbitOmega < 0 ? 1 : -1;
  const tangent = state.orbitAngle + dir * Math.PI / 2;
  shipGroup.rotation.set(0, -tangent, 0);
}

function startFlight() {
  if (state.running) return;
  const dayStart = Number(dateInput.value);
  const power = Number(powerInput.value);

  state.running = true; state.paused = false; state.finished = false;
  state.result = null; state.day = dayStart; state.previewDay = dayStart;
  state.speed = power; state.dv = power; state.shipActive = true;
  simAccumulator = 0;

  const e = planetPos(PLANETS.earth, dayStart, startAngles.earth);
  state.orbitAngle = Math.atan2(e.z, e.x);

  state.orbitRadiusWorld = 6 + (power / 8) * 14;
  state.orbitRadius = state.orbitRadiusWorld / S; 
  state.targetRadiusWorld = state.orbitRadiusWorld;

  state.linearSpeed = 0.15; 
  state.orbitOmega = -1 * (state.linearSpeed / state.orbitRadiusWorld);

  clearTrail();
  const p = shipWorldPos();
  pushTrail(p.x, 0, p.z);

  shipGroup.visible = true;
  placeShip();

  // СКРЫВАЕМ ПАНЕЛЬ СТАРТОВЫХ НАСТРОЕК
  document.querySelector('.controls').style.display = "none";

  correctionPanel.style.display = "flex";
  corrSpeedInput.value = 0;
  valCorrSpeed.textContent = "0.0";

  updateHud();
}

function step() {
  if (!state.running || state.paused) return;
  state.day += 1;
  state.orbitAngle += state.orbitOmega;

  const p = shipWorldPos();
  pushTrail(p.x, 0, p.z);
  state.speed = Math.abs(state.orbitOmega) * state.orbitRadius * 0.2;

  for (let i = 0; i < asteroids.length; i++) {
    const a = asteroids[i];
    a.angle += a.speed;
    a.mesh.position.set(Math.cos(a.angle) * a.orbitRadius, 0, Math.sin(a.angle) * a.orbitRadius);
    a.mesh.rotation.x += 0.01;
    a.mesh.rotation.y += 0.02;

    const distToAst = Math.hypot(p.x - a.mesh.position.x, p.z - a.mesh.position.z);
    if (distToAst < a.size + 0.5) {
      state.running = false; 
      state.finished = true; 
      state.result = "asteroid"; 
      correctionPanel.style.display = "none";
    }
  }

  const marsW = planetMeshes.mars.position;
  const dist = Math.hypot(p.x - marsW.x, p.z - marsW.z);

  if (dist <= ZONE_RADIUS_WORLD) {
    state.running = false; state.finished = true; state.result = "win"; correctionPanel.style.display = "none";
  } else if (state.dv > FUEL_LIMIT) {
    state.running = false; state.finished = true; state.result = "lose"; correctionPanel.style.display = "none";
  } else if (state.day > 900) {
    state.running = false; state.finished = true; state.result = "lose"; correctionPanel.style.display = "none";
  }
  placeShip();
  updateHud();
}

function applyCorrection() {
  if (!state.running || state.paused) return;
  
  const dSpeed = Number(corrSpeedInput.value);
  if (dSpeed === 0) return;

  if (state.dv >= FUEL_LIMIT) return;

  let newRadius = state.targetRadiusWorld + (dSpeed * 5);
  newRadius = Math.max(4, Math.min(28, newRadius));

  state.targetRadiusWorld = newRadius;
  state.dv += 0.5;

  corrSpeedInput.value = 0;
  valCorrSpeed.textContent = "0.0";
  updateHud();
}

function resetGame() {
  state.running = false; state.paused = false; state.finished = false;
  state.result = null; state.day = 0; state.previewDay = Number(dateInput.value);
  state.speed = 0; state.dv = 0; state.shipActive = false;
  state.orbitRadius = 0; state.orbitRadiusWorld = 0; state.orbitAngle = 0; state.orbitOmega = 0;
  state.linearSpeed = 0; simAccumulator = 0; state.targetRadiusWorld = 0;

  startAngles.mercury = randomAngle(); startAngles.venus = randomAngle();
  startAngles.earth = randomAngle(); startAngles.mars = randomAngle();

  shipGroup.visible = false;
  clearTrail();
  
  // ВОЗВРАЩАЕМ ПАНЕЛЬ СТАРТОВЫХ НАСТРОЕК
  document.querySelector('.controls').style.display = "grid";
  
  correctionPanel.style.display = "none";
  updatePlanetMeshes(state.previewDay);
  updateHud();
}

function updateLabels() {
  valDate.textContent = dateInput.value;
  valPower.textContent = Number(powerInput.value).toFixed(1);
  valAngle.textContent = angleInput.value;
  if (valSimSpeed) valSimSpeed.textContent = simSpeed.toFixed(1) + "×";
  if (simSpeedInput) simSpeedInput.value = simSpeed;
}

function clampSet(input, value) {
  const min = Number(input.min); const max = Number(input.max);
  let v = value;
  if (!isNaN(min)) v = Math.max(min, v);
  if (!isNaN(max)) v = Math.min(max, v);
  input.value = v;
}

function setSimSpeed(v) {
  simSpeed = Math.max(0.1, Math.min(5, v));
  updateLabels(); updateHud();
}

function handleArrowKeys(e) {
  const shift = e.shiftKey;
  if (e.key === "[" || e.key === "х" || e.key === "Х") { e.preventDefault(); setSimSpeed(simSpeed - 0.1); return; }
  if (e.key === "]" || e.key === "ъ" || e.key === "Ъ") { e.preventDefault(); setSimSpeed(simSpeed + 0.1); return; }
  if (e.key === "0") { e.preventDefault(); setSimSpeed(1); return; }
  if (e.key === "p" || e.key === "P" || e.key === "з" || e.key === "З") {
    if (state.running && !state.finished) {
      state.paused = !state.paused;
      if (state.paused) simAccumulator = 0;
      updateHud();
    }
    return;
  }

  if (state.running && !state.paused) {
    if (e.key === "ArrowLeft") {
      e.preventDefault(); clampSet(corrSpeedInput, Number(corrSpeedInput.value) - 0.1);
      valCorrSpeed.textContent = Number(corrSpeedInput.value).toFixed(1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault(); clampSet(corrSpeedInput, Number(corrSpeedInput.value) + 0.1);
      valCorrSpeed.textContent = Number(corrSpeedInput.value).toFixed(1);
    } else if (e.key === "c" || e.key === "C" || e.key === "с" || e.key === "С") {
      applyCorrection();
    }
    return;
  }

  if (e.key === "ArrowLeft") {
    e.preventDefault();
    if (shift) clampSet(dateInput, Number(dateInput.value) - 1);
    else clampSet(angleInput, Number(angleInput.value) - 2);
    updateLabels(); state.previewDay = Number(dateInput.value); updatePlanetMeshes(state.previewDay);
  } else if (e.key === "ArrowRight") {
    e.preventDefault();
    if (shift) clampSet(dateInput, Number(dateInput.value) + 1);
    else clampSet(angleInput, Number(angleInput.value) + 2);
    updateLabels(); state.previewDay = Number(dateInput.value); updatePlanetMeshes(state.previewDay);
  } else if (e.key === "ArrowUp") {
    e.preventDefault(); const st = shift ? 1.0 : 0.1;
    clampSet(powerInput, Number(powerInput.value) + st); updateLabels();
  } else if (e.key === "ArrowDown") {
    e.preventDefault(); const st = shift ? 1.0 : 0.1;
    clampSet(powerInput, Number(powerInput.value) - st); updateLabels();
  } else if (e.key === "Enter" || e.key === " ") {
    e.preventDefault(); if (!state.finished) startFlight();
  }
}

function resize() {
  const w = viewport.clientWidth || 800;
  const h = viewport.clientHeight || 500;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);

  if (state.running && !state.paused) {
    simAccumulator += SIM_BASE_STEPS_PER_FRAME * simSpeed * (dt * 60) / 1;
    while (simAccumulator >= 1) {
      step();
      simAccumulator -= 1;
      if (!state.running) break;
    }
  }

  if (state.running && state.orbitRadiusWorld !== state.targetRadiusWorld) {
    const diff = state.targetRadiusWorld - state.orbitRadiusWorld;
    const transitionSpeed = 0.05 * simSpeed; 
    
    if (Math.abs(diff) < 0.05) {
      state.orbitRadiusWorld = state.targetRadiusWorld;
    } else {
      state.orbitRadiusWorld += diff * transitionSpeed;
    }
    
    state.orbitRadius = state.orbitRadiusWorld / S;

    const sign = state.orbitOmega < 0 ? -1 : 1;
    state.orbitOmega = sign * (state.linearSpeed / state.orbitRadiusWorld);
    
    placeShip();
  }

  if (!state.running) updatePlanetMeshes(state.previewDay);
  else updatePlanetMeshes(state.day);

  flameGroup.visible = state.running && !state.paused;
  if (flameGroup.visible) {
    const s = 0.8 + Math.random() * 0.5; 
    flameGroup.scale.set(s, 1 + Math.random() * 0.3, s);
  }

  if (shipGroup.visible) {
    shipGroup.rotation.y += 0.002;
  }

  const t = performance.now() * 0.001;
  zoneMesh.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
  sunLight.intensity = 4.5 + Math.sin(t * 1.5) * 0.8;
  sunMesh.scale.setScalar(1 + Math.sin(t * 1.5) * 0.05);
  coronaMesh.scale.setScalar(1 + Math.sin(t * 2) * 0.1);

  controls.update();
  renderer.render(scene, camera);
}

// Обработчики выбора сложности
btnEasy.addEventListener("click", () => {
  asteroidCount = 5;
  startScreen.style.display = "none";
  mainGameUI.style.display = "block";
  createAsteroids(asteroidCount);
  resetGame();
  resize(); // Принудительный ресайз при переключении
});

btnMedium.addEventListener("click", () => {
  asteroidCount = 15;
  startScreen.style.display = "none";
  mainGameUI.style.display = "block";
  createAsteroids(asteroidCount);
  resetGame();
  resize();
});

btnHard.addEventListener("click", () => {
  asteroidCount = 30;
  startScreen.style.display = "none";
  mainGameUI.style.display = "block";
  createAsteroids(asteroidCount);
  resetGame();
  resize();
});

// Обработчики кнопок
startBtn.addEventListener("click", startFlight);
resetBtn.addEventListener("click", resetGame);

restartBtn.addEventListener("click", function() {
  gameOverScreen.style.display = "none";
  resetGame();
  updateLabels();
});

exitBtn.addEventListener("click", () => {
  gameOverScreen.style.display = "none";
  mainGameUI.style.display = "none";
  startScreen.style.display = "flex";
  resetGame();
});

backToMenuBtn.addEventListener("click", () => {
  gameOverScreen.style.display = "none";
  mainGameUI.style.display = "none";
  startScreen.style.display = "flex";
  resetGame();
});

corrSpeedInput.addEventListener("input", function () { valCorrSpeed.textContent = Number(corrSpeedInput.value).toFixed(1); });
applyCorrBtn.addEventListener("click", applyCorrection);
if (simSpeedInput) simSpeedInput.addEventListener("input", function () { setSimSpeed(Number(simSpeedInput.value)); });

dateInput.addEventListener("input", function () {
  updateLabels();
  if (!state.running) { state.previewDay = Number(dateInput.value); updatePlanetMeshes(state.previewDay); }
});
powerInput.addEventListener("input", updateLabels);
angleInput.addEventListener("input", updateLabels);
document.addEventListener("keydown", handleArrowKeys);

// Инициализация
resize();
setTimeout(resize, 100);
setTimeout(resize, 500);
animate();
