import { Tinubu } from "./characters/tinubu.js";
import { GehGeh } from "./characters/gehgeh.js";
import { Sowore } from "./characters/sowore.js";
import { Obi } from "./characters/obi.js";
import { Portable } from "./characters/portable.js";

export const roster = {
  [Tinubu.profile.id]: Tinubu,
  [Obi.profile.id]: Obi,
  [Portable.profile.id]: Portable,
  [GehGeh.profile.id]: GehGeh,
  [Sowore.profile.id]: Sowore,
};

export const fighterIds = Object.keys(roster);
