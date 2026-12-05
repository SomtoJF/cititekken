import { Scene } from "./scene.js";

class OpenField extends Scene {
  constructor() {
    super({
      id: "open-field",
      name: "Open Field",
      image: "/scene/grassland.png",
      soundtracks: [
        {
          url: "/scene/audio/djembe-accompaniment.opus",
          title: "Djembe Accompaniment",
          creator: "Michi Henning",
          sourceName: "Wikimedia Commons",
          sourceUrl: "https://commons.wikimedia.org/wiki/File:Djembe_accompaniment.ogg",
          licenseName: "CC0 1.0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          usage: "Trimmed to two accompaniment cycles and encoded as Opus with short fades at the loop seam. Fades in and loops in-game.",
        },
      ],
    });
  }
}

class ZumaRock extends Scene {
  constructor() {
    super({
      id: "zuma-rock",
      name: "Zuma Rock",
      image: "/scene/zuma-rock.png",
      soundtracks: [
        {
          url: "/scene/audio/cretaceous-dawn.opus",
          title: "Cretaceous Dawn",
          creator: "Kevin MacLeod",
          sourceName: "incompetech.com",
          sourceUrl:
            "https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN2500001",
          licenseName: "CC BY 4.0",
          licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
          usage: "Encoded as Opus. Fades in and loops in-game.",
        },
      ],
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
      soundtracks: [
        {
          url: "/scene/audio/afro-drumloop-vol1.opus",
          title: "Afro drumloop Vol1",
          creator: "Badlyr3d",
          sourceName: "Freesound",
          sourceUrl: "https://freesound.org/people/Badlyr3d/sounds/734192/",
          licenseName: "CC0 1.0",
          licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
          usage: "Encoded as Opus from the Freesound MP3 preview. Fades in and loops in-game.",
        },
      ],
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
