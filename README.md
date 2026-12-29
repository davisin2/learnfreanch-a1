# learnfreanch-a1

A React (Vite) website for French A1 course notes: 44 lessons arranged from **Easy → Medium → Hard**,
with DELF A1-style quizzes, a mock DELF A1 exam, progress tracking, search and dark mode.

📍 Live site: https://davisin2.github.io/learnfreanch-a1/
🗺️ Course roadmap & reference: [ROADMAP.md](./ROADMAP.md)

## Run locally

```bash
npm install
npm run dev
```

## How the content works

The lessons come from the Word and PowerPoint files in the `French_A1` folder, which sits next to this repo.

| Path | What it is |
|---|---|
| `scripts/roadmap.mjs` | Lesson order, levels, modules and which source files make up each lesson |
| `scripts/slide-notes.mjs` | Text taken from the PowerPoint decks |
| `scripts/build-content.mjs` | Converts the `.docx` files to HTML and regenerates `ROADMAP.md` |
| `src/content/`, `public/lesson-images/` | Generated output (committed) |

To update the content:

```bash
npm run content                                  # reads ../French_A1
FRENCH_A1_DIR=/path/to/French_A1 npm run content # or another location
```

Commit the generated files. The GitHub Actions build doesn't have access to `French_A1`.

## Quizzes

Each lesson has a hand-written quiz in `src/quizzes/<lesson-id>.json`. See [src/quizzes/README.md](./src/quizzes/README.md) for the format.

```bash
npm run check:quizzes   # validate every quiz (also runs as part of npm run build)
```

## Build

```bash
npm run build     # outputs to dist/
npm run preview   # serves the production build locally
```

## Deploy to GitHub Pages

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and publishes the site.
One-time setup: in the repo go to **Settings → Pages → Source** and select **GitHub Actions**.
