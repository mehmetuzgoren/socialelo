import { scenarios } from "./scenarios.js";

const progressKey = "socialelo.written.v1";
let temporaryProgress;

function loadProgress() {
  if (temporaryProgress) return temporaryProgress;
  try {
    const saved = JSON.parse(localStorage.getItem(progressKey));
    if (saved && typeof saved === "object" && !Array.isArray(saved)) return saved;
  } catch {
    // An unavailable store or an unreadable entry starts a fresh rotation.
  }
  return {};
}

function saveProgress(progress) {
  try {
    localStorage.setItem(progressKey, JSON.stringify(progress));
  } catch {
    temporaryProgress = progress;
  }
}

export function lastScore({ score } = loadProgress()) {
  return Number.isInteger(score) && score >= 50 && score <= 150 ? score : null;
}

export function recordScore(score) {
  saveProgress({ ...loadProgress(), score });
}

export function difficultyFor(score) {
  if (score >= 130) return "Expert";
  if (score >= 115) return "Advanced";
  return "Standard";
}

export function drawScenario() {
  const progress = loadProgress();
  const difficulty = difficultyFor(lastScore(progress));
  const pool = scenarios.filter((scenario) => scenario.difficulty === difficulty);
  let seen = Array.isArray(progress[difficulty]) ? progress[difficulty] : [];
  let choices = pool.filter((scenario) => !seen.includes(scenario.id));

  // After a full pass, avoid repeating the last scenario at the start of the next one.
  if (!choices.length) {
    choices = pool.filter((scenario) => scenario.id !== seen.at(-1));
    seen = [];
  }

  const scenario = choices[Math.floor(Math.random() * choices.length)];
  progress[difficulty] = [...seen, scenario.id];
  saveProgress(progress);
  return scenario;
}
