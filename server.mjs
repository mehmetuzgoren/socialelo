import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { assessmentAPI } from "./api/assessment.mjs";

const host = "127.0.0.1";
const port = Number(process.env.SOCIALELO_PORT ?? 8000);
const config = {
  apiKey: process.env.SOCIALELO_MODEL_API_KEY || process.env.OPENAI_API_KEY,
  url: process.env.SOCIALELO_RESPONSES_URL || "https://api.openai.com/v1/responses",
  chatModel: process.env.SOCIALELO_CHAT_MODEL || "gpt-6.2-sol",
  ratingModel: process.env.SOCIALELO_RATING_MODEL || "gpt-6.2-sol",
};
const assets = new Map([
  ["/", ["index.html", "text/html"]],
  ["/index.html", ["index.html", "text/html"]],
  ["/styles.css", ["styles.css", "text/css"]],
  ["/assessment.js", ["assessment.js", "text/javascript"]],
  ["/assessment-api.js", ["assessment-api.js", "text/javascript"]],
  ["/scenarios.js", ["scenarios.js", "text/javascript"]],
]);

async function handle(request) {
  const path = new URL(request.url).pathname;
  if (path.startsWith("/api/")) return assessmentAPI(request, config);

  const asset = assets.get(path);
  if (!asset || !["GET", "HEAD"].includes(request.method)) return new Response("Not found.", { status: 404 });
  const [filename, type] = asset;
  const file = await readFile(new URL("./docs/" + filename, import.meta.url));
  return new Response(request.method === "HEAD" ? null : file, {
    headers: { "Content-Type": type + "; charset=utf-8", "Cache-Control": "no-cache" },
  });
}

const server = createServer(async (incoming, outgoing) => {
  const origin = "http://" + incoming.headers.host;
  const localPort = server.address().port;
  const localOrigins = ["http://" + host + ":" + localPort, "http://localhost:" + localPort];
  if (!localOrigins.includes(origin)
    || (incoming.headers.origin && incoming.headers.origin !== origin)) {
    outgoing.writeHead(403).end();
    return;
  }

  const controller = new AbortController();
  outgoing.once("close", () => controller.abort());
  const options = { method: incoming.method, headers: incoming.headers, signal: controller.signal };
  if (incoming.method !== "GET" && incoming.method !== "HEAD") {
    options.body = Readable.toWeb(incoming);
    options.duplex = "half";
  }

  try {
    const response = await handle(new Request(new URL(incoming.url, origin), options));
    if (controller.signal.aborted) return;
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    if (!outgoing.headersSent) outgoing.writeHead(500);
    outgoing.end();
  }
});

server.listen(port, host, () => {
  console.log("SocialElo preview at http://" + host + ":" + server.address().port);
});
