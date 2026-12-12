const apiBase = new URL("./api/", document.baseURI);

export async function hasAssessmentAPI() {
  try {
    const response = await fetch(new URL("status", apiBase), {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return response.ok && (await response.json()).available === true;
  } catch {
    return false;
  }
}

async function request(path, body, signal) {
  const response = await fetch(new URL(path, apiBase), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok) throw new Error("The assessment API is unavailable.");
  return response.json();
}

export function getReply({ transcript, scenario, seconds: timeLimit }, secondsRemaining, signal) {
  const turns = transcript.length <= 24
    ? transcript
    : [...transcript.slice(0, 4), ...transcript.slice(-20)];
  return request("reply", { scenarioId: scenario.id, secondsRemaining, timeLimit, transcript: turns }, signal);
}

function ratingSample(transcript) {
  const exchanges = [];
  let counterpart;
  for (const entry of transcript) {
    if (entry.speaker !== "You") {
      counterpart = entry;
    } else {
      exchanges.push({ counterpart, participant: entry });
    }
  }

  // Sample across long rounds to keep both early and late exchanges.
  const limit = 12;
  if (exchanges.length <= limit) return exchanges;
  return Array.from({ length: limit }, (_, index) => {
    return exchanges[Math.round(index * (exchanges.length - 1) / (limit - 1))];
  });
}

export function getRating({ transcript, scenario, timeUsed, seconds: timeLimit }, signal) {
  return request("rating", {
    scenarioId: scenario.id,
    timeUsed,
    timeLimit,
    exchanges: ratingSample(transcript),
  }, signal);
}
