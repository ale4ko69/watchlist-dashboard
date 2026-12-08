# Watchlist Dashboard

A dashboard for a small investment group's coordinator. It is designed to compare members' watchlists, see which instruments they share, and track what changed after an import. Demo data uses fictional members and instruments.

## Local setup

Use Node.js 24 and npm 11. From the repository root:

```sh
npm ci
npm run dev
```

Open [the React app](http://127.0.0.1:5173). The [API health endpoint](http://127.0.0.1:3000/api/health) should return `{"status":"ok"}`. Set the `PORT` environment variable to change the API port. The webpack development server proxies `/api` to the same port.

## Build and test

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm test` runs UI component tests and API integration tests. Playwright starts the production server on port 3100 and checks the built web app and API from the same origin. To serve the production build yourself, run `npm start` after `npm run build`.

Set `TRUST_PROXY=1` only when the server is behind one trusted reverse proxy that replaces forwarded headers. This allows secure session cookies when HTTPS terminates at that proxy.

[Architecture](docs/architecture.md) · [Implementation issues](docs/issues/README.md) · [Codex Evidence Pack](docs/codex-evidence-pack.md)
