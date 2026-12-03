import { Fighter } from "../fighter.js";
import { exhibitionMoves } from "../moves.js";

export class Obi extends Fighter {
  static profile = {
    id: "obi",
    name: "Peter Obi",
    shortName: "Obi",
    title: "The Challenger",
    portrait: "/faceoff/fighters/obi.png",
    atlas: "/fighters/obi-atlas.png",
    avatarTop: -23,
    atlasDirection: -1,
  };

  get moveset() {
    return exhibitionMoves;
  }
}
