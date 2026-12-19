---
name: Abdus Saboor — Person-First Portfolio
description: A React portfolio with light and dark themes introducing Abdus, his software engineering experience, and his applied machine learning research.
colors:
  paper: "#FAFCF9"
  sage: "#EFF5EC"
  ink: "#202B23"
  muted: "#526255"
  green: "#166534"
  forest: "#14532D"
  tag: "#E3EFDE"
  line: "#D4E1CF"
  control-line: "#799471"
  on-green: "#FFFFFF"
typography:
  display:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "clamp(2.7rem, 5vw, 4.5rem)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  headline:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "clamp(2rem, 3.1vw, 2.75rem)"
    fontWeight: 750
    lineHeight: 1.2
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "1.22rem"
    fontWeight: 750
    lineHeight: 1.45
    letterSpacing: "-0.02em"
  lead:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "clamp(1.15rem, 1.7vw, 1.45rem)"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.75
  navigation:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 650
    lineHeight: 1.75
  button:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "0.88rem"
    fontWeight: 700
    lineHeight: 1.75
  utility:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 700
    lineHeight: 1.75
  label:
    fontFamily: "Manrope Variable, sans-serif"
    fontSize: "0.76rem"
    fontWeight: 600
    lineHeight: 1.6
rounded:
  tag: "5px"
  menu: "6px"
  button: "8px"
  panel: "12px"
  portrait: "90px 90px 16px 16px"
spacing:
  page-gutter: "48px"
  section: "84px"
  panel: "29px"
  content: "24px"
  control-y: "12px"
  control-x: "20px"
  hero-gap: "80px"
components:
  navigation:
    typography: "{typography.navigation}"
    height: "88px"
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "{colors.on-green}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "{spacing.control-y} {spacing.control-x}"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.green}"
    typography: "{typography.button}"
    rounded: "{rounded.button}"
    padding: "{spacing.control-y} {spacing.control-x}"
    height: "48px"
  tag:
    backgroundColor: "{colors.tag}"
    textColor: "{colors.forest}"
    typography: "{typography.label}"
    rounded: "{rounded.tag}"
    padding: "4px 10px"
  portrait-frame:
    width: "204px"
    height: "240px"
    rounded: "{rounded.portrait}"
  project-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "{spacing.panel}"
---

# Design System: Abdus Saboor — Person-First Portfolio

## Overview

**Creative North Star: "The Person-First Green Portfolio"**

This portfolio introduces Abdus and gives his industry experience and applied research equal space. Both themes use green for the original AS logo, actions, active destinations, and status. Manrope carries the typography throughout.

The homepage uses explicit section names, a clean career timeline, and compact project panels. A sticky header, normal document scrolling, and short action paths keep contact easy to find. The supplied portrait and Jisr screenshot remain real portfolio assets with their provenance sidecars; the implementation does not introduce speculative visual assets or generated imagery.

**Key Characteristics:**

- Soft white and sage surfaces in light mode, with charcoal surfaces and lighter green accents in dark mode.
- Manrope Variable used consistently for greeting, headings, body copy, metadata, and controls.
- Lightly bordered project panels and a vertical experience timeline support quick scanning.
- The portrait is hidden pending a replacement. The layout reserves no space for it.

## Colors

The front matter records the light palette. Both themes use the same CSS variables in `src/styles/base.css`. The dark palette changes their values when the document has `data-theme="dark"`. The Jisr images have transparent backgrounds so the gallery surface shows between the phones. Preserve the face blurs in the upload and glossary images, including the video thumbnails.

| CSS variable | Light | Dark | Role |
| --- | --- | --- | --- |
| `--paper` | `#FAFCF9` | `#181818` | Page, header, project panels and browser theme color |
| `--sage` | `#EFF5EC` | `#202020` | Experience, software projects, contact, gallery stage and control hover backgrounds |
| `--ink` | `#202B23` | `#EDEDED` | Primary text and footer emphasis |
| `--muted` | `#526255` | `#BCBCBC` | Supporting copy, dates, captions and metadata |
| `--green` | `#166534` | `#84D69B` | Actions, links, active navigation, status, focus rings and portrait frame |
| `--forest` | `#14532D` | `#AFE9BC` | Hover accents, skip link background and tag text |
| `--on-green` | `#FFFFFF` | `#102616` | Text on the primary button, skip link and text selection |
| `--tag` | `#E3EFDE` | `#2B2B2B` | Tag background and tap highlight |
| `--line` | `#D4E1CF` | `#383838` | Panel borders, timeline and dividers |
| `--control-line` | `#799471` | `#777777` | Secondary button and menu borders, scrollbar thumb |

## Typography

**Display Font:** Manrope Variable (with sans-serif fallback)

**Body Font:** Manrope Variable (with sans-serif fallback)

**Label Font:** Manrope Variable (with sans-serif fallback)

**Character:** A single self-hosted sans family keeps the portfolio approachable and coherent. Weight, size, tracking, and line height create the hierarchy that an earlier multi-family editorial system supplied.

### Hierarchy

- **Display** (800, `clamp(2.7rem, 5vw, 4.5rem)`, 1.1): The large two-line greeting in the first viewport.
- **Headline** (750, `clamp(2rem, 3.1vw, 2.75rem)`, 1.2): Section headings such as Experience, Education, and Let’s connect.
- **Title** (750, `1.22rem`, 1.45): Organization, education, and project titles.
- **Lead** (400, `clamp(1.15rem, 1.7vw, 1.45rem)`, 1.6): The short career framing beneath the greeting.
- **Body** (400, `16px`, 1.75): Default copy and longer experience descriptions.
- **Navigation** (650, `0.82rem`, 1.75): Sticky header destinations on wide screens.
- **Button** (700, `0.88rem`, 1.75): Hero actions; reduces to `0.82rem` at 640px.
- **Utility** (700, `0.85rem`, 1.75) applies to project action links.
- **Project copy** (400, `0.94rem`, 1.8): Summaries; reduces to `0.9rem` at 640px.
- **Label** (600, `0.76rem`, 1.6) applies to technology tags. Project status uses `0.82rem` with a line height of 1.65.

**The Single Voice Rule.** Keep Manrope throughout the surface; distinguish roles with the observed weight, size, line-height, and tracking values.

## Layout

The page uses a centered frame of `min(1120px, calc(100% - 96px))`, giving 48px side gutters until the maximum width is reached. The sticky header has an 88px minimum height and a one-pixel bottom rule. The introduction uses a 1.05fr/1fr split with an 80px gap and 78px block padding. The left column places location and availability below the action buttons. The right column pairs the software engineering and applied research summaries with one sage rule between them. Section bands use 84px block padding.

Experience uses a 226px date column, a flexible content column, and a 42px gap. Research and software work use two equal project columns with a 22px gap. Full research titles wrap naturally. TACIT spans the first research row with the publication and authorship under the title. The Jisr thumbnail opens a captioned gallery with zoom, previous and next controls, and keyboard navigation. Education uses two columns with a 48px gap. Contact uses a 1.1fr/1fr split with a 70px gap.

Breakpoints scale with the browser’s default text size. At 68.75em (normally 1100px) the frame gutter becomes 32px and major gaps compress. At 56.25em (900px) the header has a minimum height of 76px and switches to a menu button. The two summaries sit side by side below the greeting, sections use 64px block padding, and contact becomes one column. At 40em (640px) the frame gutter becomes 20px, the summaries and project/education grids become one column, sections use 48px block padding, and the footer wraps.

## Elevation & Depth

The page uses alternating backgrounds, one-pixel rules and lightly bordered project panels. Hover changes color or background on controls, while focus uses a visible green outline.

Only the open screenshot gallery casts a shadow. The shadow is dark in light mode and light in both dark palettes. A 7px blur softens the page behind the dialog while the screenshot, caption and controls stay sharp.

**The Layered Paper Rule.** Establish separation with paper, sage, borders, and alignment before introducing any shadow or decorative depth.

## Shapes

Controls use gently rounded rectangles: buttons are 8px, the mobile menu is 6px, tags are 5px, and project panels are 12px. The portrait has a distinctive clipped silhouette with `90px 90px 16px 16px` corners on desktop and `40px 40px 8px 8px` on mobile. Timeline markers and the location marker are circular. Borders remain one pixel in the sage rule color.

Focus-visible states use a 3px green outline with a 5px offset. Set `scroll-padding-top` once on the document for both sections and project targets. Allow the header height plus 24px on desktop or 20px with the compact header.

## Components

### Buttons

- **Shape:** Inline-flex controls with an 8px radius, 48px minimum height, and `12px 20px` padding.
- **Get in touch** comes first. It pairs `--green` with `--on-green` text and transitions to `--forest` over 180ms on hover.
- **View experience** leads to the most recent position. It uses green text on paper with a one-pixel control border and a sage hover fill.
- Project, contact, social, and footer links have a minimum height of 44px.
- **Focus:** A 3px green outline with a 5px offset, shared by all focusable controls.

### Chips

- Technology and skill tags use `--tag` with `--forest` text, 5px corners, `4px 10px` padding, and 0.76rem Manrope.
- **State:** Tags are informational labels; there is no selected/unselected filter state.

### Cards / Containers

- **Corner Style:** Project panels use 12px corners; education entries use a top rule without an enclosing card.
- Project panels use the paper background. Experience, software projects and contact use sage.
- **Shadow Strategy:** No shadow at rest or on hover; tonal fields and borders provide depth.
- **Border:** One-pixel sage border around project panels and one-pixel top rules on education entries.
- **Internal Padding:** Project panels use 29px on wide screens, 24px at 900px, and 23px at 640px.

### Inputs / Fields

There are no form inputs in the shipped homepage. Contact is handled by ordinary email, phone, and social anchors.

### Navigation

The sticky header uses a paper background and a bottom rule. The 46px AS logo links to About. A CSS mask displays the original SVG in the theme’s green accent. Desktop destinations use muted sage, 0.82rem, 650 weight, and a 26px gap. Hover and the current location use green with a two-pixel underline. The compact menu opens below the header, uses two columns on short landscape screens, and scrolls within the available height. Escape, outside pointer input, moving focus outside the header, and link activation close it.

### Theme toggle

The 44 × 44px theme button sits to the right of Contact in the full header. It has a one-pixel control border and 6px corners. In the compact header it sits before Menu without a border. Its 22px moon offers dark mode and its sun offers light mode. The accessible name stays “Dark mode” and `aria-pressed` reflects whether dark mode is active. The button uses the standard focus ring and a sage hover background.

The page follows the browser’s color scheme until the visitor chooses a theme. It saves that choice as `light` or `dark` under `portfolio-theme` in local storage and synchronizes open tabs. Clearing the saved choice restores automatic switching. If storage is unavailable, the choice lasts for the current page. The script in `index.html` sets the initial theme before React loads.

In dark mode, holding the button or holding Space while it has focus for one second switches between charcoal and the original green palette. The green override applies only to the current page. Reloading or switching to light mode clears it. A long press in light mode does nothing.

### Optional Portrait Frame

The supplied portrait is 204px by 240px on wide screens, with the clipped silhouette and a one-pixel green offset frame. On fine hover pointers, the frame follows the pointer by at most 5px per axis and returns on pointer leave. Touch pointers, coarse pointers, and reduced-motion preferences keep the frame static. The mobile portrait is 88px by 104px with the smaller clipped radius.

## Do's and Don'ts

### Do:

- **Do** use the paper/sage/forest palette and the exact Manrope roles recorded here.
- **Do** keep About, Experience, Research, Software, Education, and Contact plainly named and easy to reach.
- **Do** use compact, lightly bordered project panels with supported tags and factual status/contribution wording.
- **Do** preserve the 1100px, 900px, and 640px responsive translations, normal scrolling, visible focus, and reduced-motion behavior.
- **Do** retain the supplied portrait and Jisr raster assets with their provenance sidecars when changing imagery.

### Don't:

- **Don't** reintroduce the superseded color system, serif display typography, page-specific route architecture, speculative visual assets, or a different runtime and interaction model.
- **Don't** turn the project sequence into a shadow-heavy or highly ornamental card system.
- **Don't** make the portrait pointer offset active for touch or reduced-motion users.
- **Don't** add generated imagery, private PDFs, or unsupported project claims to the visual system.
