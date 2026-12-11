import { Fighter } from "../fighter.js";
import { exhibitionMoves } from "../moves.js";

export class Portable extends Fighter {
  static profile = {
    id: "portable",
    name: "Portable",
    shortName: "Portable",
    title: "Zazuu",
    portrait: "/faceoff/fighters/portable.webp",
    atlas: "/fighters/portable/atlas.webp",
    announcement: "/fighters/portable/announcement.opus",
    atlasLayout: { columns: 4, rows: 4, sheetWidth: 1024 },
    rig: { hip: 156, shoulderHeight: 110, kickShift: 51, floor: 365 },
    avatarTop: -23,
    atlasDirection: 1,
  };

  get moveset() {
    return exhibitionMoves;
  }
}
