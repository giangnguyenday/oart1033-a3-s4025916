let particles = [];
let stars = [];
let paletteIndex = 0;

const PHYSICS_MODES = [
  { name: "Normal", pull: 0.015, orbit: 1.4, noise: 0.15, limit: 2.4 },
  { name: "Fast", pull: 0.04, orbit: 3.0, noise: 0.5, limit: 6.0 },
  { name: "Slow", pull: 0.005, orbit: 0.8, noise: 0.05, limit: 1.2 },
];
let physicsIndex = 0;

let currentPull = PHYSICS_MODES[0].pull;
let currentOrbit = PHYSICS_MODES[0].orbit;
let currentNoise = PHYSICS_MODES[0].noise;
let currentLimit = PHYSICS_MODES[0].limit;

let colorEl, sizeEl, velEl;

const PALETTES = [
  [
    [220, 220, 255],
    [255, 200, 120],
    [255, 140, 60],
  ],
  [
    [180, 220, 255],
    [120, 180, 255],
    [80, 120, 255],
  ],
  [
    [255, 180, 200],
    [255, 120, 160],
    [200, 80, 120],
  ],
];

const NUM = 2200;
const NUM_STARS = 500;
const FADE = 6;

const RESET_SIZE_THRESHOLD = 0.3;
let resetTimer = 0;
const RESET_DELAY_FRAMES = 40;

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style("position", "fixed");
  cnv.style("top", "0");
  cnv.style("left", "0");
  cnv.style("z-index", "-3");
  background(0);

  colorEl = document.getElementById("data-color");
  sizeEl = document.getElementById("data-size");
  velEl = document.getElementById("data-velocity");

  for (let i = 0; i < NUM; i++) {
    const p = createVector(random(width), random(height));
    particles.push({
      pos: p,
      prev: p.copy(),
      vel: createVector(),
    });
  }

  initStars();

  strokeWeight(1);
}

function initStars() {
  stars = [];
  for (let i = 0; i < 600; i++) {
    stars.push({
      pos: createVector(random(width), random(height)),
      vel: createVector(random(-0.1, 0.1), random(-0.1, 0.1)),
      size: random(0.5, 2),
      alpha: random(50, 200),
    });
  }
}

function draw() {
  background(0, FADE);

  for (let s of stars) {
    stroke(0);
    strokeWeight(s.size + 1);
    point(s.pos.x, s.pos.y);

    s.pos.add(s.vel);

    if (s.pos.x < 0) s.pos.x = width;
    if (s.pos.x > width) s.pos.x = 0;
    if (s.pos.y < 0) s.pos.y = height;
    if (s.pos.y > height) s.pos.y = 0;

    stroke(255, s.alpha);
    strokeWeight(s.size);
    point(s.pos.x, s.pos.y);
  }
  strokeWeight(1);

  const center = createVector(width / 2, height / 2);
  let totalSpeed = 0;
  let totalDistance = 0;

  for (let p of particles) {
    p.prev.set(p.pos);

    const toCenter = p5.Vector.sub(center, p.pos);
    const dist = toCenter.mag() + 0.001;

    const tangent = createVector(-toCenter.y, toCenter.x).normalize();
    p.vel.add(tangent.mult(currentOrbit));
    p.vel.add(toCenter.normalize().mult(currentPull * dist));

    const n = noise(p.pos.x * 0.002, p.pos.y * 0.002, frameCount * 0.002);
    p.vel.rotate(map(n, 0, 1, -currentNoise, currentNoise));

    p.vel.limit(currentLimit);
    p.pos.add(p.vel);

    stroke(paletteColor(p.vel.mag()));
    line(p.prev.x, p.prev.y, p.pos.x, p.pos.y);

    totalSpeed += p.vel.mag();
    totalDistance += dist;
  }

  let avgSize = totalDistance / NUM / 100;

  if (avgSize < RESET_SIZE_THRESHOLD) {
    resetTimer++;
    if (resetTimer > RESET_DELAY_FRAMES) {
      respawnAllParticles();
      resetTimer = 0;
    }
  } else {
    resetTimer = 0;
  }

  if (frameCount % 5 === 0) {
    updateMetrics(totalSpeed, totalDistance);
  }
}

function respawnAllParticles() {
  for (let p of particles) {
    p.pos.set(random(width), random(height));
    p.prev.set(p.pos);
    p.vel.set(0, 0);
  }
}

function mousePressed() {
  paletteIndex = (paletteIndex + 1) % PALETTES.length;
  physicsIndex = (physicsIndex + 1) % PHYSICS_MODES.length;

  const m = PHYSICS_MODES[physicsIndex];
  currentPull = m.pull;
  currentOrbit = m.orbit;
  currentNoise = m.noise;
  currentLimit = m.limit;

  for (let p of particles) {
    p.vel.mult(1.5);
  }
}

function updateMetrics(totalSpeed, totalDistance) {
  let avgSpeed = totalSpeed / NUM;
  if (velEl) velEl.innerText = avgSpeed.toFixed(2);

  let avgSize = totalDistance / NUM / 100;
  if (sizeEl) sizeEl.innerText = avgSize.toFixed(2);

  const currentPalette = PALETTES[paletteIndex];
  const coreColor = currentPalette[2];
  if (colorEl) {
    colorEl.innerText = `${coreColor[0]}, ${coreColor[1]}, ${coreColor[2]}`;
    colorEl.style.color = `rgb(${coreColor[0]}, ${coreColor[1]}, ${coreColor[2]})`;
  }
}

function paletteColor(speed) {
  const pal = PALETTES[paletteIndex];

  let limit = currentLimit;

  if (speed < limit * 0.3) return color(...pal[0], 160);
  if (speed < limit * 0.6) return color(...pal[1], 200);
  return color(...pal[2], 240);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  background(0);
  initStars();
}

document.getElementById("home-btn")?.addEventListener("click", () => {
  window.location.href = "index.html";
});

document.getElementById("birth-btn").addEventListener("click", () => {
  window.location.href = "birth.html";
});

document.getElementById("life-btn").addEventListener("click", () => {
  window.location.href = "life.html";
});

document.getElementById("death-btn").addEventListener("click", () => {
  window.location.href = "bh.html";
});

const fullscreenBtn = document.getElementById("fullscreen-btn");
const toggleFullscreen = () => {
  window.parent.postMessage("toggleFullscreen", "*");
};
fullscreenBtn?.addEventListener("click", toggleFullscreen);

const musicBtn = document.getElementById("music-btn");

musicBtn?.addEventListener("click", () => {
  window.parent.postMessage("toggleMusic", "*");
});

window.addEventListener("message", (event) => {
  if (event.data) {
    if (event.data.type === "musicState") {
      if (event.data.playing) {
        musicBtn.classList.add("active");
      } else {
        musicBtn.classList.remove("active");
      }
    } else if (event.data.type === "fullscreenState") {
      const boxes = document.querySelectorAll(
        ".subtitle-box, .information-box, .instruction-box",
      );
      if (event.data.fullscreen) {
        fullscreenBtn.classList.add("active");
        boxes.forEach((box) => box.classList.add("hide-in-fullscreen"));
      } else {
        fullscreenBtn.classList.remove("active");
        boxes.forEach((box) => box.classList.remove("hide-in-fullscreen"));
      }
    }
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const speeds = {
    fast: 10,
    normal: 30,
    slow: 50,
  };

  const typeNode = async (node, container, speed) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent;
      const textNode = document.createTextNode("");
      container.appendChild(textNode);
      for (let i = 0; i < text.length; i++) {
        textNode.nodeValue += text.charAt(i);
        await new Promise((resolve) => setTimeout(resolve, speed));
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const element = node.cloneNode(false);
      container.appendChild(element);
      const children = Array.from(node.childNodes);
      for (const child of children) {
        await typeNode(child, element, speed);
      }
    }
  };

  const typeInto = async (target, sourceNodes, speed) => {
    target.classList.add("typing-cursor");
    for (const node of sourceNodes) {
      await typeNode(node, target, speed);
    }
    target.classList.remove("typing-cursor");
  };

  const runBetterSequence = async (selector) => {
    const container = document.querySelector(selector);
    if (!container) return;
    const paragraphs = Array.from(container.querySelectorAll("p"));

    const workItems = paragraphs.map((p) => {
      const sourceNodes = Array.from(p.childNodes).map((n) =>
        n.cloneNode(true),
      );
      p.innerHTML = "";
      return { target: p, nodes: sourceNodes };
    });

    for (const item of workItems) {
      await typeInto(item.target, item.nodes, speeds.normal);
      await new Promise((r) => setTimeout(r, 300));
    }
  };

  runBetterSequence(".info-text");
  runBetterSequence(".subtitle-box");
});
