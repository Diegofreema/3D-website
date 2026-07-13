# Basket Studio

An agency landing page styled as a supermarket receipt. Services are loaded as GLB product packages into a live Three.js scene, selected with GSAP motion, and added to a receipt style project basket.

## Run locally

```bash
npm install
npm run dev
```

## Build and check

```bash
npm run lint
npm run build
```

## Packaging models

Ready to use GLB files live in `public/models`. Regenerate the checked in browser models with:

```bash
npm run models
```

The editable Blender source is procedural and lives in `blender/create_packaging.py`. With Blender installed, export the same four model names with:

```bash
blender --background --python blender/create_packaging.py
```

The landing page reads model URLs from `src/data/services.js`, so replacing a package only requires exporting to the same filename.

## Main files

`src/App.jsx` contains the landing page and cart. `src/components/ProductStage.jsx` owns the WebGL scene. `src/index.css` contains the Tailwind 4 import, design tokens, receipt styles, and responsive behavior. `design.md` records the art direction.
