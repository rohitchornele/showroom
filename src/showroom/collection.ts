export const pieces = [
  { name: "Studio Tee", style: "tee", shade: "Oxblood", color: "#862e24" },
  { name: "Court Polo", style: "polo", shade: "Bone", color: "#ede0c6" },
  { name: "Flight Jacket", style: "jacket", shade: "Forest", color: "#334c40" },
  { name: "Studio Tee", style: "tee", shade: "Ink", color: "#252833" },
  { name: "Court Polo", style: "polo", shade: "Clay", color: "#bf754c" },
  { name: "Flight Jacket", style: "jacket", shade: "Slate", color: "#667885" },
  {
    name: "Flight Jacket",
    style: "jacket",
    shade: "Midnight",
    color: "#223154",
  },
  { name: "Court Polo", style: "polo", shade: "Pearl", color: "#ddd9d9" },
  { name: "Studio Tee", style: "tee", shade: "Amethyst", color: "#704568" },
  { name: "Flight Jacket", style: "jacket", shade: "Copper", color: "#b55d36" },
  { name: "Court Polo", style: "polo", shade: "Petrol", color: "#185661" },
  { name: "Studio Tee", style: "tee", shade: "Mist", color: "#9dacc5" },
] as const;

// Keep catalogue indices stable across the scene, product panel and bag.
export const rooms = [
  { name: "Essentials", items: [0, 1, 2, 3, 4, 5] },
  { name: "After Hours", items: [6, 7, 8, 9, 10, 11] },
];
export const roomOf = (i: number) =>
  rooms.findIndex((room) => room.items.includes(i));
export const bayCount = rooms[0].items.length + 1;

export type Style = (typeof pieces)[number]["style"];
export const outline = {
  tee: "M-15 0 L-36 6 -57 35 -36 49 -30 40 -32 94 Q0 98 32 94 L30 40 36 49 57 35 36 6 15 0 Q0 22 -15 0Z",
  polo: "M-15 -4 L-36 6 -55 37 -36 46 -31 37 -31 96 H31 L31 37 36 46 55 37 36 6 15 -4 0 12Z",
  jacket:
    "M-14 -3 L-36 5 Q-47 9 -50 48 L-55 93 -40 96 -32 50 -32 91 Q0 95 32 91 L32 50 40 96 55 93 50 48 Q47 9 36 5 L14 -3 Q0 12 -14 -3Z",
};
