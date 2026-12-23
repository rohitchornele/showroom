# Showroom

VORÉN is a working name. Three procedural garment patterns (tee, polo and flight jacket) share geometry across six colourways. The drape is modelled, with no runtime cloth simulation. This is a frontend prototype with no checkout, backend or credentials.

## Local development

Use Node.js 22.13+ or 24 and npm. From the project root run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Scroll, drag or swipe horizontally, use the left/right arrow keys or press the on-screen arrows. View index opens a grid. Select a colour to return to it in the room. Without WebGL 2 the grid remains available.

The entrance plays on the first visit after a page load. Dragging and wheel input move continuously and snap to the nearest display. The system reduced-motion preference disables the entrance and parallax and switches the room to discrete steps.

## Checks

Run npm run lint, npm run typecheck and npm run build. Use npm start after a successful production build.

## Structure

- src/app contains the Next.js App Router entry and global styles.
- src/showroom/Showroom.tsx handles controls, selection and the HTML fallback.
- src/showroom/Room.tsx renders the scene on demand and animates transitions.
- src/showroom/navigation.ts maps pointer and wheel input to display positions.
- src/showroom/Architecture.tsx and textiles.ts provide the room and garment materials.
- src/showroom/collection.ts contains the sample inventory and shared geometry.

For a smoke test, check wraparound in both directions, keyboard and swipe input, selection via the index, reduced motion and a browser with WebGL disabled.
