// ==== LIB START
// Shared helpers for every Claude Design pet (pasted into each board by make_board.py, and run again by
// pet_export.js so the exported mesh is exactly the board). Needs: T (three r128), S(hex) studded material,
// P(hex) plain material (eyes, glints, cheeks), G(hex) glow material (-> Neon in Roblox).
// Coordinates are always WORLD (design units, ground at y = 0, the pet faces -Z). Inside a joint the helpers
// convert to the joint's space, so moving parts are built exactly like the body.
const V = (x, y, z) => new T.Vector3(x, y, z);
const root = new T.Group();
const parts = []; // { name, g, motion }
// THE PET'S OWN TRICKS (played on the board AND in the game: exported as data, ClientFX plays the same curves).
// act(name, seconds, tracks); a track = { p: 'body' | part name, k: 'rot' | 'lift', ax: [x,y,z] (rot axis),
//   a: amount (radians, or design units for lift), c: 'bump' | 'hold' | 'wave' | 'ramp', f: waves per second,
//   t0, t1: when (seconds) }
const acts = [];
const act = (name, dur, tracks) => {
  // a spin / flip ('ramp' over half a turn) always finishes on a WHOLE turn: anything else snapped back at the end of
  // the trick (owner: "glitching" - Lava Turtle's half flip popped back upside-down)
  tracks.forEach((t) => {
    if (t.c === 'ramp' && t.k === 'rot' && Math.abs(t.a) > Math.PI * 0.75) {
      t.a = Math.sign(t.a) * Math.max(1, Math.round(Math.abs(t.a) / (2 * Math.PI))) * 2 * Math.PI;
    }
  });
  acts.push({ name, dur, tracks });
};
const actEnv = (tr, t) => {
  const u = (t - (tr.t0 || 0)) / ((tr.t1 ?? 1e9) - (tr.t0 || 0));
  if (u < 0 || u > 1) return 0;
  const ss = (x) => { x = Math.min(Math.max(x, 0), 1); return x * x * (3 - 2 * x); };
  if (tr.c === 'bump') return Math.sin(Math.PI * u);
  if (tr.c === 'ramp') return ss(u);
  const hold = ss(u / 0.2) * ss((1 - u) / 0.2);
  // (shakes capped at 4 per second, faster ones made smaller: a 12/s shudder flickers frame to frame on a
  // 60 fps screen and aliases on a 30 fps phone - owner: "check every pet for ... jitters they have to be perfect")
  if (tr.c === 'wave') { const f = tr.f || 1; return hold * Math.sqrt(Math.min(1, 4 / f)) * Math.sin(2 * Math.PI * Math.min(f, 4) * (t - (tr.t0 || 0))); }
  return hold;
};
const loc = (parent, p) => (parent.userData.joint ? [p[0] - parent.userData.joint[0], p[1] - parent.userData.joint[1], p[2] - parent.userData.joint[2]] : p);
const joint = (name, pos, motion) => { // a moving part (Roblox: its own MeshPart, swinging round pos)
  const g = new T.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  g.userData.joint = pos;
  root.add(g);
  parts.push({ name, g, motion: motion || {} });
  return g;
};
// ANTI-FLICKER (pen kits set `let ZF_PAD = 0.012` before building): every piece grows by a slightly DIFFERENT tiny
// amount (1..4 x pad per side), so two pieces built flush never share a surface - shared surfaces z-fight
// ("overlapping glitchy" - owner). 0 = off (pets).
let ZF_PAD = 0, _zfN = 0;
const put = (parent, geo, mat, p, rot) => {
  if (ZF_PAD > 0 && geo.attributes && geo.attributes.position) {
    geo = geo.clone();
    geo.computeBoundingBox();
    const bb = geo.boundingBox, c = new T.Vector3(), sz = new T.Vector3();
    bb.getCenter(c); bb.getSize(sz);
    const pad = ZF_PAD * (1 + (_zfN++ % 4));
    const k = (d) => (d > 1e-4 ? (d + 2 * pad) / d : 1);
    geo.translate(-c.x, -c.y, -c.z); geo.scale(k(sz.x), k(sz.y), k(sz.z)); geo.translate(c.x, c.y, c.z);
  }
  const m = new T.Mesh(geo, mat);
  if (p) { const q = loc(parent, p); m.position.set(q[0], q[1], q[2]); }
  if (rot) m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
  parent.add(m);
  return m;
};
const blob = (sx, sy, sz, det) => { const g = new T.IcosahedronGeometry(1, det ?? 1); g.scale(sx, sy, sz); return g; };
const ball = (r, det) => blob(r, r, r, det ?? 2);
const box = (sx, sy, sz) => new T.BoxGeometry(sx, sy, sz);
const cone = (rad, h, seg) => new T.ConeGeometry(rad, h, seg || 5);
const spike = (parent, p, dir, len, rad, mat, seg) => { // a cone from p pointing along dir
  const m = new T.Mesh(cone(rad, len, seg || 5), mat);
  const d = V(dir[0], dir[1], dir[2]).normalize();
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d);
  const q = loc(parent, p);
  m.position.set(q[0], q[1], q[2]).add(d.clone().multiplyScalar(len / 2));
  parent.add(m);
  return m;
};
const limb = (parent, a, b, r1, r2, mat, seg) => { // a faceted tapering segment from a to b
  const A = V(...loc(parent, a)), B = V(...loc(parent, b));
  const d = B.clone().sub(A);
  const m = new T.Mesh(new T.CylinderGeometry(r2, r1, d.length(), seg || 7), mat);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  m.position.copy(A).add(d.multiplyScalar(0.5));
  parent.add(m);
  return m;
};
const chain = (parent, pts, r1, r2, mat, seg) => { // a tube through points, round knuckles at the bends
  for (let i = 0; i < pts.length - 1; i++) {
    const ra = r1 + (r2 - r1) * (i / (pts.length - 1)), rb = r1 + (r2 - r1) * ((i + 1) / (pts.length - 1));
    limb(parent, pts[i], pts[i + 1], ra, rb, mat, seg);
    if (i > 0) put(parent, blob(ra, ra, ra, 1), mat, pts[i]);
  }
};
const curvePts = (arr, n) => new T.CatmullRomCurve3(arr.map((a) => V(a[0], a[1], a[2]))).getPoints(n).map((v) => [v.x, v.y, v.z]);
const flat = (sx, sy, sz, det) => blob(sx, sy, sz, det ?? 1); // (a squashed blob: spots, patches, leaves)
// a SLOPE block (BLOCK-BUILT pets, BLOCK_GUIDE.md): a box with one sloped face - full height at +Z, down to nothing at
// -Z (rotate it with put's rot to point it anywhere): fins, beaks, ear tips, tapers, horns, roofs of a snout
const slope = (sx, sy, sz) => {
  const sh = new T.Shape();
  sh.moveTo(-sz / 2, -sy / 2);
  sh.lineTo(sz / 2, -sy / 2);
  sh.lineTo(sz / 2, sy / 2);
  sh.lineTo(-sz / 2, -sy / 2);
  const g = new T.ExtrudeGeometry(sh, { depth: sx, bevelEnabled: false });
  g.rotateY(-Math.PI / 2);
  g.translate(sx / 2, 0, 0);
  return g;
};
// a cute cartoon eye on a surface: white, big dark pupil, two glints. at = centre, n = outward normal
const eye = (parent, at, n, r, irisHex) => {
  const N = V(n[0], n[1], n[2]).normalize();
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  g.quaternion.setFromUnitVectors(V(0, 0, 1), N);
  parent.add(g);
  const m = (geo, mat, z, x, y) => { const k = new T.Mesh(geo, mat); k.position.set(x || 0, y || 0, z); g.add(k); return k; };
  m(blob(r, r * 1.1, r * 0.45, 2), P(0xffffff), 0);
  m(blob(r * 0.78, r * 0.88, r * 0.4, 2), P(irisHex ?? 0x1a1420), r * 0.12, 0, -r * 0.06);
  m(blob(r * 0.26, r * 0.26, r * 0.12, 1), P(0xffffff), r * 0.42, r * 0.28, r * 0.32);
  m(blob(r * 0.13, r * 0.13, r * 0.08, 1), P(0xffffff), r * 0.42, -r * 0.24, -r * 0.3);
  return g;
};
// a FIERCE eye (Legendary and up - owner: "legendary and up should not have them cutesy eyes"): a dark socket, a
// narrow glowing slit (white-hot core) and a heavy brow plate, slanting down toward the middle of the face.
const fierceEye = (parent, at, n, r, glowHex, browMat) => {
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  parent.add(g);
  parent.updateMatrixWorld(true);
  const wp = new T.Vector3(); g.getWorldPosition(wp);
  const N = V(n[0], n[1], n[2]).normalize();
  g.lookAt(wp.clone().add(N));
  // which local-x side faces the middle of the face (x = 0): its end of the slit + brow sits lower
  g.updateMatrixWorld(true);
  const xw = V(1, 0, 0).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()));
  const inner = Math.sign(-at[0] * xw.x) || 1;
  const tilt = -inner * 0.38;
  const m = (geo, mat, x, y, z, rz) => { const k = new T.Mesh(geo, mat); k.position.set(x, y, z); k.rotation.z = rz; g.add(k); return k; };
  m(blob(r * 1.2, r * 0.62, r * 0.28, 1), P(0x0b0710), 0, 0, 0, tilt);
  m(box(r * 1.3, r * 0.28, r * 0.16), G(glowHex ?? 0xff3a3a), 0, -r * 0.02, r * 0.3, tilt);
  m(box(r * 0.62, r * 0.1, r * 0.16), G(0xffffff), 0, -r * 0.02, r * 0.36, tilt);
  m(box(r * 1.6, r * 0.3, r * 0.45), browMat || S(0x1a1420), 0, r * 0.45, r * 0.22, tilt * 1.35);
  return g;
};
// EYE STYLES that match the creature (owner: "different styles matching what they are"), none of them cute:
//   'slit'    narrow glowing slit + angry brow (beasts, dragons)       'cat'  glowing iris + vertical slit pupil
//   'reptile' round glowing iris, vertical slit, heavy lids (snakes, lizards, turtles)
//   'almond'  sharp glowing almond iris + round pupil under a brow (deer, dogs, ferrets)
//   'deep'    small ember eyes sunk under a heavy shaggy brow (mammoths, yaks, golems)
//   'orb'     big glowing orb with a dark pupil ring (deep-sea fish, aliens, snails)
const styledEye = (style, parent, at, n, r, glowHex, browMat) => {
  if (style === 'slit') return fierceEye(parent, at, n, r, glowHex, browMat);
  const g = new T.Group();
  const q = loc(parent, at);
  g.position.set(q[0], q[1], q[2]);
  parent.add(g);
  parent.updateMatrixWorld(true);
  const wp = new T.Vector3(); g.getWorldPosition(wp);
  g.lookAt(wp.clone().add(V(n[0], n[1], n[2]).normalize()));
  g.updateMatrixWorld(true);
  const xw = V(1, 0, 0).applyQuaternion(g.getWorldQuaternion(new T.Quaternion()));
  const inner = Math.sign(-at[0] * xw.x) || 1;
  const tilt = -inner * 0.3;
  const GL = G(glowHex ?? 0xffa51f), DK = P(0x0b0710), BR = browMat || S(0x1a1420);
  const m = (geo, mat, x, y, z, rz) => { const k = new T.Mesh(geo, mat); k.position.set(x, y, z); k.rotation.z = rz || 0; g.add(k); return k; };
  if (style === 'cat' || style === 'almond') {
    m(blob(r * 1.15, r * 0.66, r * 0.28, 1), DK, 0, 0, 0, tilt);
    m(blob(r * 0.98, r * 0.56, r * 0.16, 1), GL, 0, 0, r * 0.24, tilt);
    if (style === 'cat') m(box(r * 0.14, r * 0.62, r * 0.1), DK, 0, 0, r * 0.38, 0);
    else m(blob(r * 0.3, r * 0.3, r * 0.08, 1), DK, 0, 0, r * 0.38, 0);
    m(ball(r * 0.09, 1), G(0xffffff), r * 0.22 * inner, r * 0.12, r * 0.42);
    m(box(r * 1.5, r * 0.24, r * 0.36), BR, 0, r * 0.48, r * 0.16, tilt * 1.4);
  } else if (style === 'reptile') {
    m(blob(r * 1.05, r * 0.9, r * 0.3, 1), DK, 0, 0, 0);
    m(blob(r * 0.85, r * 0.78, r * 0.18, 1), GL, 0, 0, r * 0.22);
    m(box(r * 0.14, r * 0.74, r * 0.1), DK, 0, 0, r * 0.38, 0);
    m(box(r * 1.7, r * 0.42, r * 0.5), BR, 0, r * 0.52, r * 0.18, tilt * 1.2); // heavy upper lid
    m(box(r * 1.4, r * 0.18, r * 0.4), BR, 0, -r * 0.62, r * 0.12, -tilt * 0.5); // lower lid
  } else if (style === 'deep') {
    m(blob(r * 1.1, r * 0.7, r * 0.3, 1), DK, 0, 0, 0, tilt);
    m(ball(r * 0.34, 1), GL, 0, -r * 0.05, r * 0.2);
    m(ball(r * 0.14, 1), G(0xffffff), 0, -r * 0.05, r * 0.4);
    m(box(r * 1.9, r * 0.5, r * 0.7), BR, 0, r * 0.42, r * 0.3, tilt * 1.6); // shaggy overhanging brow
  } else if (style === 'orb') {
    m(new T.TorusGeometry(r * 0.92, r * 0.16, 5, 14), BR, 0, 0, r * 0.12);
    m(blob(r * 0.9, r * 0.9, r * 0.55, 2), GL, 0, 0, r * 0.1);
    m(blob(r * 0.3, r * 0.3, r * 0.1, 1), DK, 0, -r * 0.12, r * 0.62);
    m(ball(r * 0.1, 1), G(0xffffff), 0, -r * 0.12, r * 0.7);
    m(box(r * 2.0, r * 0.75, r * 1.2), BR, 0, r * 0.62, r * 0.3, tilt * 1.4); // a heavy half-lid: it glares
  }
  return g;
};
// points spread evenly over a sphere (Fibonacci): [x,y,z] unit vectors
const sphereDirs = (n) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + 0.5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996323;
    out.push([Math.cos(a) * r, y, Math.sin(a) * r]);
  }
  return out;
};
// VFX (one spec -> the board's particles AND real Roblox ParticleEmitters / lights in the game):
// fx(part | 'body', [x,y,z] design position, preset, { color, color2, rate, size, speed, light, onPart, ... })
//   onPart: true = emit from the whole part's surface (auras, soul flames off a body) instead of one point.
// Sizes / speeds / accel are in design units (the game converts). Keep <= 6 fx per pet (phones).
const FX_PRESETS = {
  embers:   { tex: 'spark', rate: 12, life: [0.8, 1.6], size: [0.18, 0], speed: [0.6, 1.4], spread: 25, accel: [0, 1.2, 0], color: 0xff8a2a, color2: 0xffd36b, alpha: [0, 1] },
  sparks:   { tex: 'spark', rate: 10, life: [0.25, 0.5], size: [0.14, 0], speed: [2.5, 4], spread: 180, accel: [0, -3, 0], color: 0xffe34d, color2: 0xffffff, alpha: [0, 1] },
  stars:    { tex: 'spark', rate: 6, life: [1.2, 2.2], size: [0.26, 0], speed: [0.15, 0.45], spread: 180, accel: [0, 0, 0], color: 0xffffff, color2: 0x9fd8ff, alpha: [0, 1] },
  smoke:    { tex: 'smoke', rate: 5, life: [1.5, 2.5], size: [0.4, 1.4], speed: [0.5, 1.0], spread: 15, accel: [0, 0.6, 0], color: 0x55505a, color2: 0x2a282e, alpha: [0.35, 1] },
  bubbles:  { tex: 'spark', rate: 5, life: [1.5, 2.5], size: [0.16, 0.22], speed: [0.4, 0.8], spread: 30, accel: [0, 0.8, 0], color: 0xbff4ff, color2: 0xffffff, alpha: [0.2, 1] },
  drip:     { tex: 'spark', rate: 4, life: [0.6, 1.0], size: [0.16, 0.1], speed: [0, 0.2], spread: 5, accel: [0, -6, 0], color: 0x7dff4a, color2: 0x3dbb1f, alpha: [0, 0.6] },
  souls:    { tex: 'spark', rate: 8, life: [1.0, 2.0], size: [0.35, 0], speed: [0.5, 1.0], spread: 20, accel: [0, 1.5, 0], color: 0xb46bff, color2: 0x5a2aff, alpha: [0, 1] },
  flame:    { tex: 'fire', rate: 20, life: [0.4, 0.8], size: [0.5, 0.1], speed: [1.0, 2.0], spread: 10, accel: [0, 2.0, 0], color: 0xff6a1a, color2: 0xffd34a, alpha: [0, 1] },
  glitter:  { tex: 'spark', rate: 10, life: [0.5, 1.0], size: [0.15, 0], speed: [0.3, 0.6], spread: 180, accel: [0, 0, 0], color: 0xffffff, color2: 0xffc8f0, alpha: [0, 1] },
  aura:     { tex: 'spark', rate: 4, life: [1.5, 2.0], size: [1.4, 2.2], speed: [0, 0.1], spread: 180, accel: [0, 0.3, 0], color: 0xff3a5a, color2: 0x8a0a2a, alpha: [0.75, 1] },
  lightning:{ tex: 'spark', rate: 14, life: [0.08, 0.18], size: [0.32, 0.1], speed: [4, 7], spread: 180, accel: [0, 0, 0], color: 0xfff27a, color2: 0xffffff, alpha: [0, 1] },
};
const fxs = [];
const fx = (part, pos, preset, o) => {
  const base = FX_PRESETS[preset];
  const r = Object.assign({}, base, o || {}, { part, pos, preset });
  fxs.push(r);
  return r;
};
// ==== LIB END
