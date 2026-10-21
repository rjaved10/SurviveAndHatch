// ==== BOSS LIB START
// Boss rigs (BossClient + the boss board): a real SKELETON, not loose pet joints. bone(name, parentName, pos) makes a
// bone whose pivot is at pos (WORLD design units, rest pose); meshes built inside it (with the pet_lib helpers, in
// world coords as always) move with it and with every bone above it. The animations are DATA (anims below) - the
// board and the game play the very same keyframes.
const bones = {}; // name -> group
const boneList = []; // in parent-first order: { name, parent, pos }
const bone = (name, parentName, pos) => {
  const parent = parentName ? bones[parentName] : root;
  const g = new T.Group();
  const pp = parentName ? bones[parentName].userData.joint : [0, 0, 0];
  g.position.set(pos[0] - pp[0], pos[1] - pp[1], pos[2] - pp[2]);
  g.userData.joint = pos;
  parent.add(g);
  bones[name] = g;
  boneList.push({ name, parent: parentName || null, pos });
  parts.push({ name, g, motion: {} });
  return g;
};
// ANIMATIONS: anims[name] = { dur, loop, hit (the moment its blow lands, seconds), keys: [ { t, e, b: { Bone: [x, y, z]
// degrees }, r: { y: lift, f: forward } } ] }. A bone missing from a key is at rest (0, 0, 0) there. e = the easing INTO
// that key: 's' smooth (default), 'o' ease-out (fast then settle: hits), 'i' ease-in (slow then fast: wind-ups
// snapping), 'b' back (overshoots), 'l' linear.
const anims = {};
const anim = (name, o) => { anims[name] = o; };
const animEase = (e, u) => {
  u = Math.min(Math.max(u, 0), 1);
  if (e === 'l') return u;
  if (e === 'o') return 1 - (1 - u) * (1 - u) * (1 - u);
  if (e === 'i') return u * u * u;
  if (e === 'b') { const c = 1.9; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); }
  return u * u * (3 - 2 * u);
};
// the pose of an animation at time t: { bones: { Bone: [x, y, z] degrees }, y, f }
const animPose = (a, t) => {
  const keys = a.keys;
  if (a.loop) t = ((t % a.dur) + a.dur) % a.dur;
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
  const k0 = keys[i], k1 = keys[Math.min(i + 1, keys.length - 1)];
  let u = 0;
  if (k1 !== k0 && k1.t > k0.t) u = animEase(k1.e, (t - k0.t) / (k1.t - k0.t));
  if (a.loop && i === keys.length - 1) { // (wrap back to the first key)
    const k2 = keys[0], span = a.dur - k0.t;
    u = span > 0 ? animEase(k2.e, (t - k0.t) / span) : 0;
    return lerpKey(k0, k2, u);
  }
  return lerpKey(k0, k1, u);
};
const lerpKey = (k0, k1, u) => {
  const out = { bones: {}, y: 0, f: 0 };
  const names = new Set([...Object.keys(k0.b || {}), ...Object.keys(k1.b || {})]);
  names.forEach((n) => {
    const a = (k0.b || {})[n] || [0, 0, 0], b = (k1.b || {})[n] || [0, 0, 0];
    out.bones[n] = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  });
  const r0 = k0.r || {}, r1 = k1.r || {};
  out.y = (r0.y || 0) + ((r1.y || 0) - (r0.y || 0)) * u;
  out.f = (r0.f || 0) + ((r1.f || 0) - (r0.f || 0)) * u;
  return out;
};
// ==== BOSS LIB END
