# learnfreanch-a1

A sample React (Vite) app with French A1 vocabulary flashcards.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # serves the production build locally
```

## Deploy to GitHub Pages

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and publishes the app.
One-time setup: in the repo go to **Settings → Pages → Source** and select **GitHub Actions**.

The site will be available at `https://davisin2.github.io/learnfreanch-a1/`.
