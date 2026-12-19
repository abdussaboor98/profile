# Abdus Saboor — Portfolio

A personal React portfolio with a forest-green and sage palette, concise project entries, and self-hosted Manrope.

## Run locally

Use Node.js **22.19 or newer** (`nvm use` selects Node 22).

```sh
npm ci
npm run dev
```

Open http://localhost:4321. Development and preview bind to loopback by default.

```sh
npm run build
npx playwright install firefox
npm test
npm run preview
```

`build/` is the static deployment artifact. No deployment is configured. Only deploy `build/`, never the repository root, which holds private references and retained legacy files.

## Update content

- `app/portfolio.js`: biography, experience, education, contacts, and all eleven projects. Projects contain `id`, `group`, `title`, `summary`, `tags`, `status`, and optional `contribution`/`links`.
- `app/App.jsx`: shared components and homepage sections. `app/styles.css`: visual system and responsive styles.
- `public/images/logo.svg` is the original AS mark from `dist/img/logo.svg`. The header displays it in green. The Jisr gallery uses the five `public/images/jisr-*.webp` files and the `screenshots` entries in `app/portfolio.js`.
- The contact links use local [Bootstrap Icons](https://github.com/twbs/icons/tree/v1.13.1) SVGs. The MIT license is in `public/icons/LICENSE.txt`.
- `profile.portrait` is currently `null`. The previous photo and its provenance are archived in `assets/archived/`, outside the Vite public directory. To enable a new portrait, put the approved image and its provenance sidecar in `public/images/` and set `profile.portrait` to its URL, such as `/images/portrait.webp`.

Consult PROFILE.md before changing facts and DESIGN.md before changing appearance. Keep summaries to 25–45 words and tags to four to six supported technologies/skills. Do not infer a personal contribution from a project's methods. Preserve TACIT's publication in the ICCAI 2026 proceedings and the limited role on circuit sizing.

## Routes and build

Vite uses `app/index.html`, not the retained root `index.html`. Output remains `build/`; tracked `dist/` is legacy material. The post-build script generates static redirects from `/projects/tacit/`, `/projects/tinyml/`, and `/projects/sign-language/` to corresponding `/#project-*` anchors. No client router or server rewrites are needed. The React page requires JavaScript; its fallback supplies a working contact email.

## Verification

`npm test` serves only `build/` on a temporary loopback server. It checks all projects, content boundaries, the AS logo, the configured portrait state, local assets, old URLs and their scroll positions, keyboard focus, menu behavior, and reduced motion in headless Firefox. Layout checks cover widths from 320 to 1440 pixels, the landscape menu, navigation on tall screens, and 200% text size. The test closes the server and browser afterward. An existing compatible Playwright Firefox can be supplied using `BROWSER_EXECUTABLE_PATH`.

Set `CAPTURE_REVIEW=1` to capture desktop/mobile screenshots under `.impeccable/review/` (ignored by Git). The production tests and screenshots validate the implementation, not scientific results. Run `git diff --check` before submission.

## Boundaries and assets

Link to the published TACIT paper on ACM Digital Library. Keep PDFs, résumé, university email, and unfinished audio demos off the site. Thesis copy stays broad; deployment is separate.

The portrait originates from owner-supplied `dist/img/abdussaboor.jpg`. The five Jisr images come from owner-supplied screenshots in `references/arsl_app/`. Their WebP derivatives have provenance sidecars. No generated imagery was introduced. Manrope is self-hosted through Fontsource, with its license retained. The old source and vendored legacy libraries are unchanged.
