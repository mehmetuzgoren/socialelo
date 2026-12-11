# SocialElo

SocialElo is a prototype for practicing open-ended social situations. The first scenario is a text conversation with an investor who has to leave at 1 p.m. The replies are scripted, and the conversation lives in the current browser tab.

## Local preview

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory public
```

Open [localhost:8000](http://localhost:8000). Edit `public/index.html` and `public/styles.css` for the page, or `public/demo.js` for the sample conversation.

## Hosting

Cloudflare Workers Builds serves the `public/` directory as static assets. Use `dev` for preview deployments and `main` for [socialelo.com](https://socialelo.com).
