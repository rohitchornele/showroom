# Showroom

VORÉN is a working name. Three procedural garment patterns (tee, polo and flight jacket) share geometry across six colourways. The drape is modelled, with no runtime cloth simulation. This frontend prototype uses sample INR prices and sizes, with no checkout or backend. The bag is stored in this browser only.

## Local development

Use Node.js 22.13+ or 24 and npm. From the project root run:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Scroll, drag or swipe horizontally, use the left/right arrow keys or press the on-screen arrows. View index opens a grid. Select a colour to return to it in the room. Without WebGL 2 the grid remains available.

A skippable glass storefront opens on page load. Returning from the index bypasses it. Dragging and wheel input move continuously and snap to the nearest display. The system reduced-motion preference disables the entrance and parallax and switches the room to discrete steps.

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

## Product inspection

Click a garment or use Inspect piece. Drag horizontally or use the rotate buttons to see the back. Choose a colour and size, then add to bag. Escape closes either panel. The bag groups matching colours and sizes, supports quantity changes and persists under the local storage key `voren.bag.v1`. Clear the bag by removing each line. With WebGL disabled, select an index card for the flat preview and the same bag controls.

## Collections

Essentials and After Hours each have six colourways and one connecting doorway. From the first display, move left to find the door. Click it, press Enter room or use the room shortcut in the header. The shortcut switches collections directly in the index and fallback views. The bag is shared across rooms.

Only the active room mounts its exhibits. The evening light installation loads on demand. Reduced motion skips the entrance and door animation.

## Shop and account previews

Open /shop to browse all 12 colourways, filter by room and category, search by name or shade and sort by price. Each shade has a dedicated URL such as /shop/ink. Prices and the size guide are illustrative. /wishlist shares saved pieces with the showroom via the local key `voren.saved.v1`.

The /cart and /checkout routes share the showroom bag. Standard delivery is free in this demo and express adds ₹150. Order review uses a read-only example address. /account previews sign in, registration and password reset with read-only examples. These screens send no credentials, take no payment and create no orders.
