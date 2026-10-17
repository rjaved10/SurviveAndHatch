// META {"name":"Radioactive Beetle","rarity":"Cosmic","egg":"Wasteland","anim":"Slime","accent":"#a6ff2e","bg":"#151f10","cam":[0,4.2,15],"look":[0,2.3,0]}
// ==== MODEL START
// RADIOACTIVE BEETLE: a chunky toxic-green beetle. Its domed shell glows with veins of radiation, carries
// yellow + black hazard bands, rows of glowing spots and a radiation warning sign on each wing case, and drips glowing goo. A cute dark head
// with big shiny eyes, a snout with two glowing warning dots, long curved antennae and huge serrated mandibles dripping toxic drool. Its radiation
// aura is an ATOM: two electron rings and three glowing isotope pellets orbit it, under a spinning hazard halo.
const TOX = S(0x63c92c), TOX2 = S(0x3f8f1c), TOX3 = S(0x8fe04a), INK = S(0x23281f), INK2 = S(0x15190f), YEL = S(0xffd21f);
const MET = S(0x4b5560), GOO = G(0xa6ff2e), GOO2 = G(0xd8ff4a);
const SC = [0, 2.15, 0.35], SR = [1.75, 1.45, 2.0]; // shell centre + radii
const TH = 1.95; // how far down the shell halves reach
// a point on the shell surface in direction d (and its outward normal)
const onShell = (d, out) => {
  const v = V(d[0], d[1], d[2]).normalize();
  const k = out || 1;
  return { p: [SC[0] + v.x * SR[0] * k, SC[1] + v.y * SR[1] * k, SC[2] + v.z * SR[2] * k], n: V(v.x / SR[0], v.y / SR[1], v.z / SR[2]).normalize() };
};
const lie = (m, n) => { m.quaternion.setFromUnitVectors(V(0, 1, 0), n); return m; }; // lay a flat piece on a surface
// ---- SHELL HALVES (WingN / WingP: they burst open for tricks)
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.05, SC[1] + 0.3, SC[2] + 0.6], { type: 'wing', sd });
  const g = new T.SphereGeometry(1, 14, 9, sd < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI, 0, TH);
  g.scale(SR[0], SR[1], SR[2]);
  put(w, g, TOX, [SC[0] + sd * 0.04, SC[1], SC[2]]);
  // seam ridge down the middle of the back
  const ridge = curvePts([[sd * 0.1, SC[1] + 0.6, SC[2] - 1.9], [sd * 0.1, SC[1] + SR[1] + 0.02, SC[2] - 0.2], [sd * 0.1, SC[1] + 1.0, SC[2] + 1.6], [sd * 0.1, SC[1] - 0.2, SC[2] + 2.0]], 10);
  chain(w, ridge, 0.1, 0.1, TOX2, 5);
  // the HAZARD BAND: yellow + black blocks round the rim
  const rimY = Math.cos(TH);
  for (let k = 0; k <= 12; k++) {
    const ph = -Math.PI / 2 + (k / 12) * Math.PI;
    const d = [sd * Math.cos(ph) * Math.sin(TH - 0.18), Math.cos(TH - 0.18), Math.sin(ph) * Math.sin(TH - 0.18)];
    const s = onShell(d, 1.02);
    const m = lie(put(w, box(0.42, 0.07, 0.3), k % 2 ? INK : YEL, s.p), s.n);
    m.rotateY(ph * sd);
  }
  // rim lip
  const rim = new T.TorusGeometry(1, 0.07, 4, 24, Math.PI);
  rim.rotateX(Math.PI / 2); rim.rotateY(sd < 0 ? -Math.PI / 2 : Math.PI / 2);
  rim.scale(SR[0] * Math.sin(TH), 1, SR[2] * Math.sin(TH));
  put(w, rim, TOX2, [SC[0] + sd * 0.04, SC[1] + SR[1] * rimY, SC[2]]);
  // RADIATION SIGN: a yellow disc with three black blades
  const rs = onShell([sd * 0.62, 0.78, -0.05], 1.0);
  const badge = new T.Group();
  const bq = loc(w, rs.p);
  badge.position.set(bq[0], bq[1], bq[2]);
  badge.quaternion.setFromUnitVectors(V(0, 1, 0), rs.n);
  w.add(badge);
  // (a dark-red warning triangle with an orange disc and the three-blade sign)
  put(badge, new T.CylinderGeometry(0.82, 0.82, 0.08, 3), S(0x8a2a1c), [0, 0.02, 0], [0, sd * 0.4 + Math.PI, 0]);
  put(badge, new T.CylinderGeometry(0.42, 0.42, 0.1, 12), S(0xff7a1f), [0, 0.05, 0]);
  for (let k = 0; k < 3; k++) {
    const a = k * (Math.PI * 2 / 3) + Math.PI / 2;
    put(badge, new T.CylinderGeometry(0.34, 0.34, 0.06, 5, 1, false, -0.45, 0.9), S(0x8a2a1c), [0, 0.09, 0], [0, a, 0]);
  }
  put(badge, new T.CylinderGeometry(0.1, 0.1, 0.1, 8), S(0xff7a1f), [0, 0.11, 0]);
  put(badge, new T.CylinderGeometry(0.07, 0.07, 0.12, 8), S(0x8a2a1c), [0, 0.12, 0]);
  // a row of glowing spots running along the shell
  [[0.12, 0.98, -0.2], [0.13, 0.93, 0.35], [0.2, 0.75, 0.65], [0.3, 0.5, -0.82], [0.28, 0.82, -0.52]].forEach((d, k) => {
    const s2 = onShell([sd * d[0], d[1], d[2]], 1.0);
    lie(put(w, flat(k % 2 ? 0.15 : 0.2, 0.05, k % 2 ? 0.15 : 0.2, 1), k % 2 ? GOO2 : GOO, s2.p), s2.n);
  });
  // glowing radiation veins
  const vein = (dirs) => {
    const pts = dirs.map((d) => onShell([sd * d[0], d[1], d[2]], 1.005).p);
    for (let i = 0; i < pts.length - 1; i++) limb(w, pts[i], pts[i + 1], 0.06, 0.05, GOO, 4);
  };
  vein([[0.25, 0.95, -0.45], [0.5, 0.75, -0.7], [0.75, 0.45, -0.75], [0.9, 0.15, -0.55]]);
  vein([[0.3, 0.9, 0.45], [0.55, 0.65, 0.55], [0.6, 0.6, 0.85], [0.85, 0.25, 0.75]]);
  vein([[0.95, 0.25, 0.0], [0.9, 0.35, 0.25], [0.95, 0.05, 0.4]]);
  // dripping goo off the rim (drop + a fatter bead below, all joined)
  [[-1.1, 0.52], [0.25, 0.6], [1.15, 0.48]].forEach(([ph, len]) => {
    const d = [sd * Math.cos(ph) * Math.sin(TH), Math.cos(TH), Math.sin(ph) * Math.sin(TH)];
    const s = onShell(d, 1.0);
    put(w, blob(0.13, len, 0.13, 1), GOO, [s.p[0], s.p[1] - len * 0.6, s.p[2]]);
    put(w, ball(0.16, 1), GOO, [s.p[0], s.p[1] - len * 1.2, s.p[2]]);
  });
});
// underside + belly plates
put(root, blob(1.5, 0.75, 1.85, 1), INK, [0, 1.35, 0.4]);
for (let k = 0; k < 4; k++) put(root, blob(1.1 - k * 0.12, 0.2, 0.32, 1), k % 2 ? INK2 : MET, [0, 0.82, -0.6 + k * 0.55]);
// thorax collar between head and shell
put(root, blob(1.25, 0.82, 0.75, 1), INK, [0, 1.75, -1.55]);
put(root, blob(1.3, 0.25, 0.5, 1), TOX2, [0, 2.35, -1.55]);
[-1, 1].forEach((sd) => spike(root, [sd * 1.05, 2.15, -1.55], [sd * 1, 0.6, -0.3], 0.55, 0.18, TOX2, 5));
// ---- HEAD (nods; cute eyes, glowing dots, antennae)
const head = joint('Head', [0, 1.75, -1.9], { type: 'move', axis: [1, 0, 0], amp: 0.07, speed: 2.4 });
put(head, blob(1.12, 0.95, 0.9, 2), INK, [0, 1.85, -2.45]);
put(head, blob(0.95, 0.35, 0.7, 1), TOX2, [0, 2.6, -2.3]); // brow plate
[-1, 1].forEach((sd) => {
  eye(head, [sd * 0.46, 2.0, -3.2], [sd * 0.4, 0.12, -1], 0.36, 0x1d4a12);
  const ck = put(head, flat(0.18, 0.05, 0.13, 1), P(0x9dff6a), [sd * 0.78, 1.62, -2.98]);
  ck.quaternion.setFromUnitVectors(V(0, 1, 0), V(sd * 0.6, 0, -1).normalize());
  // antennae, bent, glowing tips
  const ap = curvePts([[sd * 0.5, 2.55, -2.6], [sd * 1.15, 2.95, -2.85], [sd * 1.75, 3.45, -2.7], [sd * 2.0, 4.0, -2.45], [sd * 1.85, 4.35, -2.3]], 8);
  chain(head, ap, 0.11, 0.05, INK2, 5);
  put(head, ball(0.15, 1), GOO2, ap[ap.length - 1]);
});
const smile = new T.TorusGeometry(0.15, 0.035, 4, 10, Math.PI);
smile.rotateZ(Math.PI);
put(head, smile, P(0x9dff6a), [0, 1.48, -3.28]);
// a green snout ridge with two glowing dots (like little warning lights)
put(head, blob(0.42, 0.3, 0.55, 1), TOX2, [0, 2.3, -2.95], [0.5, 0, 0]);
[-1, 1].forEach((sd) => put(head, ball(0.1, 1), GOO2, [sd * 0.17, 2.45, -3.3]));
// glowing drool
[[-0.2, 0.3, 0], [0.05, 0.48, 0.06], [0.28, 0.22, -0.02]].forEach(([x, len, dz]) => {
  put(head, blob(0.1, len, 0.1, 1), GOO, [x, 1.38 - len * 0.8, -3.2 + dz]);
  put(head, ball(0.12, 1), GOO2, [x, 1.38 - len * 1.6, -3.2 + dz]);
});
// ---- MANDIBLES (pinch), serrated, glowing tips
[-1, 1].forEach((sd) => {
  const m = joint(sd < 0 ? 'MandN' : 'MandP', [sd * 0.55, 1.4, -2.9], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 2.6, phase: sd });
  put(m, ball(0.26, 1), MET, [sd * 0.55, 1.4, -2.9]);
  const mp = curvePts([[sd * 0.55, 1.4, -2.9], [sd * 1.05, 1.32, -3.45], [sd * 0.85, 1.28, -4.1], [sd * 0.25, 1.32, -4.35]], 7);
  chain(m, mp, 0.24, 0.1, INK2, 6);
  for (let i = 2; i < 7; i += 2) spike(m, mp[i], [-sd * 0.8, 0.1, -0.3], 0.28, 0.08, S(0xe9f0d0), 4);
  spike(m, mp[mp.length - 1], [-sd * 1, 0, -0.25], 0.32, 0.09, GOO2, 5);
  put(m, blob(0.07, 0.22, 0.07, 1), GOO, [mp[4][0], mp[4][1] - 0.25, mp[4][2]]);
});
// ---- SIX LEGS (spiky, chunky glowing-toed feet)
[[-1.1, 'F'], [0.3, ''], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const hip = [sd * 1.15, 1.25, z];
    const L = joint(nm, hip, { type: 'leg', phase: (fb === '' ? -sd : sd) });
    const dz = fb === 'F' ? -0.35 : fb === 'B' ? 0.35 : 0;
    const knee = [sd * 2.35, 1.95, z + dz * 1.3];
    const foot = [sd * 3.0, 0.18, z + dz * 2.2];
    put(L, ball(0.24, 1), INK, hip);
    limb(L, hip, knee, 0.27, 0.22, INK2, 6);
    put(L, blob(0.2, 0.12, 0.42, 1), TOX2, [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2 + 0.2, (hip[2] + knee[2]) / 2]);
    put(L, ball(0.25, 1), TOX2, knee);
    spike(L, knee, [sd * 0.5, 1, 0], 0.32, 0.09, TOX2, 4);
    limb(L, knee, foot, 0.22, 0.15, INK2, 6);
    put(L, blob(0.3, 0.18, 0.38, 1), INK, foot);
    for (let k = -1; k <= 1; k++) spike(L, [foot[0] + k * 0.14, 0.12, foot[2] - 0.25], [k * 0.3, -0.25, -1], 0.24, 0.07, GOO, 4);
  });
});
// ---- THE ATOM AURA: two electron rings (counter-spinning) with electrons, three isotope pellets orbiting
const orb = joint('Orbit', [0, 2.3, 0.2], { type: 'move', axis: [0, 1, 0], spin: 1.3 });
const R1 = new T.TorusGeometry(3.05, 0.05, 4, 48);
R1.rotateX(Math.PI / 2); R1.rotateZ(0.32);
put(orb, R1, GOO, [0, 2.3, 0.2]);
[0, Math.PI].forEach((a) => {
  const p = V(Math.cos(a) * 3.05, 0, Math.sin(a) * 3.05).applyAxisAngle(V(0, 0, 1), 0.32);
  put(orb, ball(0.2, 1), GOO2, [p.x, 2.3 + p.y, 0.2 + p.z]);
});
[0.6, 2.7, 4.8].forEach((a, k) => { // isotope pellets (glowing capsules with dark caps)
  const p = [Math.cos(a) * 2.55, 2.3 + (k - 1) * 0.35, 0.2 + Math.sin(a) * 2.55];
  put(orb, blob(0.2, 0.36, 0.2, 1), GOO, p, [0.3, a, 0.4]);
  put(orb, blob(0.22, 0.08, 0.22, 1), MET, [p[0], p[1] + 0.33, p[2]], [0.3, a, 0.4]);
});
const orb2 = joint('Orbit2', [0, 2.3, 0.2], { type: 'move', axis: [0, 1, 0], spin: -0.9 });
const R2 = new T.TorusGeometry(3.3, 0.045, 4, 52);
R2.rotateX(Math.PI / 2); R2.rotateX(-0.42);
put(orb2, R2, GOO2, [0, 2.3, 0.2]);
[Math.PI / 2, -Math.PI / 2].forEach((a) => {
  const p = V(Math.cos(a) * 3.3, 0, Math.sin(a) * 3.3).applyAxisAngle(V(1, 0, 0), -0.42);
  put(orb2, ball(0.18, 1), GOO, [p.x, 2.3 + p.y, 0.2 + p.z]);
});
// ---- HAZARD HALO: a spinning glowing ring of little radiation blades above its back
const halo = joint('Halo', [0, 4.2, 0.3], { type: 'move', axis: [0, 1, 0], spin: 1.6 });
const HR = new T.TorusGeometry(0.85, 0.07, 5, 24);
HR.rotateX(Math.PI / 2);
put(halo, HR, GOO2, [0, 4.2, 0.3]);
for (let k = 0; k < 6; k++) {
  const a = (k / 6) * Math.PI * 2;
  spike(halo, [Math.cos(a) * 0.85, 4.2, 0.3 + Math.sin(a) * 0.85], [Math.cos(a), 0.6, Math.sin(a)], 0.36, 0.1, k % 2 ? YEL : GOO, 4);
}
// ---- ITS OWN TRICKS
act('Toxic Stomp', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.35, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'lift', a: 0.9, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.08, c: 'wave', f: 10, t0: 0.9, t1: 1.6 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.6, c: 'bump', t0: 0, t1: 0.9 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 2, c: 'ramp', t0: 0.85, t1: 2.0 },
  { p: 'Halo', k: 'lift', a: 0.5, c: 'bump', t0: 0.85, t1: 1.8 },
]);
act('Mandible Snap', 1.6, [
  { p: 'MandN', k: 'rot', ax: [0, 1, 0], a: 0.45, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'MandP', k: 'rot', ax: [0, 1, 0], a: -0.45, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.06, c: 'wave', f: 4, t0: 0, t1: 1.6 },
]);
act('Meltdown Flare', 2.6, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0.05, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0.05, t1: 2.5 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 12, t0: 0.4, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.1, c: 'wave', f: 12, t0: 0.4, t1: 2.2 },
  { p: 'body', k: 'lift', a: 0.8, c: 'bump', t0: 0.3, t1: 2.3 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Orbit2', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
]);
act('Goo Shake', 1.7, [
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.22, c: 'wave', f: 4, t0: 0, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.15, c: 'wave', f: 2, t0: 0, t1: 1.7 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.25, c: 'wave', f: 4, t0: 0.1, t1: 1.6 },
]);
// ==== MODEL END
