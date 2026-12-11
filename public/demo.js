const scenes = [
  {
    time: "12:57",
    clock: "12:57 PM",
    reply: "They tried a few things that didn’t stick. I’m curious what actually helped on your side.",
  },
  {
    time: "12:59",
    clock: "12:59 PM",
    reply: "I’ve got about a minute before my next meeting. Was there anything else you wanted to ask?",
  },
  {
    time: "13:00",
    clock: "1:00 PM",
    reply: "That’s my cue. It was good to meet you.",
  },
];

const log = document.querySelector("#conversation");
const form = document.querySelector("#reply-form");
const input = document.querySelector("#your-reply");
const time = document.querySelector("#scene-time");
const ending = document.querySelector("#round-end");
const restart = document.querySelector("#reset-round");
const opening = log.firstElementChild;
const initialTime = { time: time.dateTime, clock: time.textContent };
let turn = 0;

function advanceClock(scene) {
  time.dateTime = scene.time;
  time.textContent = scene.clock;
}

function addMessage(speaker, text, player = false) {
  const message = document.createElement("article");
  const heading = document.createElement("h3");
  const body = document.createElement("p");

  message.className = player ? "message player" : "message";
  heading.textContent = speaker;
  body.textContent = text;
  message.append(heading, body);
  log.append(message);
}

input.addEventListener("input", () => input.setCustomValidity(""));

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const reply = input.value.trim();
  if (!reply) {
    input.setCustomValidity("Enter a reply.");
    input.reportValidity();
    return;
  }

  const scene = scenes[turn];
  addMessage("You", reply, true);
  addMessage("Maya", scene.reply);
  advanceClock(scene);
  input.value = "";
  turn += 1;
  log.scrollTop = log.scrollHeight;

  if (turn === scenes.length) {
    form.hidden = true;
    ending.hidden = false;
    restart.focus();
  } else {
    input.focus();
  }
});

restart.addEventListener("click", () => {
  turn = 0;
  log.replaceChildren(opening);
  advanceClock(initialTime);
  form.reset();
  ending.hidden = true;
  form.hidden = false;
  input.focus();
});

form.hidden = false;
