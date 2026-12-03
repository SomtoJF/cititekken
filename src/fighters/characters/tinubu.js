import { Fighter } from "../fighter.js";
import { exhibitionMoves } from "../moves.js";

export class Tinubu extends Fighter {
  static profile = {
    id: "tinubu",
    name: "Tinubu",
    shortName: "Tinubu",
    title: "The Jagaban",
    portrait: "/faceoff/fighters/tinubu.png",
    atlas: "/fighters/tinubu-atlas.png",
    avatarTop: -20,
    atlasDirection: 1,
  };

  get moveset() {
    return exhibitionMoves;
  }

  frameBounds(frame) {
    const bounds = super.frameBounds(frame);
    // The extended boot crosses into the next cell. Share the gutter
    // between the two poses while keeping their pivots aligned.
    if (frame === 8) return { ...bounds, width: 280 };
    if (frame === 9) {
      return { left: bounds.left + 24, width: 232, pivot: 104 };
    }
    return bounds;
  }
}
