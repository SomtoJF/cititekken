import { Fighter } from "../fighter.js";
import { exhibitionMoves } from "../moves.js";

export class Obi extends Fighter {
  static profile = {
    id: "obi",
    name: "Peter Obi",
    shortName: "Obi",
    title: "The Challenger",
    portrait: "/faceoff/fighters/obi.webp",
    atlas: "/fighters/obi/atlas.webp",
    announcement: "/fighters/obi/announcement.opus",
    atlasLayout: { columns: 4, rows: 4, sheetWidth: 1024 },
    rig: { hip: 156, shoulderHeight: 107, kickShift: 42, floor: 369 },
    avatarTop: -23,
    atlasDirection: -1,
  };

  get moveset() {
    return exhibitionMoves;
  }
}
