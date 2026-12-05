import { GehGeh } from "./characters/gehgeh.js";
import { Obi } from "./characters/obi.js";
import { Portable } from "./characters/portable.js";
import { Sowore } from "./characters/sowore.js";
import { Tinubu } from "./characters/tinubu.js";

export const roster = {
  [Tinubu.profile.id]: Tinubu,
  [Obi.profile.id]: Obi,
  [Sowore.profile.id]: Sowore,
  [GehGeh.profile.id]: GehGeh,
  [Portable.profile.id]: Portable,
};

export const fighterIds = Object.keys(roster);
