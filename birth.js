let particles = [];
let backgroundStars = [];
const NUM_SWIRL_PARTICLES = 5000;
const NUM_BG_STARS = 600;

const NOISE_SCALE = 0.005;
const FLOW_SPEED = 1.5;

let mainColor;
let mistColor;

let pressStartTime = 0;
let hasFormed = false;

let colorEl, sizeEl, velocityEl;

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.style("position", "fixed");
  cnv.style("top", "0");
  cnv.style("left", "0");
  cnv.style("z-index", "-3");
  background(0);

  colorEl = document.getElementById("data-color");
  sizeEl = document.getElementById("data-size");
  velocityEl = document.getElementById("data-velocity");

  mainColor = color(255, 170, 50);
  mistColor = color(200, 225, 255);

  for (let i = 0; i < NUM_SWIRL_PARTICLES; i++) {
    createSwirlParticle();
  }

  for (let i = 0; i < NUM_BG_STARS; i++) {
    backgroundStars.push({
      pos: createVector(random(width), random(height)),
      vel: createVector(random(-0.1, 0.1), random(-0.1, 0.1)),
      size: random(0.5, 2),
      alpha: random(50, 200),
    });
  }
}

function createSwirlParticle() {
  let rand = random();
  let type = "mist";
  if (rand > 0.7) type = "main";

  particles.push({
    pos: createVector(random(width), random(height)),
    angle: random(TWO_PI * 10),
    baseR: pow(random(0, 1), 1.4) * (width * 0.4),
    type: type,
    speed: random(0.002, 0.007),
    yVar: random(-40, 40),
    size: random(0.4, 1.2),
  });
}

function mousePressed() {
  if (hasFormed) {
    changeThemeAndSpeed();
  } else {
    pressStartTime = millis();
    noiseSeed(millis());
  }
}

function changeThemeAndSpeed() {
  mainColor = color(random(150, 255), random(100, 255), random(100, 255));
  mistColor = color(random(100, 255), random(100, 255), random(255));

  let sizeScale = random(0.5, 2.0);
  for (let p of particles) {
    let newMaxSpeed = random(0.005, 0.03);
    p.speed = random(0.001, newMaxSpeed);
    p.size = random(0.3, 1.0) * sizeScale;
  }
}

function draw() {
  background(0, 20);

  const centerX = width * 0.5;
  const centerY = height * 0.5;

  if (!hasFormed && mouseIsPressed) {
    let duration = millis() - pressStartTime;
    if (duration > 3000) {
      hasFormed = true;
      changeThemeAndSpeed();
    }
  }

  // Vẽ sao nền
  for (let s of backgroundStars) {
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

  for (let p of particles) {
    p.angle += p.speed;
    let r = p.baseR * (1 + 0.3 * sin(p.angle * 0.8));
    let x = cos(p.angle) * r;
    let y = sin(p.angle) * r * 0.45 + cos(p.angle) * r * 0.25 + p.yVar;

    let tilt = -0.3;
    let targetX = centerX + (x * cos(tilt) - y * sin(tilt));
    let targetY = centerY + (x * sin(tilt) + y * cos(tilt));

    if (hasFormed) {
      p.pos.x = lerp(p.pos.x, targetX, 0.1);
      p.pos.y = lerp(p.pos.y, targetY, 0.1);
    } else if (mouseIsPressed) {
      p.pos.x = lerp(p.pos.x, targetX, 0.04);
      p.pos.y = lerp(p.pos.y, targetY, 0.04);
    } else {
      let n = noise(
        p.pos.x * NOISE_SCALE,
        p.pos.y * NOISE_SCALE,
        frameCount * 0.005,
      );
      let a = TWO_PI * n * 2;
      p.pos.x += cos(a) * FLOW_SPEED;
      p.pos.y += sin(a) * FLOW_SPEED;

      if (!onScreen(p.pos)) {
        p.pos.x = random(width);
        p.pos.y = random(height);
      }
    }

    if (p.type === "main") {
      let b = map(sin(p.angle), -1, 1, 100, 255);
      let c = color(red(mainColor), green(mainColor), blue(mainColor), b);
      stroke(c);
      strokeWeight(p.size * 1.5);
    } else {
      let c = color(red(mistColor), green(mistColor), blue(mistColor), 90);
      stroke(c);
      strokeWeight(p.size);
    }
    point(p.pos.x, p.pos.y);
  }

  if (frameCount % 15 === 0) {
    updateMetrics();
  }
}

function updateMetrics() {
  if (colorEl) {
    let r = floor(red(mainColor));
    let g = floor(green(mainColor));
    let b = floor(blue(mainColor));
    colorEl.innerText = `${r}, ${g}, ${b}`;
    colorEl.style.color = `rgb(${r}, ${g}, ${b})`;
  }

  let totalSpeed = 0;
  let totalSize = 0;
  let sampleCount = min(particles.length, 200);

  for (let i = 0; i < sampleCount; i++) {
    totalSpeed += particles[i].speed;
    totalSize += particles[i].size;
  }

  let avgSpeed = totalSpeed / sampleCount;
  let avgSize = totalSize / sampleCount;

  if (velocityEl) {
    velocityEl.innerText = (avgSpeed * 1000).toFixed(2);
  }

  if (sizeEl) {
    sizeEl.innerText = avgSize.toFixed(2);
  }
}

function onScreen(v) {
  return v.x >= 0 && v.x <= width && v.y >= 0 && v.y <= height;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  background(0);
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
