import { Fighter } from "../fighter.js";
import { exhibitionMoves } from "../moves.js";

export class Tinubu extends Fighter {
  static profile = {
    id: "tinubu",
    name: "Tinubu",
    shortName: "Tinubu",
    title: "The Jagaban",
    portrait: "/faceoff/fighters/tinubu.webp",
    atlas: "/fighters/tinubu/atlas.webp",
    announcement: "/fighters/tinubu/announcement.opus",
    atlasLayout: {
      columns: 4,
      rows: 4,
      sheetWidth: 1024,
      // The boot extends into the next cell. Split the gutter without shifting the pivots.
      frameBounds: {
        8: { width: 280 },
        9: { leftOffset: 24, width: 232, pivot: 104 },
      },
    },
    rig: { hip: 148, shoulderHeight: 105, kickShift: 50, floor: 363 },
    avatarTop: -20,
    atlasDirection: 1,
  };

  get moveset() {
    return exhibitionMoves;
  }
}
