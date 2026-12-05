import { Scene } from "./scene.js";

class OpenField extends Scene {
  constructor() {
    super({
      id: "open-field",
      name: "Open Field",
      image: "/scene/grassland.png",
    });
  }
}

class ZumaRock extends Scene {
  constructor() {
    super({
      id: "zuma-rock",
      name: "Zuma Rock",
      image: "/scene/zuma-rock.png",
    });
  }
}

class LagosMarina extends Scene {
  constructor() {
    super({
      id: "lagos-marina",
      name: "Lagos Marina",
      image: "/scene/lagos-marina.png",
      soundtracks: [
        {
          url: "/scene/audio/tafi-maradi.opus",
          title: "Tafi Maradi",
          creator: "Kevin MacLeod",
          sourceName: "incompetech.com",
          sourceUrl:
            "https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100739",
          licenseName: "CC BY 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
          usage: "Encoded as Opus. Fades in and loops in-game.",
        },
      ],
    });
  }
}

class ComputerVillage extends Scene {
  constructor() {
    super({
      id: "computer-village",
      name: "Computer Village",
      image: "/scene/computer-village.png",
    });
  }
}

export const arenas = [
  new OpenField(),
  new ZumaRock(),
  new LagosMarina(),
  new ComputerVillage(),
];

export const defaultArena = arenas[0];

export function getArena(id) {
  return arenas.find((arena) => arena.id === id) ?? defaultArena;
}
