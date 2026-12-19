# Abdus Saboor — Portfolio

A single React homepage built with Vite and plain CSS. Start with [src/App.jsx](src/App.jsx) to see the sections in page order. Edit [src/portfolio.js](src/portfolio.js) to update the content.

## Run locally

Use Node.js 22.19 or newer. If you use nvm, run `nvm use` to select Node 22.

```sh
npm ci
npm run dev
```

Open [the local site](http://127.0.0.1:4321/). Development and production preview share port 4321, so stop one before starting the other.

## Where to make changes

| Task | File or folder |
| --- | --- |
| Update biography, roles, projects, education, links or gallery captions | [src/portfolio.js](src/portfolio.js) |
| Change section order or support an older bookmark | [src/App.jsx](src/App.jsx) |
| Edit About, Experience, Projects, Education or Contact | [src/sections/](src/sections/) |
| Change the header, footer, screenshot viewer, portrait, tags or arrows | [src/components/](src/components/) |
| Change colors, typography or shared spacing | [src/styles/base.css](src/styles/base.css) |
| Adjust one section and its responsive rules | The matching file in [src/styles/](src/styles/), imported by [index.css](src/styles/index.css) |
| Update metadata, icons or the email fallback | [index.html](index.html) and [public/](public/) |
| Review the React entry point or the build configuration | [src/main.jsx](src/main.jsx) and [vite.config.js](vite.config.js) |
| Maintain old project URLs | [scripts/redirects.mjs](scripts/redirects.mjs) |
| Check published files, content, interactions and layouts | [tests/](tests/), starting with [check-build.mjs](tests/check-build.mjs) |

### Content and images

Check [PROFILE.md](PROFILE.md) for confirmed facts, [PRODUCT.md](PRODUCT.md) for scope and [DESIGN.md](DESIGN.md) for appearance. Keep project IDs stable because they form public URLs. The `group` field places a project in research or software, and `featured` makes a project span the grid. Use a 25–45 word summary, four to six supported tags and accurate status and contribution wording.

Vite copies everything in `public/` into the build. Put approved images in `public/images/` and their matching provenance records in `assets/provenance/`. Keep research documents, source screenshots and the résumé in the ignored `references/` folder. The site works without this folder.

The previous portrait and its provenance remain in `assets/archived/`. Leave `profile.portrait` set to `null` until a replacement is approved. Then add the new image and provenance as described above and set the URL, for example `/images/portrait.webp`.

The AS logo and browser icons come from the original portfolio. The five Jisr images come from owner-supplied screenshots. [Bootstrap Icons](https://github.com/twbs/icons/tree/v1.13.1) and self-hosted Manrope retain their [icon](public/icons/LICENSE.txt) and [font](public/manrope-LICENSE.txt) licenses.

## Build and verify

Install Firefox once with `npx playwright install firefox` or set `BROWSER_EXECUTABLE_PATH` to a Playwright-compatible Firefox.

```sh
npm run build
npm test
git diff --check
npm run preview
```

The tests serve `build/` on a temporary loopback port. They cover all eleven projects, content and asset boundaries, keyboard navigation, the career timeline, gallery, redirects, reduced motion and layouts from 320 to 1440 pixels. Run `CAPTURE_REVIEW=1 npm test` for desktop and mobile screenshots in the ignored `.impeccable/review/` folder.

**Publish only `build/`.** It contains the static site and three redirect pages. There is no deployment hook, backend or client router. The homepage uses JavaScript and provides an email link when scripting is disabled.

## Existing links and history

The build redirects `/projects/tacit/`, `/projects/tinyml/` and `/projects/sign-language/` to their respective `/#project-…` anchors. The homepage also handles bookmarks from the original fullPage.js site.

| Original bookmark | Current section |
| --- | --- |
| `#about`, `#contact` | Unchanged |
| `#journey`, `#skills`, `#highlights` | `#experience` |
| `#projects` | `#software`, which contains all four original projects |
| `#academics` | `#education` |

The previous homepage and its vendored libraries are preserved in Git at `61a1f9b`. Use `git show 61a1f9b:index.html` to inspect the original page or `git ls-tree -r --name-only 61a1f9b dist/` to find its assets.
