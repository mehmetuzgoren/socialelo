# SocialElo

SocialElo is a timed conversation assessment. Choose 10, 20, or 30 minutes to talk with Maya, an investor with another appointment. A separate model request scores replies on reading cues, listening, responding, and adapting over time. The score is a provisional assessment of that round.

## Local preview

```sh
node --env-file-if-exists=.env server.mjs
```

Open [the local preview](http://127.0.0.1:8000). Set `OPENAI_API_KEY` in the server environment or local `.env` for AI replies and scoring. The default model is GPT-6.2 Sol with low reasoning effort for replies and medium for scoring. Without a key, the same timed flow offers scripted practice.

For a Responses-compatible endpoint, set `SOCIALELO_RESPONSES_URL` and `SOCIALELO_MODEL_API_KEY` on the server. Both model names are configurable via `SOCIALELO_CHAT_MODEL` and `SOCIALELO_RATING_MODEL`. The backend sends the relevant turns to the provider for each request.

## Hosting

GitHub Pages publishes `docs/` from `main`. Cloudflare manages DNS for [socialelo.com](https://socialelo.com). GitHub Pages can serve the scripted practice flow. The AI test requires a server runtime serving `/api/` on the same origin. The included Node server is the local preview and listens on loopback.
