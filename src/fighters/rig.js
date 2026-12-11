import * as THREE from "three";

const smooth = THREE.MathUtils.smoothstep;

// Local coordinates face right. The artwork is sampled at its native
// resolution, with joint weights shared by sheets in the same proportions.
export function createRig(material, { hip, shoulderHeight, floor }) {
  const geometry = new THREE.PlaneGeometry(256, 384, 48, 72);
  geometry.translate(0, floor - 192, 0);
  const sprite = new THREE.SkinnedMesh(geometry, material);
  const bones = [];
  function joint(parent, x, y) {
    const bone = new THREE.Bone();
    bone.position.set(x, y, 0);
    parent.add(bone);
    bones.push(bone);
    return bone;
  }
  const pelvis = joint(sprite, 0, hip);
  const torso = joint(pelvis, 0, 0);
  const shoulder = joint(torso, 0, shoulderHeight);
  const front = joint(pelvis, 18, 0);
  const back = joint(pelvis, -18, 0);
  const frontShin = joint(front, 0, -hip / 2);
  const backShin = joint(back, 0, -hip / 2);
  const kickingLeg = joint(pelvis, -46, 8);
  const indices = new THREE.Uint16BufferAttribute(
    new Uint16Array(geometry.attributes.position.count * 4),
    4,
  );
  const weights = new THREE.Float32BufferAttribute(new Float32Array(indices.count * 4), 4);
  geometry.setAttribute("skinIndex", indices);
  geometry.setAttribute("skinWeight", weights);
  sprite.bind(new THREE.Skeleton(bones));
  sprite.frustumCulled = false;

  function bindCell(cell) {
    const { position } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i),
        y = position.getY(i);
      const arm = smooth(x, 5, 60) * (1 - smooth(y, 281, 314));
      if (cell === 8) {
        // The extended leg crosses the waist. Blend from its hip toward
        // the boot, keeping the torso and planted leg independent.
        const kick = smooth(x, -50, 38) * smooth(y, 90, 142) * (1 - smooth(y, 223, 272));
        const body = smooth(y, 115, 178);
        indices.setXYZW(i, 1, 7, 4, 0);
        weights.setXYZW(i, (1 - kick) * body, kick, (1 - kick) * (1 - body), 0);
      } else {
        const upper = smooth(y, hip - 38, hip + 22);
        const shin = 1 - smooth(y, 55, 105);
        const frontWeight = smooth(x, -22, 22);
        indices.setXYZW(i, 1, 2, 3, 4);
        weights.setXYZW(
          i,
          upper * (1 - arm),
          upper * arm,
          (1 - upper) * frontWeight,
          (1 - upper) * (1 - frontWeight),
        );
        if (y < 110) {
          indices.setXYZW(i, 3, 4, 5, 6);
          weights.setXYZW(
            i,
            (1 - shin) * frontWeight,
            (1 - shin) * (1 - frontWeight),
            shin * frontWeight,
            shin * (1 - frontWeight),
          );
        }
      }
    }
    indices.needsUpdate = weights.needsUpdate = true;
  }

  function apply(key) {
    const kick = key.cell === 8;
    const bend = kick ? 0 : Math.min(0.14, key.sink / 180);
    kickingLeg.rotation.z = key.leg;
    pelvis.position.y = hip - key.sink;
    torso.rotation.z = -key.lean;
    shoulder.rotation.z = key.arm;
    front.rotation.z = key.leg + bend;
    back.rotation.z = -bend - (kick ? 0 : key.leg);
    frontShin.rotation.z = -2 * bend - Math.max(0, -key.leg) * 0.45;
    backShin.rotation.z = kick ? 0 : 2 * bend - Math.max(0, key.leg) * 0.45;
    // Keep the supporting boots on the common floor through deep bends.
    const length = Math.max(0.1, 1 - key.sink / hip);
    const extension = kick ? 0 : key.leg;
    const support = (length + 0.36 * Math.sin(extension)) / Math.cos(bend + extension);
    front.scale.y = kick ? 1 : support - (key.frontLift ?? 0);
    back.scale.y = support - (key.backLift ?? 0);
  }
  return { sprite, bindCell, apply };
}
