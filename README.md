# Showroom

Milestone 1 · VORÉN is a working name. The six sample colours use a procedural shirt silhouette. This is a frontend prototype with no checkout, backend or credentials.

## Local development

Use Node.js 22.13+ or 24 and npm. From the project root run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Scroll, swipe horizontally, use the left/right arrow keys or press the on-screen arrows. View index opens a grid. Select a colour to return to it in the room. Without WebGL 2 the grid remains available.

## Checks

Run npm run lint, npm run typecheck and npm run build. Use npm start after a successful production build.

## Structure

- src/app contains the Next.js App Router entry and global styles.
- src/showroom/Showroom.tsx handles controls, selection and the HTML fallback.
- src/showroom/Room.tsx renders the scene on demand and animates transitions.
- src/showroom/collection.ts contains the sample inventory and shared geometry.

For a smoke test, check wraparound in both directions, keyboard and swipe input, selection via the index, reduced motion and a browser with WebGL disabled.
