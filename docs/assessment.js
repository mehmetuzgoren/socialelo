import { getRating, getReply, hasAssessmentAPI } from "./assessment-api.js";
import { scenarios } from "./scenarios.js";

const minimumReplies = 3;
const ordinalRule = new Intl.PluralRules("en", { type: "ordinal" });
const ordinalSuffixes = { one: "st", two: "nd", few: "rd", other: "th" };

const setup = document.querySelector("#setup-screen");
const assessment = document.querySelector("#assessment-screen");
const result = document.querySelector("#result-screen");
const setupForm = document.querySelector("#setup-form");
const selectedScenario = document.querySelector("#selected-scenario");
const startButton = document.querySelector("#start-test");
const startLabel = document.querySelector("#start-label");
const setupStatus = document.querySelector("#setup-status");
const scenarioTitle = document.querySelector("#scenario-title");
const scenarioBrief = document.querySelector("#scenario-brief");
const roundMode = document.querySelector("#round-mode");
const clock = document.querySelector("#scene-time");
const log = document.querySelector("#conversation");
const form = document.querySelector("#reply-form");
const input = document.querySelector("#your-reply");
const sendButton = document.querySelector("#send-reply");
const finishButton = document.querySelector("#finish-test");
const roundStatus = document.querySelector("#round-status");
const resultTitle = document.querySelector("#result-title");
const resultTime = document.querySelector("#result-time");
const resultStatus = document.querySelector("#result-status");
const rating = document.querySelector("#rating");
const ratingValue = document.querySelector("#rating-value");
const percentileValue = document.querySelector("#percentile-value");
const criteria = ["cues", "listening", "responding", "adapting"].map((name) => {
  return document.querySelector("#score-" + name);
});
const evidence = document.querySelector("#evidence");
const feedback = document.querySelector("#feedback");
const retryRating = document.querySelector("#retry-rating");
const restart = document.querySelector("#reset-round");

let apiReady = false;
let round;

function show(screen) {
  for (const panel of [setup, assessment, result]) panel.hidden = panel !== screen;
}

function formatTime(seconds) {
  return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function formatPercentile(percentile) {
  if (percentile < 1) return "Below 1st";
  if (percentile > 99) return "Above 99th";
  const rank = Math.round(percentile);
  return rank + ordinalSuffixes[ordinalRule.select(rank)];
}

function timeLeft(current) {
  const remaining = Math.ceil((current.deadline - Date.now()) / 1000);
  return Math.max(0, Math.min(current.seconds, remaining));
}

function playerReplies(current) {
  return current.transcript.filter((entry) => entry.speaker === "You").length;
}

function appendMessage(current, message) {
  const entry = { ...message, elapsed: current.seconds - timeLeft(current) };
  current.transcript.push(entry);

  const article = document.createElement("article");
  article.className = entry.speaker === "You" ? "message player" : "message";
  const heading = document.createElement("h3");
  heading.textContent = entry.speaker;
  article.append(heading);

  if (entry.cue) {
    const cue = document.createElement("p");
    cue.className = "cue";
    cue.textContent = entry.cue;
    article.append(cue);
  }

  const line = document.createElement("p");
  line.textContent = entry.line;
  article.append(line);
  log.append(article);
  log.scrollTop = log.scrollHeight;
  return article;
}

function tick(current) {
  if (current !== round || current.phase !== "playing") return;
  const seconds = timeLeft(current);
  clock.dateTime = "PT" + seconds + "S";
  clock.textContent = formatTime(seconds);
  if (seconds === 0) finishRound(current);
}

function startRound(seconds, scenario, mode) {
  round = {
    mode,
    seconds,
    scenario,
    deadline: Date.now() + seconds * 1000,
    phase: "playing",
    transcript: [],
  };
  const current = round;
  scenarioTitle.textContent = scenario.title;
  scenarioBrief.textContent = scenario.brief;
  roundMode.textContent = mode === "ai" ? "AI assessment" : "Scripted practice";
  finishButton.textContent = mode === "ai" ? "Finish test" : "Finish practice";
  roundStatus.textContent = mode === "ai" ? "Send at least three replies for a score." : "";
  input.readOnly = false;
  sendButton.disabled = false;
  input.setCustomValidity("");
  form.reset();
  log.replaceChildren();
  show(assessment);
  appendMessage(current, { speaker: scenario.character, ...scenario.opening });
  tick(current);
  current.timer = setInterval(() => tick(current), 500);
  scenarioTitle.focus();
}

function selectedTimeLimit() {
  return Number(new FormData(setupForm).get("minutes")) * 60;
}

function showSelectedScenario() {
  selectedScenario.textContent = scenarios.get(selectedTimeLimit()).title;
}

setupForm.addEventListener("change", showSelectedScenario);
showSelectedScenario();

setupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const seconds = selectedTimeLimit();
  const scenario = scenarios.get(seconds);
  if (!scenario || startButton.disabled || round) return;
  startRound(seconds, scenario, apiReady ? "ai" : "practice");
});

input.addEventListener("input", () => input.setCustomValidity(""));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const current = round;
  if (!current || current.phase !== "playing" || current.replyRequest) return;
  if (timeLeft(current) === 0) {
    finishRound(current);
    return;
  }

  const line = input.value.trim();
  if (!line) {
    input.setCustomValidity("Enter a reply.");
    input.reportValidity();
    return;
  }

  const message = appendMessage(current, { speaker: "You", line });
  const { character, practiceReplies } = current.scenario;
  if (current.mode === "practice") {
    const index = (playerReplies(current) - 1) % practiceReplies.length;
    appendMessage(current, { speaker: character, ...practiceReplies[index] });
    input.value = "";
    input.focus();
    return;
  }

  const request = new AbortController();
  current.replyRequest = request;
  input.readOnly = true;
  sendButton.disabled = true;
  roundStatus.textContent = character + " is replying…";

  try {
    const reply = await getReply(current.transcript, timeLeft(current), current.seconds, request.signal);
    if (current !== round || current.phase !== "playing") return;
    if (timeLeft(current) === 0) {
      finishRound(current);
      return;
    }
    appendMessage(current, reply);
    input.value = "";
    roundStatus.textContent = playerReplies(current) < minimumReplies
      ? "Send at least three replies for a score."
      : "You can finish early or keep talking.";
  } catch {
    if (current !== round || current.phase !== "playing") return;
    if (timeLeft(current) === 0) {
      finishRound(current);
      return;
    }
    current.transcript.pop();
    message.remove();
    roundStatus.textContent = character + "’s reply didn’t come through. You can send your answer again.";
  } finally {
    if (current.replyRequest === request) {
      current.replyRequest = null;
      input.readOnly = false;
      sendButton.disabled = false;
      const focused = document.activeElement;
      if (focused === document.body || focused === sendButton || focused === input) {
        input.focus();
      }
    }
  }
});

function finishRound(current) {
  if (!current || current.phase !== "playing") return;
  current.phase = "finished";
  current.timeUsed = current.seconds - timeLeft(current);
  clearInterval(current.timer);
  current.replyRequest?.abort();
  current.replyRequest = null;
  retryRating.hidden = true;
  rating.hidden = true;
  resultTime.textContent = current.seconds / 60 + "-minute test · "
    + formatTime(current.timeUsed) + " used";

  if (current.mode === "practice") {
    resultTitle.textContent = "Practice complete";
    resultStatus.textContent = "Scripted rounds are for trying the format. The AI test gives you a score.";
  } else if (playerReplies(current) < minimumReplies) {
    resultTitle.textContent = "Your test is over";
    resultStatus.textContent = "A SocialElo score needs at least three replies.";
  } else {
    scoreRound(current);
  }

  show(result);
  resultTitle.focus();
}

async function scoreRound(current) {
  if (!current || current.scoreRequest) return;
  const request = new AbortController();
  current.scoreRequest = request;
  resultTitle.textContent = "Your SocialElo result";
  resultStatus.textContent = "Reviewing your replies…";
  retryRating.hidden = true;

  try {
    const scored = await getRating(current.transcript, current.timeUsed, current.seconds, request.signal);
    if (current !== round) return;
    ratingValue.textContent = scored.score;
    percentileValue.textContent = formatPercentile(scored.percentile);
    criteria.forEach((element, index) => {
      element.textContent = scored.scores[index] + " / 25";
    });
    evidence.textContent = scored.evidence;
    feedback.textContent = scored.feedback;
    rating.hidden = false;
    resultStatus.textContent = "Provisional AI estimate for this conversation.";
  } catch {
    if (current !== round) return;
    resultStatus.textContent = "Scoring is temporarily unavailable. You can try again while this tab is open.";
    retryRating.hidden = false;
  } finally {
    current.scoreRequest = null;
  }
}

finishButton.addEventListener("click", () => finishRound(round));
retryRating.addEventListener("click", () => scoreRound(round));

restart.addEventListener("click", () => {
  round?.scoreRequest?.abort();
  round = null;
  log.replaceChildren();
  form.reset();
  evidence.textContent = "";
  feedback.textContent = "";
  show(setup);
  startButton.focus();
});

document.addEventListener("visibilitychange", () => {
  if (round) tick(round);
});

setupStatus.textContent = "Checking AI availability…";
hasAssessmentAPI().then((available) => {
  apiReady = available;
  startLabel.textContent = apiReady ? "Start test" : "Start practice";
  setupStatus.textContent = apiReady
    ? "Your replies are sent to the AI service to continue and score the conversation."
    : "The AI test is offline. You can try a timed, scripted practice round.";
  startButton.disabled = false;
});
