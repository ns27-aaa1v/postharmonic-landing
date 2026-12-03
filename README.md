# postharmonic-landing

The landing page and pitch slideshow for [postharmonic](https://github.com/ns27-aaa1v/postharmonic): frontier ML research without a lab. Eight full-screen slides, one gesture or key press per slide.

## Run it

```sh
pnpm install && pnpm dev            # http://localhost:5173
docker compose up --build           # production build served by nginx on http://localhost:8080
```

Arrow keys, Page Up/Down, the wheel (one gesture, one slide), swipes and the counter all move one slide. `#map`, `#plan` and the other slide ids link straight to a slide.

## How it is built

- **Backdrop.** One full-screen WebGL fragment shader (`src/backdrop.ts`) paints a grainy scene per slide: contour light, light through blinds, paper, red fog, split rings, halftone, pulses from the run line, and S-curves. A slide change dissolves along a glowing edge that sweeps across the screen.
- **Illustrations.** SVG and DOM on top: the plan's fan of arcs, the source collage, the agent log, the halftone verdict chart and stamp, the literature timeline, the run receipt.
- **Type.** Clash Display for headlines and Satoshi for text (both from Fontshare), with JetBrains Mono for labels. Emphasis is colour, never a second typeface. Sizes and spacing step by the golden ratio.
- **Depth.** The source clippings and the plan's price card lean towards the pointer; everything else stays still.
- Reduced motion stops the shader's motion and every entrance; without WebGL each slide stands on a flat ground.

Slides live in `src/slides/index.tsx`, the order and captions in `src/App.tsx`, and every style in `src/styles.css`.

## Credits

- Photos from [Unsplash](https://unsplash.com), free under the Unsplash License: [library with a ladder](https://unsplash.com/photos/wooden-ladder-in-trinity-college-library-lc7xcWebECc) by [@henry_be](https://unsplash.com/@henry_be) and [server rack](https://unsplash.com/photos/a-rack-of-servers-in-a-server-room-2JJ3wBHu4_0) by [@kevinache](https://unsplash.com/@kevinache).
- Fonts: [Clash Display](https://www.fontshare.com/fonts/clash-display) and [Satoshi](https://www.fontshare.com/fonts/satoshi) from Fontshare (ITF Free Font License), and [JetBrains Mono](https://www.jetbrains.com/lp/mono/) (SIL Open Font License) via Fontsource.
- The mark: one string at its first three harmonics (`src/logo.tsx`, `public/favicon.svg`).
- [React](https://react.dev) and [Vite](https://vite.dev) (MIT).
