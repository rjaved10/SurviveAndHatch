"""python bosses/make_boss_board.py bosses/<Boss>.js <out.html>
The boss board: the boss's model + skeleton on a turntable with the pet stud shader, and a button per animation (the
very same keyframes the game plays - BossClient). Auto-plays through every move; drag to turn it."""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CD = os.path.dirname(HERE)
src, out = sys.argv[1], sys.argv[2]
code = open(src, encoding="utf-8").read()
meta = json.loads(re.search(r"// META (\{.*\})", code).group(1))
lib = open(os.path.join(CD, "pet_lib.js"), encoding="utf-8").read()
blib = open(os.path.join(HERE, "boss_lib.js"), encoding="utf-8").read()
model = code[code.index("// ==== MODEL START"):code.index("// ==== MODEL END")]

html = r"""<!doctype html><html><head><meta charset="utf-8"><title>%(name)s - boss board</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
<link href="https://fonts.googleapis.com/css2?family=Lilita+One&display=swap" rel="stylesheet">
<style>
body{margin:0;background:%(bg)s;font-family:'Lilita One',sans-serif;color:#fff;overflow:hidden}
#ui{position:absolute;left:20px;top:16px}
h1{margin:0;font-size:42px} .sub{color:%(accent)s;font-size:17px;margin-top:4px}
#btns{position:absolute;left:20px;bottom:18px;display:flex;flex-wrap:wrap;gap:8px;max-width:96vw}
button{font-family:'Lilita One';font-size:17px;border:0;border-radius:999px;padding:10px 16px;cursor:pointer;
background:rgba(255,255,255,.12);color:#fff;border:2px solid %(accent)s}
button.on{background:%(accent)s;color:#1a0e0a}
#now{position:absolute;right:24px;top:20px;font-size:30px;color:%(accent)s}
</style></head><body>
<canvas id="c"></canvas>
<div id="ui"><h1>%(name)s</h1><div class="sub">drag to turn</div></div>
<div id="now"></div><div id="btns"></div>
<script>
const T = THREE;
const cv = document.getElementById('c');
const W = innerWidth, H = innerHeight;
const r = new T.WebGLRenderer({ canvas: cv, antialias: true });
r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); r.setSize(W, H);
r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping;
const scene = new T.Scene(); scene.background = new T.Color('%(bg)s');
const cam = new T.PerspectiveCamera(36, W / H, 0.1, 400);
cam.position.set(%(cam)s); cam.lookAt(%(look)s);
scene.add(new T.HemisphereLight(0xffe8d8, 0x2a1810, 0.9));
const key = new T.DirectionalLight(0xffffff, 1.2); key.position.set(10, 22, 14); scene.add(key);
const rim = new T.PointLight('%(accent)s', 2.2, 60); rim.position.set(-8, 10, -10); scene.add(rim);
const studU = { value: 0.55 };
const studify = (mat) => {
  mat.flatShading = true;
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uStud = studU;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP;\nuniform float uStud;').replace('#include <color_fragment>', [
      '#include <color_fragment>',
      'vec3 fnS = normalize(cross(dFdx(vSP), dFdy(vSP)));', 'vec3 anS = abs(fnS);',
      'vec2 suv = (anS.x > anS.y && anS.x > anS.z) ? vSP.zy : ((anS.y > anS.z) ? vSP.xz : vSP.xy);',
      'suv *= uStud;', 'vec2 fc = fract(suv); vec2 cell = fc - 0.5; vec2 ac = abs(cell); float dS = max(ac.x, ac.y);',
      'float box = 1.0 - step(0.31, dS);', 'float edge = box * step(0.23, dS);',
      'float lit = (ac.x > ac.y) ? -sign(cell.x) : sign(cell.y);',
      'float seam = 1.0 - smoothstep(0.0, 0.03, min(min(fc.x, 1.0 - fc.x), min(fc.y, 1.0 - fc.y)));',
      'diffuseColor.rgb *= 1.0 + box * 0.06 + edge * lit * 0.32 - seam * 0.14;',
    ].join('\n'));
  };
  return mat;
};
const lin = (hex) => new T.Color(hex).convertSRGBToLinear();
const cache = {};
const S = (hex) => cache['S' + hex] || (cache['S' + hex] = studify(new T.MeshStandardMaterial({ color: lin(hex), roughness: 0.45, metalness: 0.08 })));
const P = (hex) => cache['P' + hex] || (cache['P' + hex] = new T.MeshStandardMaterial({ color: lin(hex), roughness: 0.25 }));
const G = (hex) => cache['G' + hex] || (cache['G' + hex] = new T.MeshBasicMaterial({ color: lin(hex) }));
const { root, bones, boneList, anims, animPose } = (() => {
%(lib)s
%(blib)s
%(model)s
  return { root, bones, boneList, anims, animPose };
})();
const turn = new T.Group(); scene.add(turn); turn.add(root);
const floor = new T.Mesh(new T.CircleGeometry(16, 48), new T.MeshStandardMaterial({ color: 0x2b1a14 }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);
const ring = new T.Mesh(new T.TorusGeometry(15.6, 0.25, 6, 90), new T.MeshBasicMaterial({ color: '%(accent)s' }));
ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; scene.add(ring);
// ---- the animation player (the game's BossClient does the same: crossfade 0.2 s from the last pose)
const D = Math.PI / 180;
let cur = 'Idle', t0 = performance.now() / 1000, from = null, fromT = 0;
let last = { bones: {}, y: 0, f: 0 };
const order = ['Roar', 'Walk', 'LavaSlam', 'Stunned', 'MeteorRain', 'FlameSweep', 'Eruption', 'LeapSlam', 'Flinch', 'Charge', 'Laugh', 'Death', 'Idle'];
let auto = true, autoI = 0;
const btns = document.getElementById('btns');
Object.keys(anims).forEach((n) => {
  const b = document.createElement('button'); b.textContent = n; b.id = 'b_' + n;
  b.onclick = () => { auto = false; play(n); };
  btns.appendChild(b);
});
const autoB = document.createElement('button'); autoB.textContent = 'AUTO'; autoB.onclick = () => { auto = true; }; btns.appendChild(autoB);
function play(n) {
  from = JSON.parse(JSON.stringify(last)); fromT = performance.now() / 1000;
  cur = n; t0 = performance.now() / 1000;
  document.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.id === 'b_' + n));
  document.getElementById('now').textContent = n;
}
play('Idle');
window.hold = (n, t) => { auto = false; if (n !== cur) play(n); from = null; window.holdT = t; };
window.free = () => { window.holdT = null; };
window.setYaw = (v) => { yaw = v; };
window.view = (p, l) => { cam.position.set(p[0], p[1], p[2]); cam.lookAt(l[0], l[1], l[2]); }; // (close-ups for checking faces)
window.hideBone = (n) => { if (bones[n]) bones[n].visible = false; };
let yaw = 0.35, drag = null;
cv.onpointerdown = (e) => { drag = e.clientX; };
onpointerup = () => { drag = null; };
onpointermove = (e) => { if (drag !== null) { yaw += (e.clientX - drag) * 0.01; drag = e.clientX; } };
function fit() {
  const w = innerWidth || 1000, h = innerHeight || 700;
  if (cv.width !== Math.floor(w * r.getPixelRatio())) { r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
}
function frame() {
  fit();
  const now = performance.now() / 1000;
  const a = anims[cur];
  let t = window.holdT != null ? window.holdT : now - t0; // (window.hold('LavaSlam', 1.0) freezes a moment)
  if (!a.loop && t > a.dur + 0.4) {
    if (auto) { play(order[autoI++ %% order.length]); }
    else if (cur !== 'Idle' && cur !== 'Death') play('Idle');
  } else if (a.loop && auto && t > a.dur * 2) { play(order[autoI++ %% order.length]); }
  let pose = animPose(a, Math.min(t, a.dur));
  const k = from ? Math.min(1, (now - fromT) / 0.2) : 1;
  const mixd = { bones: {}, y: from ? from.y + (pose.y - from.y) * k : pose.y, f: from ? from.f + (pose.f - from.f) * k : pose.f };
  boneList.forEach(({ name }) => {
    const p = pose.bones[name] || [0, 0, 0];
    const q = (from && from.bones[name]) || [0, 0, 0];
    const v = [q[0] + (p[0] - q[0]) * k, q[1] + (p[1] - q[1]) * k, q[2] + (p[2] - q[2]) * k];
    mixd.bones[name] = v;
    bones[name].rotation.set(v[0] * D, v[1] * D, v[2] * D);
  });
  // closed eyes while it sleeps (the game swaps the Eyes / Lids pieces the same way - BossClient)
  if (bones.Lids) { bones.Lids.visible = cur === 'Sleep'; if (bones.Eyes) bones.Eyes.visible = cur !== 'Sleep'; }
  if (bones.Gasp) bones.Gasp.visible = cur === 'Wake'; // (the shocked open mouth: only in its take)
  last = mixd;
  root.position.set(0, mixd.y, -mixd.f);
  if (!drag && window.holdT == null) yaw += 0.003;
  turn.rotation.y = yaw;
  r.render(scene, cam);
  requestAnimationFrame(frame);
}
frame();
</script></body></html>"""
page = html % {
    "name": meta["name"], "bg": meta["bg"], "accent": meta["accent"],
    "cam": ",".join(str(x) for x in meta["cam"]), "look": ",".join(str(x) for x in meta["look"]),
    "lib": lib, "blib": blib, "model": model,
}
open(out, "w", encoding="utf-8").write(page)
print("wrote", out)
