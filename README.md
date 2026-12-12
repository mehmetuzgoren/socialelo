# SocialElo

SocialElo is a timed, written conversation assessment. Each 5-, 20-, or 40-minute test draws a random scenario from one of three difficulty levels. You’ll see all five scenarios at your level before any repeats.

Your last completed score in this browser sets the next difficulty. You start at Standard, move to Advanced at 115, and reach Expert at 130. Practice rounds and unfinished tests don’t affect the score. The browser saves the score and the IDs of scenarios you’ve seen.

A separate model request scores how well you read subtext, listen, respond, and adapt. The raw rubric midpoint of 50 maps to a reference score of 100. An assumed standard deviation of 15 points maps scores to estimated percentiles using a normal distribution. The difficulty thresholds and reference scale are provisional pending pilot data.

## Local preview

```sh
node --env-file-if-exists=.env server.mjs
```

Open [the local preview](http://127.0.0.1:8000). Set `OPENAI_API_KEY` in the server environment or local `.env` for AI replies and scoring. Both requests use GPT-6.3 Astra with low reasoning effort by default. Scripted practice is available without a key.

For a Responses-compatible endpoint, set `SOCIALELO_RESPONSES_URL` and `SOCIALELO_MODEL_API_KEY` on the server. Both model names are configurable via `SOCIALELO_CHAT_MODEL` and `SOCIALELO_RATING_MODEL`. The backend sends the relevant turns to the provider for each request.

## Hosting

GitHub Pages publishes `docs/` from `main` at [socialelo.com](https://socialelo.com) and serves scripted practice.

For an AI preview, connect the repository to Cloudflare Pages with the `dev` branch, `docs` as the output directory, and no build command. Pages Functions serves the API on the same origin. Restrict access to the pilot deployment before adding `OPENAI_API_KEY` as a secret in its environment.
