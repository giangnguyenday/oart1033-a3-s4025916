const mainModel = document.querySelector("#main-star");
const detailModel = document.querySelector("#detail-star");

mainModel.addEventListener("camera-change", () => {
  const orbit = mainModel.getCameraOrbit();

  detailModel.cameraOrbit = `${orbit.theta}rad ${orbit.phi}rad 40%`;

  detailModel.jumpCameraToGoal();
});

const fullscreenBtn = document.getElementById("fullscreen-btn");

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch((err) => {
      console.error(
        `Error attempting to enable full-screen mode: ${err.message} (${err.name})`,
      );
    });
  } else {
    document.exitFullscreen();
  }
};

fullscreenBtn.addEventListener("click", toggleFullscreen);

document.addEventListener("fullscreenchange", () => {
  if (document.fullscreenElement) {
    fullscreenBtn.classList.add("active");
  } else {
    fullscreenBtn.classList.remove("active");
  }
});

const coordX = document.querySelector("#coord-x");
const coordY = document.querySelector("#coord-y");
const coordZ = document.querySelector("#coord-z");
const formatNum = (num) => num.toFixed(2);
const radToDeg = (rad) => ((rad * (180 / Math.PI)) % 360).toFixed(2);

function updateCoordinates() {
  const orbit = mainModel.getCameraOrbit();
  coordY.textContent = radToDeg(orbit.theta);
  coordX.textContent = radToDeg(orbit.phi);
  coordZ.textContent = formatNum(orbit.radius);

  requestAnimationFrame(updateCoordinates);
}

requestAnimationFrame(updateCoordinates);

// để navigate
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

let backgroundStars = [];
const NUM_BG_STARS = 600;

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);

  cnv.style("position", "fixed");
  cnv.style("top", "0");
  cnv.style("left", "0");
  cnv.style("z-index", "-3");

  for (let i = 0; i < NUM_BG_STARS; i++) {
    backgroundStars.push({
      pos: createVector(random(width), random(height)),
      vel: createVector(random(-0.1, 0.1), random(-0.1, 0.1)),
      size: random(0.5, 2),
      alpha: random(50, 200),
    });
  }
}

function draw() {
  background(0);

  for (let s of backgroundStars) {
    stroke(255, s.alpha);
    strokeWeight(s.size);
    point(s.pos.x, s.pos.y);

    s.pos.add(s.vel);

    if (s.pos.x < 0) s.pos.x = width;
    if (s.pos.x > width) s.pos.x = 0;
    if (s.pos.y < 0) s.pos.y = height;
    if (s.pos.y > height) s.pos.y = 0;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  background(0);
}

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
      const targets = document.querySelectorAll(
        ".subtitle-box, .information-box, .instruction-box, #muiten1, #muiten2, #muiten3, .zoom-preview",
      );
      if (event.data.fullscreen) {
        fullscreenBtn.classList.add("active");
        targets.forEach((el) => el.classList.add("hide-in-fullscreen"));
      } else {
        fullscreenBtn.classList.remove("active");
        targets.forEach((el) => el.classList.remove("hide-in-fullscreen"));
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
