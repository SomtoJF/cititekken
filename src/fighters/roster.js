import { Obi } from "./characters/obi.js";
import { Portable } from "./characters/portable.js";

export const roster = {
  [Obi.profile.id]: Obi,
  [Portable.profile.id]: Portable,
};

export const fighterIds = Object.keys(roster);
