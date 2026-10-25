"""python make_trails.py -> trails/Trail<Key>.js (one per Config.Trails key)
TRAIL SHOP card art (owner: "trails too" + "use claude design"): a BLOCK-BUILT runner (cube head, box torso, block
arms + legs) sprinting forward with a huge flowing cape sweeping out behind it like a wing, all in the trail's
colours, with the trail's pattern on the cape (sparkles, flames, frost, slime, stars, runes, feathers).
Ship: bash ship_trails.sh (export -> sa_bake -> icon_render -> upload the photo)."""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))

# body = the runner's colour; cape = colours from the shoulders to the tip; deco = the cape's pattern
TRAILS = {
    "Sparkle": {"body": "f4f6ff", "cape": ["ffffff", "cfe6ff"], "deco": "sparkle", "dc": "ffffff"},
    "Fire": {"body": "ffd84a", "cape": ["ffe04a", "ff5a14"], "deco": "flame", "dc": "ff9a1e"},
    "Hot": {"body": "ff9a2a", "cape": ["ffaa28", "ff2a28"], "deco": "flame", "dc": "ffd23c"},
    "Ice": {"body": "c8f2ff", "cape": ["e6faff", "3c96ff"], "deco": "frost", "dc": "ffffff"},
    "Toxic": {"body": "a8f050", "cape": ["beff50", "28a028"], "deco": "slime", "dc": "8cff3c"},
    "Inferno": {"body": "b42814", "cape": ["ff7a00", "5a0000"], "deco": "flame", "dc": "ffb400"},
    "Rainbow": {"body": "ffffff", "cape": ["ff4a4a", "ffa028", "ffe63c", "50dc50", "3c96ff", "a050ff"], "deco": "sparkle", "dc": "ffffff"},
    "Galaxy": {"body": "8c50dc", "cape": ["b478ff", "28106e", "140a3c"], "deco": "star", "dc": "ffffff"},
    "Legend": {"body": "ffe678", "cape": ["fff096", "ffb400", "ff8c00"], "deco": "star", "dc": "fffad2"},
    "Reborn": {"body": "b478ff", "cape": ["be78ff", "ffc850"], "deco": "rune", "dc": "ffe68c"},
    "Phoenix": {"body": "ffd250", "cape": ["ffdc5a", "ff7a1e", "e6281e"], "deco": "feather", "dc": "ffe678"},
    # (owner 2026-10-25 "i think we need more trails": +9, between and above the first 11)
    "Bubble": {"body": "9ee6ff", "cape": ["c8f4ff", "5ab4ff"], "deco": "bubble", "dc": "ffffff"},
    "Candy": {"body": "ffa0d2", "cape": ["ff78be", "ffffff", "ff78be", "ffffff", "ff50a0"], "deco": "candy", "dc": "ffffff"},
    "Lightning": {"body": "ffe650", "cape": ["fff08c", "3c64ff"], "deco": "bolt", "dc": "fff050"},
    "Moonlight": {"body": "b4c8ff", "cape": ["c8dcff", "283c96", "141e50"], "deco": "moon", "dc": "f0f5ff"},
    "Laser": {"body": "ff3c46", "cape": ["ff6464", "c80014"], "deco": "laser", "dc": "ffdcdc"},
    "Spooky": {"body": "8c3cc8", "cape": ["b45aff", "3c145a"], "deco": "spooky", "dc": "8cff50"},
    "Money": {"body": "64d250", "cape": ["8cf064", "1e8c32"], "deco": "money", "dc": "ffd232"},
    "Diamond": {"body": "c8f5ff", "cape": ["ffffff", "8ce6ff", "50aaf0"], "deco": "gem", "dc": "e6faff"},
    "Void": {"body": "28143c", "cape": ["5a1e8c", "0a0514"], "deco": "void", "dc": "d264ff"},
}

MODEL = r"""
// ---- the trail (from make_trails.py)
const CFG = @CFG@;
const hx = (s) => parseInt(s, 16);
const colAt = (v) => { // the cape colour at v (0 = shoulders, 1 = tip)
  const cs = CFG.cape.map((h) => new T.Color(hx(h)));
  const f = Math.min(cs.length - 1.0001, v * (cs.length - 1));
  const i = Math.floor(f);
  return cs[i].clone().lerp(cs[i + 1], f - i).getHex();
};
const BODY = S(hx(CFG.body));
const BODY2 = S(new T.Color(hx(CFG.body)).multiplyScalar(0.82).getHex());
const DECO = G(hx(CFG.dc));
// the runner leans into the sprint: everything is built upright in this group, then the group tips forward
const fig = new T.Group();
fig.rotation.x = -0.32;
fig.position.set(0, 0.2, 0);
root.add(fig);
// legs (one stepping forward, one kicked back), hips at y = 2
const leg = (x, swing) => {
  const g = new T.Group(); g.position.set(x, 2, 0); g.rotation.x = swing; fig.add(g);
  put(g, box(0.98, 2, 0.98), BODY2, [0, -1, 0]);
};
leg(-0.5, 0.6);
leg(0.5, -0.65);
put(fig, box(2, 2, 1), BODY, [0, 3, 0]); // torso
put(fig, box(1.25, 1.25, 1.25), BODY, [0, 4.68, 0]); // cube head (no face, like the reference)
const arm = (x, swing) => {
  const g = new T.Group(); g.position.set(x, 3.85, 0); g.rotation.x = swing; fig.add(g);
  put(g, box(0.98, 2, 0.98), BODY2, [0, -0.85, 0]);
};
arm(-1.5, 1.05); // the arm on the far side pumps forward
arm(1.5, -0.95);

// THE CAPE: a thick curved sheet from the shoulders, sweeping back (+Z) and fanning out wide like a wing,
// with a ripple along it. Built as bands from the shoulders to the tip, each band its own colour.
const NU = 14, NV = 18, TH = 0.14;
const capeAt = (u, v) => { // u: -1 .. 1 across, v: 0 .. 1 along
  // at the shoulders the cloth lies across them (along X); further out it twists up on its edge like a wing,
  // so from the side the whole sheet shows
  const th = 0.55 + v * 0.75;
  const spread = 1.2 + v * 2.4;
  const fold = Math.sin(u * Math.PI * 2.2 + 0.6) * 0.3 * v; // folds across the cloth, deeper towards the tip
  const cx = v * 1.4, cy = 3.95 + v * 1.0 - v * v * 0.9, cz = 0.62 + v * 3.6;
  const ax = Math.cos(th), ay = Math.sin(th);
  return [cx + u * spread * ax - fold * ay, cy + u * spread * ay + fold * ax + Math.sin(v * 5 + u) * 0.2 * v, cz + fold * 0.8];
};
const band = (v0, v1, mat) => {
  const pos = [], idx = [];
  const nv = 3;
  const rows = [];
  for (let j = 0; j <= nv; j++) {
    const v = v0 + (v1 - v0) * (j / nv);
    const row = [];
    for (let i = 0; i <= NU; i++) {
      const u = -1 + 2 * (i / NU);
      const p = capeAt(u, v);
      // normal = cross of the two directions across the sheet
      const pu = capeAt(u + 0.01, v), pv = capeAt(u, v + 0.01);
      const a = V(pu[0] - p[0], pu[1] - p[1], pu[2] - p[2]), b = V(pv[0] - p[0], pv[1] - p[1], pv[2] - p[2]);
      const n = a.cross(b).normalize().multiplyScalar(TH / 2);
      row.push([p, n]);
    }
    rows.push(row);
  }
  const W = NU + 1;
  // two skins (front + back) and the edges
  for (const s of [1, -1]) {
    const base = pos.length / 3;
    rows.forEach((row) => row.forEach(([p, n]) => pos.push(p[0] + n.x * s, p[1] + n.y * s, p[2] + n.z * s)));
    for (let j = 0; j < nv; j++) for (let i = 0; i < NU; i++) {
      const a = base + j * W + i, b = a + 1, c = a + W, d = c + 1;
      if (s > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
  }
  const F = 0, B = (nv + 1) * W; // front / back skin starts
  const edge = (i0, i1) => { idx.push(F + i0, B + i0, F + i1, F + i1, B + i0, B + i1); idx.push(F + i0, F + i1, B + i0, F + i1, B + i1, B + i0); };
  for (let j = 0; j < nv; j++) { edge(j * W, (j + 1) * W); edge(j * W + NU, (j + 1) * W + NU); }
  if (v0 === 0) for (let i = 0; i < NU; i++) edge(i, i + 1);
  if (v1 === 1) for (let i = 0; i < NU; i++) edge(nv * W + i, nv * W + i + 1);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return put(fig, g, mat, null);
};
const NB = 6;
for (let k = 0; k < NB; k++) band(k / NB, (k + 1) / NB, S(colAt((k + 0.5) / NB)));
// a collar where the cape meets the shoulders
put(fig, box(2.3, 0.34, 0.4), S(colAt(0)), [0, 3.92, 0.55]);

// THE PATTERN on the cape (glow pieces just off its outer skin)
const onCape = (u, v, off) => {
  const p = capeAt(u, v), pu = capeAt(u + 0.01, v), pv = capeAt(u, v + 0.01);
  const n = V(pu[0] - p[0], pu[1] - p[1], pu[2] - p[2]).cross(V(pv[0] - p[0], pv[1] - p[1], pv[2] - p[2])).normalize();
  if (n.x * 0.6 + n.y * 0.5 - n.z * 0.3 < 0) n.negate(); // the skin the camera sees (front-left, above)
  return { p: [p[0] + n.x * off, p[1] + n.y * off, p[2] + n.z * off], n };
};
let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const star4 = (u, v, s, mat) => { // a 4-point sparkle: two thin diamonds crossed
  const { p, n } = onCape(u, v, 0.12);
  const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(0, 0, 1), n); fig.add(g);
  const m1 = new T.Mesh(box(s * 0.22, s, 0.06), mat); m1.rotation.z = 0; g.add(m1);
  const m2 = new T.Mesh(box(s, s * 0.22, 0.06), mat); g.add(m2);
  const m3 = new T.Mesh(box(s * 0.32, s * 0.32, 0.07), mat); m3.rotation.z = Math.PI / 4; g.add(m3);
};
const tipEdge = (fn) => { for (let i = 0; i <= 8; i++) fn(-1 + 2 * (i / 8)); };
if (CFG.deco === 'sparkle') {
  for (let k = 0; k < 9; k++) star4(-0.8 + rnd() * 1.6, 0.2 + rnd() * 0.75, 0.45 + rnd() * 0.35, DECO);
} else if (CFG.deco === 'star') {
  for (let k = 0; k < 16; k++) { const { p } = onCape(-0.9 + rnd() * 1.8, 0.1 + rnd() * 0.88, 0.1); put(fig, ball(0.07 + rnd() * 0.07, 1), DECO, p); }
  for (let k = 0; k < 4; k++) star4(-0.7 + rnd() * 1.4, 0.3 + rnd() * 0.6, 0.55 + rnd() * 0.3, DECO);
} else if (CFG.deco === 'flame' || CFG.deco === 'feather') {
  // tongues of flame (or long feathers) licking off the tip and outer edge
  const FL = G(hx(CFG.dc)), FL2 = G(colAt(1));
  tipEdge((u) => {
    const { p } = onCape(u, 0.98, 0);
    const len = (CFG.deco === 'feather' ? 1.5 : 1.0) + rnd() * 0.7;
    spike(fig, p, [0.25 + u * 0.3, 0.35 + rnd() * 0.3, 1], len, 0.32, rnd() < 0.5 ? FL : FL2, 4);
  });
  for (let k = 0; k < 6; k++) { const v = 0.3 + k * 0.11; const { p } = onCape(1, v, 0); spike(fig, p, [1, 0.5, 0.4], 0.6 + rnd() * 0.5, 0.22, FL, 4); }
  if (CFG.deco === 'feather') for (let k = 0; k < 7; k++) { const { p } = onCape(-0.7 + k * 0.23, 0.55, 0.09); put(fig, box(0.18, 0.06, 1.2), DECO, p, [0.3, 0.15 * (k - 3), 0]); }
  else for (let k = 0; k < 8; k++) { const { p } = onCape(-0.8 + rnd() * 1.6, 0.3 + rnd() * 0.6, 0.6 + rnd() * 1.0); put(fig, box(0.16, 0.16, 0.16), FL, p, [rnd(), rnd(), rnd()]); }
} else if (CFG.deco === 'frost') {
  const IC = P(0xffffff);
  tipEdge((u) => { const { p } = onCape(u, 0.99, 0); spike(fig, p, [0, -0.3, 1], 0.7 + rnd() * 0.5, 0.2, IC, 4); });
  for (let k = 0; k < 5; k++) {
    const { p, n } = onCape(-0.7 + k * 0.35, 0.35 + (k % 2) * 0.3, 0.1);
    const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(0, 0, 1), n); fig.add(g);
    for (let a = 0; a < 3; a++) { const m = new T.Mesh(box(0.9, 0.1, 0.05), DECO); m.rotation.z = a * Math.PI / 3; g.add(m); }
  }
} else if (CFG.deco === 'slime') {
  const SL = G(hx(CFG.dc));
  tipEdge((u) => { const { p } = onCape(u, 0.98, 0); const d = 0.4 + rnd() * 0.9; put(fig, box(0.3, d, 0.3), SL, [p[0], p[1] - d / 2, p[2]]); put(fig, ball(0.22, 1), SL, [p[0], p[1] - d, p[2]]); });
  for (let k = 0; k < 7; k++) { const { p } = onCape(-0.8 + rnd() * 1.6, 0.2 + rnd() * 0.7, 0.15); put(fig, ball(0.12 + rnd() * 0.16, 1), SL, p); }
} else if (CFG.deco === 'rune') {
  for (let k = 0; k < 6; k++) {
    const { p, n } = onCape(-0.7 + (k % 3) * 0.7, 0.4 + Math.floor(k / 3) * 0.3, 0.1);
    const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(0, 0, 1), n); fig.add(g);
    const r = new T.Mesh(box(0.6, 0.6, 0.05), DECO); r.rotation.z = Math.PI / 4; g.add(r);
    const c = new T.Mesh(box(0.34, 0.34, 0.07), S(colAt(0.5))); c.rotation.z = Math.PI / 4; g.add(c);
  }
} else if (CFG.deco === 'bubble') {
  for (let k = 0; k < 12; k++) { const { p } = onCape(-0.9 + rnd() * 1.8, 0.15 + rnd() * 0.85, 0.3 + rnd() * 0.6); put(fig, ball(0.14 + rnd() * 0.22, 2), P(0xdff6ff), p); }
  for (let k = 0; k < 5; k++) { const { p } = onCape(-0.8 + rnd() * 1.6, 0.3 + rnd() * 0.6, 0.12); put(fig, ball(0.07, 1), DECO, p); }
} else if (CFG.deco === 'candy') {
  // sweets stuck on the striped cloth: round lollies with wrapper ends
  for (let k = 0; k < 6; k++) {
    const { p } = onCape(-0.75 + (k % 3) * 0.75, 0.35 + Math.floor(k / 3) * 0.35, 0.18);
    put(fig, ball(0.26, 2), S([0xff3c8c, 0x50dcff, 0xffdc3c][k % 3]), p);
    put(fig, box(0.24, 0.18, 0.08), S(0xffffff), [p[0] - 0.3, p[1], p[2]]);
    put(fig, box(0.24, 0.18, 0.08), S(0xffffff), [p[0] + 0.3, p[1], p[2]]);
  }
} else if (CFG.deco === 'bolt') {
  // zig-zag lightning bolts across the cloth + sparks off the tip
  for (let k = 0; k < 3; k++) {
    const u = -0.6 + k * 0.6;
    const pts = [[u, 0.15], [u + 0.18, 0.4], [u - 0.05, 0.45], [u + 0.15, 0.8]];
    for (let j = 0; j < pts.length - 1; j++) {
      const A = onCape(pts[j][0], pts[j][1], 0.12).p, B = onCape(pts[j + 1][0], pts[j + 1][1], 0.12).p;
      limb(fig, A, B, 0.09, 0.09, DECO, 4);
    }
  }
  tipEdge((u) => { const { p } = onCape(u, 0.98, 0); spike(fig, p, [rnd() - 0.5, rnd() - 0.3, 1], 0.6 + rnd() * 0.6, 0.12, DECO, 3); });
} else if (CFG.deco === 'moon') {
  // a big crescent moon + stars on the night-sky cloth, icicles off the tip
  const { p, n } = onCape(0.1, 0.55, 0.1);
  const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(0, 0, 1), n); fig.add(g);
  for (let a = 0; a < 9; a++) { const t = -1.2 + a * 0.3; const m = new T.Mesh(box(0.22, 0.26, 0.06), DECO); m.position.set(Math.cos(t) * 0.75, Math.sin(t) * 0.75, 0); m.rotation.z = t; g.add(m); }
  for (let k = 0; k < 14; k++) { const q = onCape(-0.9 + rnd() * 1.8, 0.1 + rnd() * 0.88, 0.1).p; put(fig, ball(0.05 + rnd() * 0.06, 1), DECO, q); }
  tipEdge((u) => { const q = onCape(u, 0.99, 0).p; spike(fig, q, [0, -1, 0.3], 0.5 + rnd() * 0.4, 0.14, P(0xdcebff), 4); });
} else if (CFG.deco === 'laser') {
  // glowing laser beams shooting back off the cloth + red sparkles
  for (let k = 0; k < 5; k++) { const u = -0.8 + k * 0.4; const A = onCape(u, 0.25 + rnd() * 0.2, 0.1).p, B = onCape(u + 0.1, 1.15, 0.25).p; limb(fig, A, B, 0.06, 0.06, G(0xff5050), 4); }
  for (let k = 0; k < 7; k++) star4(-0.8 + rnd() * 1.6, 0.2 + rnd() * 0.75, 0.4 + rnd() * 0.3, DECO);
} else if (CFG.deco === 'spooky') {
  // green + purple ghost-flames off the edge, little ghosts and skulls on the cloth
  const FL = G(0x8cff50), FL2 = G(0xc878ff), EYE = P(0x14101e);
  tipEdge((u) => { const { p } = onCape(u, 0.98, 0); spike(fig, p, [0.2 + u * 0.3, 0.5 + rnd() * 0.3, 1], 0.9 + rnd() * 0.6, 0.3, rnd() < 0.5 ? FL : FL2, 4); });
  for (let k = 0; k < 3; k++) { // ghosts: a white blob with two dark eyes, floating off the cloth
    const { p, n } = onCape(-0.6 + k * 0.6, 0.45 + (k % 2) * 0.25, 0.55);
    put(fig, blob(0.32, 0.4, 0.28, 2), P(0xf4f0ff), p);
    [-1, 1].forEach((sx) => put(fig, box(0.08, 0.12, 0.04), EYE, [p[0] + sx * 0.11 + n.x * 0.28, p[1] + 0.08 + n.y * 0.28, p[2] + n.z * 0.28]));
  }
  for (let k = 0; k < 2; k++) { // skulls: a bone-white cube with dark eye holes
    const { p, n } = onCape(-0.3 + k * 0.7, 0.8, 0.3);
    put(fig, box(0.42, 0.38, 0.38), S(0xf0ebdc), p);
    [-1, 1].forEach((sx) => put(fig, box(0.12, 0.12, 0.04), EYE, [p[0] + sx * 0.1 + n.x * 0.21, p[1] + 0.05 + n.y * 0.21, p[2] + n.z * 0.21]));
  }
} else if (CFG.deco === 'money') {
  // dollar bills flapping off the cloth + gold coins
  for (let k = 0; k < 9; k++) { const { p } = onCape(-0.85 + rnd() * 1.7, 0.2 + rnd() * 0.85, 0.25 + rnd() * 0.5); put(fig, box(0.7, 0.04, 0.34), S(0x78dc6e), p, [rnd() - 0.5, rnd() * 3, rnd() - 0.5]); }
  for (let k = 0; k < 8; k++) { const { p } = onCape(-0.85 + rnd() * 1.7, 0.2 + rnd() * 0.8, 0.2 + rnd() * 0.5); put(fig, new T.CylinderGeometry(0.2, 0.2, 0.06, 10), DECO, p, [Math.PI / 2 * rnd(), 0, rnd()]); }
} else if (CFG.deco === 'gem') {
  // big cut diamonds set in the cloth + crystal spikes off the tip
  for (let k = 0; k < 5; k++) { const { p } = onCape(-0.7 + (k % 3) * 0.7, 0.35 + Math.floor(k / 3) * 0.35, 0.15); const o = new T.OctahedronGeometry(0.32, 0); o.scale(1, 1.3, 0.6); put(fig, o, P(0xe6faff), p, [0, 0, 0.3]); }
  tipEdge((u) => { const q = onCape(u, 0.99, 0).p; spike(fig, q, [u * 0.3, 0.2, 1], 0.7 + rnd() * 0.6, 0.22, P(0xb4ebff), 4); });
  for (let k = 0; k < 5; k++) star4(-0.8 + rnd() * 1.6, 0.2 + rnd() * 0.75, 0.4, DECO);
} else if (CFG.deco === 'void') {
  // a swirling purple vortex on the dark cloth, glowing stars and void shards off the tip
  const { p, n } = onCape(0, 0.55, 0.1);
  const g = new T.Group(); g.position.set(...p); g.quaternion.setFromUnitVectors(V(0, 0, 1), n); fig.add(g);
  [[1.0, 0xd264ff], [0.6, 0x8c3cff], [0.25, 0xffffff]].forEach(([r, c]) => {
    for (let a = 0; a < 12; a++) { const t = a * Math.PI / 6 + r; const m = new T.Mesh(box(r * 0.5, 0.1, 0.05), G(c)); m.position.set(Math.cos(t) * r, Math.sin(t) * r, 0); m.rotation.z = t + Math.PI / 2 + 0.4; g.add(m); }
  });
  for (let k = 0; k < 12; k++) { const q = onCape(-0.9 + rnd() * 1.8, 0.1 + rnd() * 0.88, 0.1).p; put(fig, ball(0.05 + rnd() * 0.05, 1), DECO, q); }
  tipEdge((u) => { const q = onCape(u, 0.98, 0).p; spike(fig, q, [u * 0.4, 0.3, 1], 0.8 + rnd() * 0.7, 0.2, G(0x8c3cff), 3); });
}
"""

HEAD = '// META {"name":"Trail%(key)s","rarity":"Common","egg":"Meadow","anim":"None","accent":"#%(acc)s","bg":"#1a1a24","cam":[-7,5,-8],"look":[1,3,2]}\n// ==== MODEL START\n'
TAIL = "// ==== MODEL END\n"

for key, cfg in TRAILS.items():
    out = os.path.join(HERE, "Trail%s.js" % key)
    open(out, "w", encoding="utf-8").write(HEAD % {"key": key, "acc": cfg["cape"][0]} + MODEL.replace("@CFG@", json.dumps(cfg)) + TAIL)
    print(out)
