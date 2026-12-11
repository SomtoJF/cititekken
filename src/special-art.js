import { Vector3 } from "three";

const tau = Math.PI * 2;

function oval(c, x, y, w, h, fill, stroke) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, tau);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
}

function box(c, x, y, w, h, color, radius = 2) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fill();
}

function prop(c, kind, age) {
  c.lineWidth = 3;
  if (kind === "umbrella") {
    box(c, -2, -10, 4, 49, "#fff4cd");
    c.strokeStyle = "#382038";
    c.beginPath();
    c.arc(-8, 37, 8, 0, Math.PI);
    c.stroke();
    for (const [width, color] of [
      [54, "#341732"],
      [51, "#df3241"],
      [34, "#ffbd36"],
      [17, "#cf2035"],
    ]) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(0, 4, width, 39, 0, Math.PI, tau);
      c.fill();
    }
    return;
  }
  if (kind === "beret") {
    c.rotate(Math.sin(age / 4) * 0.35);
    oval(c, 0, 6, 28, 9, "#361b1d");
    oval(c, 0, -2, 35, 13, "#ff680c", "#87360d");
    oval(c, 23 * Math.sin(age / 2), -4, 5, 5, "#ffdf6b");
    return;
  }
  c.rotate(age * 0.23);
  if (kind === "broom") {
    box(c, -4, -55, 8, 71, "#794022");
    box(c, -2, -55, 3, 71, "#f6c073");
    for (let i = -6; i <= 6; i++) {
      c.save();
      c.rotate(i * 0.06);
      box(c, -3, 9, 6, 49, i % 2 ? "#ffdb76" : "#bd7422");
      c.restore();
    }
    box(c, -10, 12, 20, 9, "#157864");
  } else if (kind === "cash") {
    box(c, -32, -17, 64, 40, "#183832");
    box(c, -30, -15, 60, 35, "#94c88a");
    box(c, -27, -12, 54, 24, "#276558");
    oval(c, 0, 0, 14, 10, "#bbe387");
    box(c, -6, -17, 12, 39, "#ffcf61");
  } else {
    box(c, -20, -27, 40, 54, "#152432", 6);
    box(c, -16, -23, 32, 12, "#b8fadc");
    for (let i = 0; i < 12; i++)
      box(
        c,
        -15 + (i % 3) * 11,
        -7 + Math.floor(i / 3) * 8,
        8,
        6,
        i % 3 === 2 ? "#ff762d" : "#eeeadd",
      );
  }
}

function fuel(c, s) {
  const t = s.age;
  c.lineWidth = 4;
  oval(
    c,
    0,
    0,
    160,
    20,
    t < 60 ? `rgba(255,170,19,${0.34 + Math.sin(t * 0.38) * 0.15})` : "#261821aa",
    "#ffb631",
  );
  if (t < 60) {
    const r = 1 - t / 60;
    oval(c, 0, 0, 160 * r, 20 * r, null, "#fff0ad");
    for (let i = 0; i < 22; i++) {
      const a = t - i * 0.65;
      if (a >= 0 && a < 24)
        oval(
          c,
          (s.source - s.x) * 100 + a * Math.sin(i),
          -s.y * 100 - a * 22,
          4,
          12,
          "#362220",
          "#ffbe42",
        );
    }
    return;
  }
  for (let i = 0; i < 62; i++) {
    // Stable per-drop phases keep the paused image still.
    const x = ((i * 137) % 316) - 158;
    const phase = (i * i * 47 + i * 79) % 580;
    const y = (((t - 60) * (23 + (i % 7)) + phase) % 580) - 580;
    c.lineWidth = 1.7;
    oval(c, x, y, 3.5, 11, "#2a1d30", "#ffba40");
    oval(c, x - 1, y - 4, 1, 4, "#fff4a4");
    if (y < -440) {
      const f = (y + 580) / 140;
      oval(c, x, i % 15, f * 18, f * 5, null, "#ffd55a");
      oval(c, x + f * 13, -Math.sin(f * Math.PI) * 28, 2, 4, "#ffe870");
    }
  }
}

function fragments(c, effect) {
  const t = effect.age / 24;
  c.globalAlpha = 1 - t;
  if (effect.kind === "umbrella") {
    c.scale(1 - t, 1);
    prop(c, "umbrella", 0);
    return;
  }
  c.font = "bold 26px monospace";
  c.fillStyle = "#d3ffe4";
  c.strokeStyle = "#0c322b";
  c.lineWidth = 4;
  for (let i = 0; i < 8; i++) {
    const x = Math.cos((i * tau) / 8) * t * 108;
    const y = Math.sin((i * tau) / 8) * t * 85 - t * 75;
    if (effect.kind === "calculator") {
      c.strokeText(i, x, y);
      c.fillText(i, x, y);
    } else oval(c, x, y, 4, 5, "#ffda75");
  }
}

export class SpecialArt {
  constructor(container) {
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = "position:absolute;inset:0;pointer-events:none";
    this.ctx = this.canvas.getContext("2d");
    container.append(this.canvas);
  }

  resize(w, h) {
    const scale = Math.min(devicePixelRatio, 1.75);
    this.canvas.width = w * scale;
    this.canvas.height = h * scale;
  }

  draw(field, camera) {
    const { width, height } = this.canvas;
    const c = this.ctx;
    if (this.visible) c.clearRect(0, 0, width, height);
    this.visible = field.shots.length + field.effects.length;
    if (!this.visible) return;
    for (const s of [...field.shots, ...field.effects]) {
      const pos = new Vector3(s.x, s.kind === "rain" ? 0 : s.y, 0);
      const edge = pos.clone();
      edge.x++;
      pos.project(camera);
      const unit = ((edge.project(camera).x - pos.x) * width) / 200;
      c.save();
      c.translate(((1 + pos.x) * width) / 2, ((1 - pos.y) * height) / 2);
      c.scale(unit, unit);
      if (s.kind === "rain") fuel(c, s);
      else if (!s.owner) fragments(c, s);
      else prop(c, s.kind, s.age);
      c.restore();
    }
  }
}
