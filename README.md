# SocialElo

SocialElo is a timed conversation assessment. The 5-minute round starts with a close friend asking whether you trust them completely. The 20-minute round asks you to take a side in a group dispute. The 40-minute round puts a colleague’s confidence at odds with a deadline commitment.

A separate model request scores replies on reading cues, listening, responding, and adapting. The raw rubric midpoint of 50 maps to a reference score of 100. An assumed standard deviation of 15 points maps scores to estimated percentiles using a normal distribution. Pilot data is needed to calibrate the reference scale.

## Local preview

```sh
node --env-file-if-exists=.env server.mjs
```

Open [the local preview](http://127.0.0.1:8000). Set `OPENAI_API_KEY` in the server environment or local `.env` for AI replies and scoring. Both requests use GPT-6.3 Astra with low reasoning effort by default. Scripted practice is available without a key.

For a Responses-compatible endpoint, set `SOCIALELO_RESPONSES_URL` and `SOCIALELO_MODEL_API_KEY` on the server. Both model names are configurable via `SOCIALELO_CHAT_MODEL` and `SOCIALELO_RATING_MODEL`. The backend sends the relevant turns to the provider for each request.

## Hosting

GitHub Pages publishes `docs/` from `main` at [socialelo.com](https://socialelo.com) and serves scripted practice.

For an AI preview, connect the repository to Cloudflare Pages with the `dev` branch, `docs` as the output directory, and no build command. Pages Functions serves the API on the same origin. Restrict access to the pilot deployment before adding `OPENAI_API_KEY` as a secret in its environment.
