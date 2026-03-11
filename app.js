const TRACKS = {
  presentation: {
    label: "Presentation",
    src: "./assets/audio/presentation.mp3",
  },
  voices: {
    label: "Voices",
    src: "./assets/audio/voices.mp3",
  },
  score: {
    label: "Score",
    src: "./assets/audio/score.mp3",
  },
};

const SCENES = [
  { key: "scene-1", title: "The Static", start: 0, end: 10.282 },
  { key: "scene-2", title: "The Pattern", start: 10.702, end: 19.99 },
  { key: "scene-3", title: "The Break", start: 20.41, end: 31.293 },
  { key: "scene-4", title: "The Signal", start: 31.713, end: 42.809 },
];

const LINES = [
  { start: 0, end: 4.092 },
  { start: 4.512, end: 10.282 },
  { start: 10.702, end: 14.241 },
  { start: 14.661, end: 19.99 },
  { start: 20.41, end: 24.092 },
  { start: 24.512, end: 31.293 },
  { start: 31.713, end: 37.281 },
  { start: 37.701, end: 42.809 },
];

const audio = document.querySelector("#presentation-audio");
const trackButtons = [...document.querySelectorAll(".track-button")];
const lineCards = [...document.querySelectorAll(".line-card")];
const sceneCards = [...document.querySelectorAll(".scene-card")];
const sceneButtons = [...document.querySelectorAll(".scene-jump")];
const activeSceneLabel = document.querySelector("#active-scene-label");
const progressFill = document.querySelector("#progress-fill");
const pageGlow = document.querySelector(".page-glow");

let activeTrack = "presentation";
let rafId = 0;

function getCurrentScene(time) {
  return (
    SCENES.find((scene) => time >= scene.start && time < scene.end) ||
    SCENES[SCENES.length - 1]
  );
}

function updateGlow(time) {
  const width = window.innerWidth || 1;
  const x = 18 + (time % 12) * 5.5;
  const y = 18 + Math.sin(time / 3) * 10;
  pageGlow.style.setProperty("--glow-x", `${Math.min(x, 84)}%`);
  pageGlow.style.setProperty("--glow-y", `${Math.max(18, Math.min(70, y + 26))}%`);
  if (width < 720) {
    pageGlow.style.setProperty("--glow-y", "22%");
  }
}

function syncPresentationState() {
  const time = audio.currentTime || 0;
  const duration = audio.duration || 42.809;
  const scene = getCurrentScene(time);

  activeSceneLabel.textContent = `${scene.title ? `${SCENES.indexOf(scene) + 1}` : ""}`;
  activeSceneLabel.textContent = `Scene ${SCENES.indexOf(scene) + 1} · ${scene.title}`;
  progressFill.style.width = `${Math.min((time / duration) * 100, 100)}%`;

  sceneCards.forEach((card, index) => {
    const item = SCENES[index];
    const active = time >= item.start && time < item.end;
    card.classList.toggle("active", active);
  });

  lineCards.forEach((card, index) => {
    const item = LINES[index];
    const active = time >= item.start && time < item.end;
    card.classList.toggle("active", active);
  });

  updateGlow(time);
}

function paint() {
  syncPresentationState();
  if (!audio.paused && !audio.ended) {
    rafId = window.requestAnimationFrame(paint);
  }
}

function startPaintLoop() {
  window.cancelAnimationFrame(rafId);
  rafId = window.requestAnimationFrame(paint);
}

function setTrack(nextTrack) {
  if (!TRACKS[nextTrack] || nextTrack === activeTrack) {
    return;
  }

  const shouldResume = !audio.paused;
  const currentTime = audio.currentTime || 0;
  activeTrack = nextTrack;

  trackButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.track === nextTrack);
  });

  audio.src = TRACKS[nextTrack].src;
  audio.load();
  audio.currentTime = currentTime;

  if (shouldResume) {
    audio.play().catch(() => {});
  }

  syncPresentationState();
}

trackButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setTrack(button.dataset.track);
  });
});

sceneButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const target = Number(button.dataset.target || 0);
    audio.currentTime = target;
    syncPresentationState();
    if (audio.paused) {
      audio.play().catch(() => {});
    }
  });
});

audio.addEventListener("play", startPaintLoop);
audio.addEventListener("timeupdate", syncPresentationState);
audio.addEventListener("seeked", syncPresentationState);
audio.addEventListener("loadedmetadata", syncPresentationState);
audio.addEventListener("ended", () => {
  window.cancelAnimationFrame(rafId);
  syncPresentationState();
});

window.addEventListener("pointermove", (event) => {
  const x = (event.clientX / window.innerWidth) * 100;
  const y = (event.clientY / window.innerHeight) * 100;
  pageGlow.style.setProperty("--glow-x", `${x}%`);
  pageGlow.style.setProperty("--glow-y", `${y}%`);
});

syncPresentationState();
