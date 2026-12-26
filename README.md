# allam-dev.github.io

Personal portfolio of **Abdulrahman Allam** — Full-Stack & Flutter Engineer.

Built with **Vite**, **TypeScript**, and modular CSS for fast load times, responsive layouts, and simple maintenance.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Editing Projects

All portfolio projects live in [`src/data/projects.json`](src/data/projects.json).

To add or edit a project:
1. Place its cover image in `public/images/` (recommended: WebP, ~1200px wide).
2. Add or update the entry in `src/data/projects.json` matching the schema in `src/types/project.ts`:
   - `id`: unique kebab-case identifier
   - `name`: display title
   - `category`: short domain label (e.g. `Medical EdTech`)
   - `platform`: platform summary (e.g. `iOS · Android`, `Web · B2B Platform`)
   - `summary`: concise 1–2 sentence overview
   - `highlights`: 2–3 short engineering highlights
   - `image`: path under `public/` (e.g. `/images/my-project.webp`)
   - `links`: optional `googlePlay`, `appStore`, `website`, `video`
3. Run `npm run build` to verify TypeScript and asset integrity.

## Editing Profile, Hook & Skills

Update [`src/data/profile.ts`](src/data/profile.ts) to adjust hero copy, contact links, or skill groups.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds `dist/` and deploys automatically to GitHub Pages.
Ensure **Settings → Pages → Build and deployment → Source** is set to **GitHub Actions** in the repository settings.
