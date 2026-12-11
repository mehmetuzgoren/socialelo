import { getRating, getReply, hasAssessmentAPI } from "./assessment-api.js";

const minimumReplies = 3;
const durations = new Set([10, 20, 30]);
const opening = {
  speaker: "Maya",
  cue: "Maya puts her phone face down on the table.",
  line: "A team I backed is trying to cut their onboarding time. What’s that been like for your team?",
};
const practiceReplies = [
  { cue: "She leans in.", line: "They tried a few things that didn’t stick. What did you learn from your first attempt?" },
  { cue: "She pauses with her glass halfway to her mouth.", line: "I’m still trying to picture it. Can you give me an example?" },
  { cue: "", line: "The teams I talk to usually have a different answer if I ask what their customers would say. What would yours say?" },
  { cue: "She nods once, then looks back at you.", line: "If you could find out one thing from another founder in your position, what would it be?" },
  { cue: "She glances at the clock.", line: "I’ll need to head out soon. Was there anything else you wanted to ask?" },
];

const setup = document.querySelector("#setup-screen");
const assessment = document.querySelector("#assessment-screen");
const result = document.querySelector("#result-screen");
const setupForm = document.querySelector("#setup-form");
const startButton = document.querySelector("#start-test");
const startLabel = document.querySelector("#start-label");
const setupStatus = document.querySelector("#setup-status");
const scenarioTitle = document.querySelector("#scenario-title");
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

function startRound(minutes, mode) {
  const seconds = minutes * 60;
  round = {
    mode,
    seconds,
    deadline: Date.now() + seconds * 1000,
    phase: "playing",
    transcript: [],
  };
  const current = round;
  roundMode.textContent = mode === "ai" ? "AI assessment" : "Scripted practice";
  finishButton.textContent = mode === "ai" ? "Finish test" : "Finish practice";
  roundStatus.textContent = mode === "ai" ? "Send at least three replies for a score." : "";
  input.readOnly = false;
  sendButton.disabled = false;
  input.setCustomValidity("");
  form.reset();
  log.replaceChildren();
  show(assessment);
  appendMessage(current, opening);
  tick(current);
  current.timer = setInterval(() => tick(current), 500);
  scenarioTitle.focus();
}

setupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const minutes = Number(new FormData(setupForm).get("minutes"));
  if (!durations.has(minutes) || startButton.disabled || round) return;
  startRound(minutes, apiReady ? "ai" : "practice");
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
  if (current.mode === "practice") {
    const index = (playerReplies(current) - 1) % practiceReplies.length;
    appendMessage(current, { speaker: "Maya", ...practiceReplies[index] });
    input.value = "";
    input.focus();
    return;
  }

  const request = new AbortController();
  current.replyRequest = request;
  input.readOnly = true;
  sendButton.disabled = true;
  roundStatus.textContent = "Maya is replying…";

  try {
    const reply = await getReply(current.transcript, timeLeft(current), request.signal);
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
    roundStatus.textContent = "Maya’s reply didn’t come through. You can send your answer again.";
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
  resultTime.textContent = formatTime(current.timeUsed) + " of " + formatTime(current.seconds) + " used";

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
  resultTitle.textContent = "Your SocialElo score";
  resultStatus.textContent = "Reviewing your replies…";
  retryRating.hidden = true;

  try {
    const scored = await getRating(current.transcript, current.timeUsed, current.seconds, request.signal);
    if (current !== round) return;
    const total = scored.scores.reduce((sum, score) => sum + score, 0);
    ratingValue.textContent = total;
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
