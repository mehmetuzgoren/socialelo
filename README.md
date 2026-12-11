# SocialElo

SocialElo is a prototype for practicing open-ended social situations. The first scenario is a text conversation with an investor who has to leave at 1 p.m. The replies are scripted, and the conversation lives in the current browser tab.

## Local preview

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://localhost:8000). Edit `docs/index.html` and `docs/styles.css` for the page, or `docs/demo.js` for the sample conversation.

## Hosting

GitHub Pages publishes `docs/` from `main`. Cloudflare manages DNS for [socialelo.com](https://socialelo.com). To update the site, open a pull request into `dev`, then promote the reviewed change to `main`.
