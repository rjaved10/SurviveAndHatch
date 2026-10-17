// node pet_export.js pets/<Pet>.js <three.min.js r128> <outdir>
// Rebuilds the pet exactly as its Claude Design board does (same lib + model code) and writes:
//   pet.obj + pet.mtl : one object per part (Body, Head, LegFN ...; glow on a part = Glow<Part>, body glow = GlowBody)
//   pet.json          : meta, every part's joint + motion, glow colours, its tricks (acts), body design height
// Materials: S_<hex> studded, P_<hex> plain (eyes, cheeks), G_<hex> glow (-> Neon in Roblox).
const fs = require('fs');
const path = require('path');
const [src, threePath, out] = process.argv.slice(2);
global.self = global;
const T = require(path.resolve(threePath));
const here = __dirname;
const lib = fs.readFileSync(path.join(here, 'pet_lib.js'), 'utf8');
const code = fs.readFileSync(src, 'utf8');
const meta = JSON.parse(code.match(/\/\/ META (\{.*\})/)[1]);
const model = code.slice(code.indexOf('// ==== MODEL START'), code.indexOf('// ==== MODEL END'));
const hx = (h) => h.toString(16).padStart(6, '0');
const cache = {};
const mk = (k, hex) => cache[k + hex] || (cache[k + hex] = Object.assign(new T.MeshStandardMaterial(), { name: k + '_' + hx(hex), userData: { hex } }));
const S = (h) => mk('S', h), P = (h) => mk('P', h), G = (h) => mk('G', h);
const fn = new Function('T', 'S', 'P', 'G', lib + '\n' + model + '\nreturn { root, parts, acts, fxs };');
const { root, parts, acts, fxs } = fn(T, S, P, G);
root.updateMatrixWorld(true);

const partOf = (o) => {
  for (let p = o; p && p !== root; p = p.parent) {
    const j = parts.find((x) => x.g === p);
    if (j) return j.name;
  }
  return 'Body';
};
const geo = {}; // part -> mat -> floats
const glowCol = {};
let tris = 0;
root.traverse((o) => {
  if (!o.isMesh) return;
  const mn = o.material.name;
  let part = partOf(o);
  if (mn.startsWith('G_')) {
    part = 'Glow' + part;
    glowCol[part] = glowCol[part] || mn.slice(2);
  }
  const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
  g.applyMatrix4(o.matrixWorld);
  const pos = g.attributes.position.array;
  ((geo[part] = geo[part] || {})[mn] = geo[part][mn] || []).push(...pos);
  tris += pos.length / 9;
});
fs.mkdirSync(out, { recursive: true });
let mtl = '';
for (const m of Object.values(cache)) {
  const c = new T.Color(m.userData.hex); // (sRGB hex as-is: the bake converts)
  mtl += `newmtl ${m.name}\nKd ${c.r.toFixed(4)} ${c.g.toFixed(4)} ${c.b.toFixed(4)}\n\n`;
}
fs.writeFileSync(path.join(out, 'pet.mtl'), mtl);
let obj = 'mtllib pet.mtl\n', vi = 1;
const counts = {};
for (const [part, byMat] of Object.entries(geo)) {
  obj += `o ${part}\n`;
  counts[part] = 0;
  for (const [mn, arr] of Object.entries(byMat)) {
    obj += `usemtl ${mn}\n`;
    const v = [], f = [];
    for (let i = 0; i < arr.length; i += 9) {
      for (let k = 0; k < 9; k += 3) v.push(`v ${arr[i + k].toFixed(4)} ${arr[i + k + 1].toFixed(4)} ${arr[i + k + 2].toFixed(4)}`);
      f.push(`f ${vi} ${vi + 1} ${vi + 2}`);
      vi += 3;
      counts[part]++;
    }
    obj += v.join('\n') + '\n' + f.join('\n') + '\n';
  }
}
fs.writeFileSync(path.join(out, 'pet.obj'), obj);
const bodyBox = new T.Box3();
root.traverse((o) => { if (o.isMesh && partOf(o) === 'Body' && !o.material.name.startsWith('G_')) bodyBox.expandByObject(o); });
const info = {
  meta,
  parts: parts.map((p) => ({ name: p.name, joint: p.g.userData.joint, motion: p.motion })),
  glow: glowCol,
  acts,
  fx: fxs,
  bodyMin: bodyBox.min.toArray(),
  bodyMax: bodyBox.max.toArray(),
  tris: counts,
};
fs.writeFileSync(path.join(out, 'pet.json'), JSON.stringify(info, null, 1));
console.log(meta.name, 'tris', tris, JSON.stringify(counts));
