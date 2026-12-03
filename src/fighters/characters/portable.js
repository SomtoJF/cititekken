import { Fighter } from "../fighter.js";
import { exhibitionMoves } from "../moves.js";

export class Portable extends Fighter {
  static profile = {
    id: "portable",
    name: "Portable",
    shortName: "Portable",
    title: "Zazuu",
    portrait: "/faceoff/fighters/portable.png",
    atlas: "/fighters/portable-atlas.png",
    avatarTop: -23,
    atlasDirection: 1,
  };

  get moveset() {
    return exhibitionMoves;
  }
}
