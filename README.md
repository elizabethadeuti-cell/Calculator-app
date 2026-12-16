# Calculator

<<<<<<< HEAD
A responsive calculator built with React, JavaScript, and Tailwind CSS.

## Run locally

=======
A responsive calculator built with React, JavaScript, Vite, and Tailwind CSS. It supports basic arithmetic, chained percentages, an optional hidden scientific panel, keyboard input, light and dark themes, and a history saved in the browser.

Open the **SCI Scientific** control to use square roots, powers, factorials, constants, trigonometric and inverse trigonometric functions, logarithms, angle mode, and parentheses. Trigonometric calculations use radians by default; the panel's RAD/DEG key changes the active mode.

Integer results beyond JavaScript's safe integer range are reported as a precision limit instead of being displayed as a rounded value. Fractional results are rounded to 15 significant digits; values too small for JavaScript numbers are reported as underflow.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

From this folder, install dependencies and start the development server:

>>>>>>> 8a9fbd8 (initial commit)
```bash
npm install
npm run dev
```

<<<<<<< HEAD
Open the URL printed by Vite, usually `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```
=======
Open the local URL printed by Vite, usually `http://localhost:5173`.

## Checks

```bash
npm test
npm run lint
npm run build
```

`npm test` runs the calculator's expression and formatting checks. `npm run build` writes the production site to `dist/`.

## Deploy

Build the app with `npm run build`, then publish the contents of `dist/` with a static hosting provider such as Cloudflare Pages, Netlify, or GitHub Pages. Configure the provider to use this folder as the project root and `dist` as the build output directory. For a site hosted below a URL path rather than at the domain root, configure Vite's `base` option in `vite.config.js` to match that path before building.
>>>>>>> 8a9fbd8 (initial commit)
