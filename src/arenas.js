export const arenas = [
  { id: "open-field", name: "Open Field", image: "/scene/grassland.png" },
  { id: "zuma-rock", name: "Zuma Rock", image: "/scene/zuma-rock.png" },
  { id: "lagos-marina", name: "Lagos Marina", image: "/scene/lagos-marina.png" },
  {
    id: "computer-village",
    name: "Computer Village",
    image: "/scene/computer-village.png",
  },
];

export const defaultArena = arenas[0];

export function getArena(id) {
  return arenas.find((arena) => arena.id === id) ?? defaultArena;
}
