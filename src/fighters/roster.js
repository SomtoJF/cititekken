import { Obi } from "./characters/obi.js";
import { Tinubu } from "./characters/tinubu.js";

export const roster = {
  [Tinubu.profile.id]: Tinubu,
  [Obi.profile.id]: Obi,
};

export const fighterIds = Object.keys(roster);
