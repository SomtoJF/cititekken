import { GehGeh } from "./characters/gehgeh.js";
import { Obi } from "./characters/obi.js";
import { Sowore } from "./characters/sowore.js";
import { Tinubu } from "./characters/tinubu.js";

export const roster = {
  [Tinubu.profile.id]: Tinubu,
  [Obi.profile.id]: Obi,
  [Sowore.profile.id]: Sowore,
  [GehGeh.profile.id]: GehGeh,
};

export const fighterIds = Object.keys(roster);
