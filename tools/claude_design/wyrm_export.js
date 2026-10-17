// node wyrm_export.js <Model3D.dc.html> <three.min.js> <outdir>
// Rebuilds the Tri-Wyrm exactly as the Claude Design page does (same code), then writes one OBJ per moving part
// (+ materials) and a joints.json for the Roblox animation. Skips the display stand (dais, ground rings).
const fs = require('fs');
const path = require('path');
const [src, threePath, out] = process.argv.slice(2);
global.self = global;
const T = require(path.resolve(threePath));
const html = fs.readFileSync(src, 'utf8');
const a = html.indexOf('    // helpers: low-poly faceted pieces');
const b = html.indexOf('    // sparks orbiting');
if (a < 0 || b < 0) throw new Error('markers not found');
const seg = html.slice(a, b);

const mats = {};
const M = (name, hex) => (mats[name] = new T.MeshStandardMaterial({ color: hex, name }));
const SKIN = M('SKIN', 0x2a3550), SKIN2 = M('SKIN2', 0x1d2539), BELLY = M('BELLY', 0x3a5aa0), HORN = M('HORN', 0x9a7550);
const MEM = M('MEM', 0x222c46), CLAW = M('CLAW', 0xece4d2), TOOTH = M('TOOTH', 0xf4f0e8), DARK = M('DARK', 0x07080d);
const GLOW = M('GLOW', 0xffe34d), GLOW2 = M('GLOW2', 0xffe34d);
let stdN = 0;
const std = (hex) => M('STD' + (stdN++) + '_' + hex.toString(16), hex);
const halo = () => new T.Object3D();
const ctx = { heads: [], wings: [] };
const scene = new T.Scene();
const fn = new Function('T', 'scene', 'SKIN', 'SKIN2', 'BELLY', 'HORN', 'MEM', 'CLAW', 'TOOTH', 'DARK', 'GLOW', 'GLOW2', 'std', 'halo',
  seg + '\nreturn { root, tail };');
const { root, tail } = fn.call(ctx, T, scene, SKIN, SKIN2, BELLY, HORN, MEM, CLAW, TOOTH, DARK, GLOW, GLOW2, std, halo);
root.updateMatrixWorld(true);

const partOf = (o) => {
  for (let p = o; p && p !== root; p = p.parent) {
    const hi = ctx.heads.findIndex((h) => h.pivot === p);
    if (hi >= 0) return 'Head' + (hi + 1);
    const w = ctx.wings.find((x) => x.pivot === p);
    if (w) return w.sd < 0 ? 'WingN' : 'WingP';
    if (p === tail) return 'Tail';
  }
  return 'Body';
};
const parts = {}; // part -> { mat -> [floats] }
let tris = 0;
root.traverse((o) => {
  if (!o.isMesh) return;
  const mn = o.material.name;
  if (mn === 'GLOW2') return; // ground rings / ticks
  const gp = o.geometry.parameters || {};
  if (o.geometry.type === 'CylinderGeometry' && gp.radiusTop > 5) return; // the stand
  let part = partOf(o);
  if (mn === 'GLOW') part = part === 'Body' ? 'Glow' : 'Glow' + part;
  const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
  g.applyMatrix4(o.matrixWorld);
  const pos = g.attributes.position.array;
  const key = mn.startsWith('STD') ? mn : mn;
  ((parts[part] = parts[part] || {})[key] = parts[part][key] || []).push(...pos);
  tris += pos.length / 9;
});
fs.mkdirSync(out, { recursive: true });
let mtl = '';
for (const [n, m] of Object.entries(mats)) {
  const c = m.color;
  mtl += `newmtl ${n}\nKd ${c.r.toFixed(4)} ${c.g.toFixed(4)} ${c.b.toFixed(4)}\n\n`;
}
fs.writeFileSync(path.join(out, 'wyrm.mtl'), mtl);
let obj = 'mtllib wyrm.mtl\n', vi = 1;
const counts = {};
for (const [part, byMat] of Object.entries(parts)) {
  obj += `o ${part}\n`;
  counts[part] = 0;
  for (const [mn, arr] of Object.entries(byMat)) {
    obj += `usemtl ${mn}\n`;
    let v = '', f = '';
    for (let i = 0; i < arr.length; i += 9) {
      for (let k = 0; k < 9; k += 3) v += `v ${arr[i + k].toFixed(4)} ${arr[i + k + 1].toFixed(4)} ${arr[i + k + 2].toFixed(4)}\n`;
      f += `f ${vi} ${vi + 1} ${vi + 2}\n`;
      vi += 3;
      counts[part]++;
    }
    obj += v + f;
  }
}
fs.writeFileSync(path.join(out, 'wyrm.obj'), obj);
// joints for the Roblox animation (three.js Y-up / -Z front = Roblox axes)
const wp = (o) => { const v = new T.Vector3(); o.getWorldPosition(v); return [v.x, v.y, v.z]; };
const joints = {
  heads: ctx.heads.map((h, i) => ({ part: 'Head' + (i + 1), joint: wp(h.pivot), ph: h.ph })),
  wings: ctx.wings.map((w) => ({ part: w.sd < 0 ? 'WingN' : 'WingP', joint: wp(w.pivot), sd: w.sd })),
  tail: { part: 'Tail', joint: wp(tail) },
};
fs.writeFileSync(path.join(out, 'joints.json'), JSON.stringify(joints, null, 1));
console.log('tris', tris, JSON.stringify(counts));
