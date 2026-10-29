// node overlap_check.js <pet.js | dir of pet .js> [more ...] [--three vendor/three.r128.min.js] [--top 25]
//                       [--pairs 12] [--json out.json] [--report out.txt] [--quiet]
// OVERLAP CHECK for block-built pets (owner: "a lot of overlapping going on" - Prism Phoenix's glow feathers crossing
// straight through the dark ones). Builds the pet exactly like pet_export.js, then measures every pair of solid pieces
// (every mesh, in world space, oriented: rotated / mirrored blocks are handled exactly - each piece is its own convex
// hull of planes, and pieces are probed with lines along their own axes, clipped analytically, so thin slabs and
// blades are never missed).
//
// Per pair it measures:
//   cut   = the share of A's lines (along one of A's axes) that pass INTO B and OUT the far side with A going on
//           (A is cut in two by B / sticks out both sides of B). 1.0 = a blade straight through another.
//           A slab sunk into its parent (built flush / embedded so it looks attached) scores ~0 here: its lines enter
//           the parent from one side only.
//   share = the volume both pieces fill / the smaller piece's volume.
//   zf    = area of same-facing faces in the same plane (they z-fight / flicker), design units^2.
// Flags (a pair can have several):
//   THROUGH  both cut >= 0.3, max >= 0.5     they cross each other (each sticks out both sides of the other): THE jumble
//   CROSS    both cut >= 0.3, max < 0.5      a partial crossing
//   SKEWER   one-way cut >= 0.5              one runs through the other (a rod through a body; often on purpose: low)
//   BAND     a band / collar hugging a rod that runs through it (on purpose: scored like 0.1)
//   SHARE    share >= 0.25, shared region >= 0.06 thick   two pieces filling a big shared volume (a slab sunk a little
//                                            into its parent shares a thin layer - normal block building, not flagged)
//   HIDDEN   >= 95% of one inside the other  (invisible: reported, barely scored)
//   BURIED   >= 90% of the clash sits inside a third solid piece (can't be seen: x 0.1)
//   GLOW     a G (Neon) piece in a THROUGH / CROSS / SHARE pair with a solid S / P piece (Neon shows the cut most)
//   ZFIGHT   coplanar same-facing faces of different materials, >= 0.004 units^2
// Severity = colour weight (same material 0.15: one union, invisible; different colours 1; glow vs solid 1.6) x
//            size (bigger pieces show more) x (cut for THROUGH/CROSS, 0.25 cut for SKEWER, + 0.3 share), z-fight
//            0.5 + 4 x area (max 1.5). The pet's SCORE is the sum: "messy" >= 50, "clean" < 25 (the approved
//            examples Puppy / FrostOwl / FireFox score < 5; a tidy 500+ block showpiece lands ~10-25).
// The report groups pairs by the source line(s) that built each piece ("L20<257<226" = helper line 20 called from
// 257, from 226) so the fix can be found fast: loops and helpers show up as one row.
const fs = require('fs');
const path = require('path');

const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const flag = (k) => { const i = argv.indexOf(k); if (i < 0) return false; argv.splice(i, 1); return true; };
const threePath = opt('--three', path.join(__dirname, 'vendor', 'three.r128.min.js'));
const TOP = +opt('--top', 25), NPAIRS = +opt('--pairs', 12);
const jsonOut = opt('--json', null), reportOut = opt('--report', null);
const QUIET = flag('--quiet');
// --ztol: how close two same-facing faces count as "the same plane" (default 0.004; big far scenery - arenas seen from
//   100-250 studs - flickers with gaps a pet would never show: check those with --ztol 0.05)
// --part: only pairs touching these pieces (comma list of joint names, e.g. Temple,Body)
const ZTOL = +opt('--ztol', 0.004);
const ONLY = (opt('--part', '') || '').split(',').filter(Boolean);
global.self = global;
const T = require(path.resolve(threePath));
const lib = fs.readFileSync(path.join(__dirname, 'pet_lib.js'), 'utf8');
const LIB_LINES = (lib + '\n').split('\n').length - 1;

// ---------- build a pet the same way pet_export.js does, remembering which source line made each mesh ----------
const build = (file) => {
  const code = fs.readFileSync(file, 'utf8');
  const meta = JSON.parse(code.match(/\/\/ META (\{.*\})/)[1]);
  const i0 = code.indexOf('// ==== MODEL START');
  const model = code.slice(i0, code.indexOf('// ==== MODEL END'));
  const modelLine0 = code.slice(0, i0).split('\n').length; // file line of "MODEL START"
  const hx = (h) => h.toString(16).padStart(6, '0');
  const cache = {};
  const mk = (k, hex) => cache[k + hex] || (cache[k + hex] = Object.assign(new T.MeshStandardMaterial(), { name: k + '_' + hx(hex), userData: { hex } }));
  const S = (h) => mk('S', h), P = (h) => mk('P', h), G = (h) => mk('G', h);
  const TT = Object.create(T);
  TT.Mesh = class extends T.Mesh {
    constructor(g, m) {
      super(g, m);
      const st = new Error().stack;
      const lines = [];
      for (const mm of st.matchAll(/<anonymous>:(\d+):\d+/g)) {
        const bodyLine = +mm[1] - 2; // new Function puts 2 header lines before the body
        if (bodyLine > LIB_LINES) lines.push(bodyLine - LIB_LINES - 1 + modelLine0);
      }
      this.userData.src = lines; // innermost first
    }
  };
  const fn = new Function('T', 'S', 'P', 'G', lib + '\n' + model + '\nreturn { root, parts, acts, fxs };');
  const { root, parts } = fn(TT, S, P, G);
  root.updateMatrixWorld(true);
  const partOf = (o) => {
    for (let p = o; p && p !== root; p = p.parent) { const j = parts.find((x) => x.g === p); if (j) return j.name; }
    return 'Body';
  };
  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  return { meta, meshes, partOf };
};

// ---------- a piece: local planes (convex hull of its triangles), local box, world matrix ----------
const EPS = 1e-6;
const piece = (o, idx, partOf) => {
  const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
  const a = g.attributes.position.array;
  const n = a.length / 3;
  const lmin = [1e9, 1e9, 1e9], lmax = [-1e9, -1e9, -1e9], c = [0, 0, 0];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
    const v = a[i * 3 + k]; lmin[k] = Math.min(lmin[k], v); lmax[k] = Math.max(lmax[k], v); c[k] += v / n;
  }
  const planes = [], tris = [];
  // a FLAT piece (a decal / circle / ring) has no inside: its centroid sits on its plane, so the centroid test below
  // would pick a random side. Keep its winding normal instead (the side the renderer draws).
  const isFlat = Math.min(lmax[0] - lmin[0], lmax[1] - lmin[1], lmax[2] - lmin[2]) < 1e-4;
  for (let t = 0; t < n; t += 3) {
    const p0 = [a[t * 3], a[t * 3 + 1], a[t * 3 + 2]], p1 = [a[t * 3 + 3], a[t * 3 + 4], a[t * 3 + 5]], p2 = [a[t * 3 + 6], a[t * 3 + 7], a[t * 3 + 8]];
    const u = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], w = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]];
    let nn = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const L = Math.hypot(...nn);
    if (L < 1e-10) continue;
    nn = nn.map((x) => x / L);
    let d = nn[0] * p0[0] + nn[1] * p0[1] + nn[2] * p0[2];
    if (!isFlat && nn[0] * c[0] + nn[1] * c[1] + nn[2] * c[2] > d) { nn = nn.map((x) => -x); d = -d; } // centroid inside
    tris.push({ p: [p0, p1, p2], n: nn, area: L / 2 });
    if (!planes.some((q) => Math.abs(q[0] - nn[0]) < 1e-5 && Math.abs(q[1] - nn[1]) < 1e-5 && Math.abs(q[2] - nn[2]) < 1e-5 && Math.abs(q[3] - d) < 1e-5)) planes.push([nn[0], nn[1], nn[2], d]);
  }
  const M = o.matrixWorld.clone(), Mi = M.clone().invert();
  const sc = new T.Vector3(); M.decompose(new T.Vector3(), new T.Quaternion(), sc);
  const ext = [lmax[0] - lmin[0], lmax[1] - lmin[1], lmax[2] - lmin[2]];
  const flatPiece = Math.min(...ext) < 1e-4;
  // world box
  const wmin = [1e9, 1e9, 1e9], wmax = [-1e9, -1e9, -1e9];
  const v = new T.Vector3();
  for (let i = 0; i < n; i++) {
    v.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]).applyMatrix4(M);
    [v.x, v.y, v.z].forEach((x, k) => { wmin[k] = Math.min(wmin[k], x); wmax[k] = Math.max(wmax[k], x); });
  }
  const mn = o.material.name;
  return {
    idx, o, part: partOf(o), mat: mn, kind: mn[0], planes, tris, lmin, lmax, ext, M, Mi, sc: [Math.abs(sc.x), Math.abs(sc.y), Math.abs(sc.z)],
    flat: flatPiece, wmin, wmax, size: Math.max(...ext.map((e, k) => e * Math.abs([sc.x, sc.y, sc.z][k]))), src: o.userData.src || [],
  };
};

// clip the local segment p0 + t (p1 - p0), t in [0,1], against convex planes -> [t0, t1] or null
const clip = (planes, p0, p1) => {
  let t0 = 0, t1 = 1;
  const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
  for (const q of planes) {
    const num = q[3] - (q[0] * p0[0] + q[1] * p0[1] + q[2] * p0[2]);
    const den = q[0] * d[0] + q[1] * d[1] + q[2] * d[2];
    if (Math.abs(den) < 1e-12) { if (num < -EPS) return null; continue; }
    const t = num / den;
    if (den > 0) t1 = Math.min(t1, t); else t0 = Math.max(t0, t);
    if (t0 > t1) return null;
  }
  return [t0, t1];
};
const xf = (m, p) => { const v = new T.Vector3(p[0], p[1], p[2]).applyMatrix4(m); return [v.x, v.y, v.z]; };

// lines of A along each of its own axes (cached per piece): world segments clipped to A itself
const NL = 9;
const linesOf = (A) => {
  if (A._lines) return A._lines;
  const out = [];
  for (let ax = 0; ax < 3; ax++) {
    const u = (ax + 1) % 3, w = (ax + 2) % 3, arr = [];
    for (let i = 0; i < NL; i++) for (let j = 0; j < NL; j++) {
      const p0 = [0, 0, 0], p1 = [0, 0, 0];
      p0[u] = p1[u] = A.lmin[u] + A.ext[u] * (i + 0.5) / NL;
      p0[w] = p1[w] = A.lmin[w] + A.ext[w] * (j + 0.5) / NL;
      p0[ax] = A.lmin[ax] - 0.01; p1[ax] = A.lmax[ax] + 0.01;
      const c = clip(A.planes, p0, p1);
      if (!c || c[1] - c[0] < 1e-9) continue;
      const a0 = p0.map((x, k) => x + (p1[k] - x) * c[0]), a1 = p0.map((x, k) => x + (p1[k] - x) * c[1]);
      const W0 = xf(A.M, a0), W1 = xf(A.M, a1);
      arr.push({ W0, W1, len: Math.hypot(W1[0] - W0[0], W1[1] - W0[1], W1[2] - W0[2]) });
    }
    out.push(arr);
  }
  A._lines = out;
  // world volume: line length x world cell area (along axis 0)
  const cell = (A.ext[1] / NL) * A.sc[1] * (A.ext[2] / NL) * A.sc[2];
  A.vol = out[0].reduce((s, l) => s + l.len, 0) * cell;
  return out;
};

// A probed by B: cut fraction (best axis) + the fraction of A's volume inside B
const probe = (A, B, pts) => {
  const L = linesOf(A);
  let cut = 0, inFrac = 0, minIn = 1e9, cutSpan = 0;
  const tail = 0.03; // A must go on >= 0.03 units past B on BOTH sides to count as "through"
  for (let ax = 0; ax < 3; ax++) {
    let nCut = 0, inLen = 0, allLen = 0, nHit = 0, cutIn = 0;
    for (const l of L[ax]) {
      allLen += l.len;
      const c = clip(B.planes, xf(B.Mi, l.W0), xf(B.Mi, l.W1));
      if (!c) continue;
      const s = (c[1] - c[0]) * l.len;
      if (s <= 1e-6) continue;
      inLen += s; nHit++;
      if (pts) [0.1, 0.5, 0.9].forEach((f) => { const t = c[0] + (c[1] - c[0]) * f; pts.push(l.W0.map((x, k) => x + (l.W1[k] - x) * t)); });
      if (c[0] * l.len > tail && (1 - c[1]) * l.len > tail) { nCut++; cutIn += c[1] - c[0]; }
    }
    if (L[ax].length && nCut / L[ax].length > cut) { cut = nCut / L[ax].length; cutSpan = cutIn / nCut; }
    if (allLen > 0) inFrac += inLen / allLen / 3;
    if (nHit) minIn = Math.min(minIn, inLen / nHit);
  }
  return { cut, inFrac, minIn, cutSpan };
};

// coplanar same-facing faces (world) of A and B: overlap area
const zfight = (A, B, pts) => {
  const wt = (P) => {
    if (P._wt) return P._wt;
    const nm = new T.Matrix3().getNormalMatrix(P.M);
    P._wt = P.tris.map((t) => {
      const p = t.p.map((q) => xf(P.M, q));
      const n = new T.Vector3(...t.n).applyMatrix3(nm).normalize();
      const u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]], w = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]];
      const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      return { p, n: [n.x, n.y, n.z], d: n.x * p[0][0] + n.y * p[0][1] + n.z * p[0][2], area: Math.hypot(...cr) / 2 };
    });
    return P._wt;
  };
  const ta = wt(A), tb = wt(B);
  let area = 0;
  const inTri = (q, t) => { // q on t's plane: barycentric test
    const [a, b, c] = t.p;
    const v0 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v2 = [q[0] - a[0], q[1] - a[1], q[2] - a[2]];
    const dt = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2];
    const d00 = dt(v0, v0), d01 = dt(v0, v1), d02 = dt(v0, v2), d11 = dt(v1, v1), d12 = dt(v1, v2);
    const inv = 1 / (d00 * d11 - d01 * d01);
    const s = (d11 * d02 - d01 * d12) * inv, r = (d00 * d12 - d01 * d02) * inv;
    return s >= -1e-4 && r >= -1e-4 && s + r <= 1 + 1e-4;
  };
  const K = 6;
  for (const x of ta) for (const y of tb) {
    if (x.n[0] * y.n[0] + x.n[1] * y.n[1] + x.n[2] * y.n[2] < 0.9995) continue;
    if (Math.abs(x.d - y.d) > ZTOL) continue;
    let hit = 0, tot = 0;
    for (let i = 0; i < K; i++) for (let j = 0; j < K - i; j++) {
      const s = (i + 1 / 3) / K, r = (j + 1 / 3) / K;
      const q = [0, 1, 2].map((k) => x.p[0][k] + (x.p[1][k] - x.p[0][k]) * s + (x.p[2][k] - x.p[0][k]) * r);
      // (the point must also lie ON y's plane: two faces a hair off parallel far from the origin have near-equal d
      // but sit apart - arenas are 100s of studs out)
      tot++; if (Math.abs(y.n[0] * q[0] + y.n[1] * q[1] + y.n[2] * q[2] - y.d) <= ZTOL && inTri(q, y)) { hit++; if (pts) pts.push(q); }
    }
    area += x.area * hit / tot;
  }
  return area;
};

// BURIED: the share of the clash's sample points that sit inside some THIRD piece (the clash can't be seen)
const inside = (C, p) => {
  if (p[0] < C.wmin[0] - 0.01 || p[0] > C.wmax[0] + 0.01 || p[1] < C.wmin[1] - 0.01 || p[1] > C.wmax[1] + 0.01 || p[2] < C.wmin[2] - 0.01 || p[2] > C.wmax[2] + 0.01) return false;
  const q = xf(C.Mi, p);
  return C.planes.every((pl) => pl[0] * q[0] + pl[1] * q[1] + pl[2] * q[2] <= pl[3] + 0.01);
};
const buriedFrac = (P, A, B, pts) => {
  if (!pts.length) return 0;
  const step = Math.max(1, Math.floor(pts.length / 60));
  let n = 0, b = 0;
  for (let i = 0; i < pts.length; i += step) {
    n++;
    if (P.some((C) => C !== A && C !== B && !C.flat && C.kind !== 'G' && inside(C, pts[i]))) b++;
  }
  return b / n;
};
const boxHit = (A, B, m) => A.wmin.every((x, k) => x - m <= B.wmax[k] && B.wmin[k] - m <= A.wmax[k]);

const check = (file) => {
  const { meta, meshes, partOf } = build(file);
  const P = meshes.map((o, i) => piece(o, i, partOf));
  const flags = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const A = P[i], B = P[j];
    if (ONLY.length && !ONLY.includes(A.part) && !ONLY.includes(B.part)) continue;
    if (!boxHit(A, B, Math.max(0.005, ZTOL))) continue;
    const same = A.mat === B.mat;
    const glow = (A.kind === 'G') !== (B.kind === 'G');
    const w = same ? 0.15 : glow ? 1.6 : 1;
    const sizeF = Math.min(1.6, Math.max(0.35, Math.sqrt(Math.min(A.size, B.size) / 0.5)));
    let cut = 0, mutual = 0, share = 0, hidden = false, zf = 0, thick = 0, band = false;
    const pts = [], zpts = [];
    if (!A.flat && !B.flat) {
      const ab = probe(A, B, pts), ba = probe(B, A, pts);
      linesOf(A); linesOf(B);
      cut = Math.max(ab.cut, ba.cut);
      // a BAND / collar / ring round a rod (on purpose): the rod is cut right through by a short stretch of the band,
      // and the band is mostly filled by the rod (it hugs it). Not the jumble: scored like a skewer.
      const isBand = (r, b) => r.cut >= 0.85 && r.cutSpan <= 0.4 && b.inFrac >= 0.4;
      band = isBand(ab, ba) || isBand(ba, ab);
      mutual = Math.min(ab.cut, ba.cut); // BOTH stick out of each other: an X / plus crossing (the jumble)
      const inter = (ab.inFrac * A.vol + ba.inFrac * B.vol) / 2;
      share = Math.min(1, inter / Math.max(1e-9, Math.min(A.vol, B.vol)));
      hidden = Math.max(ab.inFrac, ba.inFrac) >= 0.95;
      // how thick the shared region is: a slab sunk 0.03 into its parent shares a THIN layer - normal block building
      thick = Math.min(ab.minIn, ba.minIn);
    }
    if (!same) zf = zfight(A, B, zpts);
    const tags = [], part = { x: 0, s: 0, z: 0, h: 0 };
    if (hidden) { tags.push('HIDDEN'); part.h += 0.05 * w; } else {
      // THROUGH: they cross each other (each sticks out both sides of the other). SKEWER: one runs through the other
      // (a band round a neck, a rod through a body - often on purpose, scored low). CROSS: a partial crossing.
      if (band) { tags.push('BAND'); part.x += w * sizeF * 0.1; }
      else if (mutual >= 0.3) { tags.push(cut >= 0.5 ? 'THROUGH' : 'CROSS'); part.x += w * sizeF * cut; }
      else if (cut >= 0.5) { tags.push('SKEWER'); part.x += w * sizeF * 0.25 * cut; }
      if (share >= 0.25 && thick >= 0.06 && !band) { tags.push('SHARE'); part.s += w * sizeF * 0.3 * share; }
      if (tags.length && glow && (mutual >= 0.3 || (share >= 0.25 && thick >= 0.06))) tags.push('GLOW');
    }
    if (zf >= 0.004) { tags.push('ZFIGHT'); part.z += Math.min(1.5, 0.5 + zf * 4); }
    if (!tags.length) continue;
    // a clash buried inside a third (solid) piece can't be seen: x 0.1 (Neon pieces don't hide anything)
    const bur = (part.x + part.s) > 0 ? buriedFrac(P, A, B, pts) : 0, zbur = part.z > 0 ? buriedFrac(P, A, B, zpts) : 0;
    if (bur >= 0.9) { part.x *= 0.1; part.s *= 0.1; tags.push('BURIED'); }
    if (zbur >= 0.9) { part.z *= 0.1; if (!tags.includes('BURIED')) tags.push('BURIED'); }
    const sev = part.x + part.s + part.z + part.h;
    flags.push({ a: A, b: B, cut, mutual, share, zf, tags, sev, part });
  }
  flags.sort((x, y) => y.sev - x.sev);
  const score = flags.reduce((s, f) => s + f.sev, 0);
  const sum = (k) => +flags.reduce((s, f) => s + f.part[k], 0).toFixed(1);
  const count = (t) => flags.filter((f) => f.tags.includes(t)).length;
  return {
    name: meta.name, file: path.basename(file), rarity: meta.rarity, pieces: P.length, score,
    sCross: sum('x'), sShare: sum('s'), sZf: sum('z'),
    n: flags.filter((f) => !f.tags.includes('HIDDEN') || f.tags.length > 1).length,
    through: count('THROUGH'), cross: count('CROSS'), share: count('SHARE'), glow: count('GLOW'), zfight: count('ZFIGHT'), hidden: count('HIDDEN'),
    groups: (() => { // the same source lines (loops, helpers) -> one row: where to fix
      const gm = {};
      flags.forEach((f) => {
        const ka = `${f.a.part} L${f.a.src.join("<")}`, kb = `${f.b.part} L${f.b.src.join("<")}`;
        const k = ka < kb ? ka + ' | ' + kb : kb + ' | ' + ka;
        const g = gm[k] || (gm[k] = { k, n: 0, sev: 0, tags: {} });
        g.n++; g.sev += f.sev; f.tags.forEach((t) => { g.tags[t] = (g.tags[t] || 0) + 1; });
      });
      return Object.values(gm).sort((x, y) => y.sev - x.sev).slice(0, NPAIRS).map((g) => ({ sev: +g.sev.toFixed(2), n: g.n, tags: Object.entries(g.tags).map(([t, c]) => t + ':' + c).join(' '), k: g.k }));
    })(),
    top: flags.slice(0, NPAIRS).map((f) => ({
      sev: +f.sev.toFixed(2), tags: f.tags.join('+'), cut: +f.cut.toFixed(2), mutual: +f.mutual.toFixed(2), share: +f.share.toFixed(2), zf: +f.zf.toFixed(4),
      a: `${f.a.part}/${f.a.mat} L${f.a.src.join('<')}`, b: `${f.b.part}/${f.b.mat} L${f.b.src.join('<')}`,
    })),
  };
};

// ---------- run ----------
const files = [];
for (const a of argv) {
  if (fs.statSync(a).isDirectory()) fs.readdirSync(a).filter((f) => f.endsWith('.js')).sort().forEach((f) => files.push(path.join(a, f)));
  else files.push(a);
}
const res = [];
for (const f of files) {
  try { res.push(check(f)); } catch (e) { console.error('FAILED', f, e.message); }
}
res.sort((x, y) => y.score - x.score);
let rep = `OVERLAP CHECK  ${new Date().toISOString().slice(0, 10)}  ${res.length} pets  (score = sum of pair severities; messy >= 50, clean < 25)\n\n`;
rep += 'rank  score (cross/share/zfight)  flags  thru cross share glow zfight hidden  pieces  pet\n';
res.forEach((r, i) => {
  rep += `${String(i + 1).padStart(4)}  ${r.score.toFixed(1).padStart(5)} (${r.sCross.toFixed(0).padStart(4)}/${r.sShare.toFixed(0).padStart(3)}/${r.sZf.toFixed(0).padStart(3)})  ${String(r.n).padStart(5)}  ${String(r.through).padStart(4)} ${String(r.cross).padStart(5)} ${String(r.share).padStart(5)} ${String(r.glow).padStart(4)} ${String(r.zfight).padStart(6)} ${String(r.hidden).padStart(6)}  ${String(r.pieces).padStart(6)}  ${r.file.replace('.js', '')} (${r.rarity})\n`;
});
rep += '\n';
res.slice(0, TOP).forEach((r) => {
  rep += `== ${r.file}  score ${r.score.toFixed(1)}\n  -- by source lines (sum sev, pairs, tags):\n`;
  r.groups.forEach((g) => { rep += `  ${g.sev.toFixed(1).padStart(6)} x${String(g.n).padEnd(4)} ${g.tags}\n         ${g.k}\n`; });
  rep += '  -- worst pairs:\n';
  r.top.forEach((t) => { rep += `  ${t.sev.toFixed(2).padStart(5)} ${t.tags.padEnd(20)} cut ${t.cut}/${t.mutual} share ${t.share}${t.zf ? ' zf ' + t.zf : ''}\n        ${t.a}\n     vs ${t.b}\n`; });
});
if (!QUIET) process.stdout.write(rep);
if (reportOut) fs.writeFileSync(reportOut, rep);
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(res, null, 1));
