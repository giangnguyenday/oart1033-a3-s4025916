const overlay = document.getElementById("overlay");
const audio = document.getElementById("bg-music");
const iframe = document.getElementById("content-frame");

window.addEventListener("message", (event) => {
  if (event.data === "toggleMusic") {
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
    iframe.contentWindow.postMessage(
      { type: "musicState", playing: !audio.paused },
      "*",
    );
  } else if (event.data === "toggleFullscreen") {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen()
        .catch((err) => console.error(err));
    } else {
      document.exitFullscreen();
    }
  }
});

document.addEventListener("fullscreenchange", () => {
  const isFullscreen = !!document.fullscreenElement;
  iframe.contentWindow.postMessage(
    { type: "fullscreenState", fullscreen: isFullscreen },
    "*",
  );
});

iframe.onload = () => {
  iframe.contentWindow.postMessage(
    { type: "musicState", playing: !audio.paused },
    "*",
  );
  iframe.contentWindow.postMessage(
    { type: "fullscreenState", fullscreen: !!document.fullscreenElement },
    "*",
  );
};

overlay.addEventListener("click", async () => {
  try {
    await audio.play();
    overlay.classList.add("hidden");
    iframe.contentWindow.postMessage(
      { type: "musicState", playing: true },
      "*",
    );
  } catch (err) {
    console.error("Audio playback failed:", err);
    overlay.innerText = "Error playing audio. Click again.";
  }
});

let backgroundStars = [];
const NUM_BG_STARS = 400;

window.setup = function () {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.parent("overlay");

  cnv.style("position", "absolute");
  cnv.style("top", "0");
  cnv.style("left", "0");
  cnv.style("width", "100%");
  cnv.style("height", "100%");
  cnv.style("z-index", "-3");
  cnv.style("pointer-events", "none");

  for (let i = 0; i < NUM_BG_STARS; i++) {
    backgroundStars.push({
      pos: createVector(random(width), random(height)),
      vel: createVector(random(-0.05, 0.05), random(-0.05, 0.05)),
      size: random(0.5, 2),
      alpha: random(50, 200),
    });
  }
};

window.draw = function () {
  clear();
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
};

window.windowResized = function () {
  resizeCanvas(windowWidth, windowHeight);
};
