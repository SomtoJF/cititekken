import { Fighter } from "../fighter.js";
import { exhibitionMoves } from "../moves.js";

export class Sowore extends Fighter {
  static profile = {
    id: "sowore",
    name: "Sowore",
    shortName: "Sowore",
    title: "The Activist",
    portrait: "/faceoff/fighters/sowore.webp",
    atlas: "/fighters/sowore/atlas.webp",
    announcement: "/fighters/sowore/announcement.opus",
    atlasLayout: { columns: 4, rows: 4, sheetWidth: 1024 },
    rig: { hip: 151, shoulderHeight: 103, kickShift: 50, floor: 365 },
    avatarTop: -28,
    atlasDirection: 1,
  };

  get moveset() {
    return exhibitionMoves;
  }
}
