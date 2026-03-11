const tracks = {
  presentation: {
    label: "Presentation track active",
    src: "./assets/audio/presentation.mp3",
  },
  voices: {
    label: "Voices-only track active",
    src: "./assets/audio/voices.mp3",
  },
  score: {
    label: "Score-only track active",
    src: "./assets/audio/score.mp3",
  },
};

const scenes = [
  { id: "scene-1", start: 0, end: 10.702 },
  { id: "scene-2", start: 10.702, end: 20.41 },
  { id: "scene-3", start: 20.41, end: 31.713 },
  { id: "scene-4", start: 31.713, end: 42.809 },
];

const audio = document.querySelector("#presentation-audio");
const nowPlaying = document.querySelector("#now-playing");
const trackButtons = Array.from(document.querySelectorAll(".track-button"));
const jumpButtons = Array.from(document.querySelectorAll(".jump-button"));
const sceneCards = Array.from(document.querySelectorAll("[data-scene-card]"));
const lineCards = Array.from(document.querySelectorAll(".line-card"));
const revealNodes = Array.from(document.querySelectorAll(".reveal"));

function setActiveScene(sceneId) {
  jumpButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.scene === sceneId);
  });

  sceneCards.forEach((card) => {
    card.classList.toggle("is-active", card.dataset.sceneCard === sceneId);
  });
}

function setActiveLine(time) {
  let activeIndex = -1;

  for (let index = 0; index < lineCards.length; index += 1) {
    const start = Number(lineCards[index].dataset.start);
    const nextStart = Number(lineCards[index + 1]?.dataset.start ?? Number.POSITIVE_INFINITY);
    if (time >= start && time < nextStart) {
      activeIndex = index;
      break;
    }
  }

  if (time >= Number(lineCards.at(-1)?.dataset.start ?? 0)) {
    activeIndex = lineCards.length - 1;
  }

  lineCards.forEach((card, index) => {
    card.classList.toggle("is-active", index === activeIndex);
  });
}

function sceneForTime(time) {
  return scenes.find((scene) => time >= scene.start && time < scene.end) ?? scenes.at(-1);
}

function jumpToScene(sceneId, shouldPlay = true) {
  const scene = scenes.find((entry) => entry.id === sceneId);
  if (!scene) {
    return;
  }
  audio.currentTime = scene.start;
  setActiveScene(sceneId);
  if (shouldPlay) {
    audio.play().catch(() => {});
  }
}

function switchTrack(trackName) {
  const track = tracks[trackName];
  if (!track) {
    return;
  }

  const nextTime = Math.min(audio.currentTime || 0, trackName === "score" ? 52 : 42.809);
  const wasPaused = audio.paused;

  const seekOnLoad = () => {
    const maxTime = Math.max((audio.duration || nextTime) - 0.05, 0);
    audio.currentTime = Math.min(nextTime, maxTime);
    audio.removeEventListener("loadedmetadata", seekOnLoad);
    if (!wasPaused) {
      audio.play().catch(() => {});
    }
    setActiveLine(audio.currentTime);
  };

  audio.addEventListener("loadedmetadata", seekOnLoad);
  audio.src = track.src;
  audio.load();
  nowPlaying.textContent = track.label;

  trackButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.track === trackName);
  });

  setActiveLine(nextTime);
}

trackButtons.forEach((button) => {
  button.addEventListener("click", () => {
    switchTrack(button.dataset.track);
  });
});

jumpButtons.forEach((button) => {
  button.addEventListener("click", () => {
    jumpToScene(button.dataset.scene);
  });
});

sceneCards.forEach((card) => {
  card.addEventListener("click", () => {
    jumpToScene(card.dataset.sceneCard);
  });
});

lineCards.forEach((card) => {
  card.addEventListener("click", () => {
    audio.currentTime = Number(card.dataset.start);
    const scene = sceneForTime(audio.currentTime);
    if (scene) {
      setActiveScene(scene.id);
    }
    setActiveLine(audio.currentTime);
    audio.play().catch(() => {});
  });
});

audio.addEventListener("timeupdate", () => {
  const activeScene = sceneForTime(audio.currentTime);
  if (activeScene) {
    setActiveScene(activeScene.id);
  }
  setActiveLine(audio.currentTime);
});

audio.addEventListener("loadedmetadata", () => {
  const activeScene = sceneForTime(audio.currentTime);
  if (activeScene) {
    setActiveScene(activeScene.id);
  }
  setActiveLine(audio.currentTime);
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  revealNodes.forEach((node) => observer.observe(node));
} else {
  revealNodes.forEach((node) => node.classList.add("is-visible"));
}

setActiveScene("scene-1");
setActiveLine(0);
