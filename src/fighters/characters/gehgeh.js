import { Fighter } from "../fighter.js";
import { exhibitionMoves } from "../moves.js";

export class GehGeh extends Fighter {
  static profile = {
    id: "gehgeh",
    name: "Geh Geh",
    shortName: "Geh Geh",
    title: "The Professor",
    portrait: "/faceoff/fighters/gehgeh.webp",
    atlas: "/fighters/gehgeh/atlas.webp",
    announcement: "/fighters/gehgeh/announcement.opus",
    atlasLayout: { columns: 4, rows: 4, sheetWidth: 1024 },
    rig: { hip: 142, shoulderHeight: 98, kickShift: 14, floor: 365 },
    avatarTop: -35,
    atlasDirection: 1,
  };

  get moveset() {
    return exhibitionMoves;
  }
}
