const scene = new THREE.Scene();
scene.background = new THREE.Color(0x030508);
scene.fog = new THREE.FogExp2(0x030508, 0.024);

const camera = new THREE.PerspectiveCamera(72, innerWidth / innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
document.body.appendChild(renderer.domElement);

const fpGroup = new THREE.Group();
const fpArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.55), new THREE.MeshStandardMaterial({ color: 0xdba368, roughness: 0.6 }));
fpArm.position.set(0.32, -0.32, -0.42);
const fpGun = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.14, 1.15), new THREE.MeshPhysicalMaterial({ color: 0x141414, metalness: 0.9, roughness: 0.2 }));
fpGun.position.set(0.32, -0.26, -0.78);
const fpMuzzle = new THREE.PointLight(0xffaa00, 0, 38);
fpMuzzle.position.set(0.32, -0.22, -1.45);
fpGroup.add(fpArm, fpGun, fpMuzzle);
fpGroup.visible = false;
camera.add(fpGroup);

const headLight = new THREE.SpotLight(0xffffee, 26, 58, 0.55, 0.45);
camera.add(headLight); camera.add(headLight.target); headLight.target.position.set(0, 0, -5);
scene.add(camera);

function makePBR(c1, c2, rep) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = c1; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = Math.random() > 0.5 ? c2 : 'rgba(255,255,255,0.06)';
    g.fillRect(Math.random() * 512, Math.random() * 512, 3, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  return t;
}

const gTex = makePBR('#111d14', '#060a07', 24);
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(320, 320),
  new THREE.MeshPhysicalMaterial({ map: gTex, bumpMap: gTex, bumpScale: 0.22, roughness: 0.45, clearcoat: 0.38 })
);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

scene.add(new THREE.HemisphereLight(0x22364d, 0x080e09, 0.72));
const moon = new THREE.DirectionalLight(0x88b4e6, 2.0);
moon.position.set(30, 60, 25); moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -60; moon.shadow.camera.right = 60; moon.shadow.camera.top = 60; moon.shadow.camera.bottom = -60;
scene.add(moon);

const barkTex = makePBR('#24160b', '#120a04', 4);
const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: 0.25, roughness: 0.9 });
const pineMat = new THREE.MeshStandardMaterial({ color: 0x092110, roughness: 0.85 });

for (let i = 0; i < 240; i++) {
  const x = (Math.random() - 0.5) * 150, z = 60 - Math.random() * 130;
  if (Math.abs(x) < 6.5 && z > -22 && z < 62) continue;
  if (z > -24 && z < -6 && x > -38 && x < 8) continue;
  const tr = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 6.5, 10), barkMat); trunk.position.y = 3.25; trunk.castShadow = true;
  const crown = new THREE.Mesh(new THREE.ConeGeometry(2.3, 7.6, 9), pineMat); crown.position.y = 7.6; crown.castShadow = true;
  tr.add(trunk, crown); tr.position.set(x, 0, z); scene.add(tr);
}

const garage = new THREE.Group();
const concreteTex = makePBR('#3a3f45', '#22262a', 6);
const wallMat = new THREE.MeshStandardMaterial({ map: concreteTex, bumpMap: concreteTex, bumpScale: 0.15, roughness: 0.85 });
const metalMat = new THREE.MeshPhysicalMaterial({ color: 0x5c6670, metalness: 0.85, roughness: 0.28, clearcoat: 0.3 });

const backW = new THREE.Mesh(new THREE.BoxGeometry(9.4, 4.5, 0.4), wallMat); backW.position.set(0, 2.25, -4); backW.receiveShadow = true;
const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.5, 8.4), wallMat); leftW.position.set(-4.5, 2.25, 0); leftW.receiveShadow = true;
const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.5, 8.4), wallMat); rightW.position.set(4.5, 2.25, 0); rightW.receiveShadow = true;
const frontL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.5, 0.4), wallMat); frontL.position.set(-3.95, 2.25, 4);
const frontR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.5, 0.4), wallMat); frontR.position.set(3.95, 2.25, 4);
const roof = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.4, 8.8), wallMat); roof.position.set(0, 4.5, 0);

const gate = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.2, 0.22), metalMat);
gate.position.set(0, 2.1, 3.9); gate.visible = false; gate.castShadow = true;

const gLight = new THREE.PointLight(0xffb703, 24, 24, 1.4); gLight.position.set(0, 3.9, 0); gLight.castShadow = true;
const table = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.85, 1.0), barkMat); table.position.set(-2.5, 0.42, -2.6);
const ammoCrate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: 0x2d5a36 })); ammoCrate.position.set(-2.8, 1.1, -2.6);
const tableGun = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.14), new THREE.MeshPhysicalMaterial({ color: 0x151515, metalness: 0.9 })); tableGun.position.set(-1.9, 0.92, -2.6);
garage.add(backW, leftW, rightW, frontL, frontR, roof, gate, gLight, table, ammoCrate, tableGun);
garage.position.set(0, 0, -15);
scene.add(garage);
const house = new THREE.Group();
const hWallMat = new THREE.MeshStandardMaterial({ map: barkTex, color: 0x5c3d28, roughness: 0.85 });
const hBack = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 0.4), hWallMat); hBack.position.set(0, 2.5, -4.5); hBack.receiveShadow = true;
const hLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5, 9.4), hWallMat); hLeft.position.set(-5, 2.5, 0); hLeft.receiveShadow = true;
const hRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5, 9.4), hWallMat); hRight.position.set(5, 2.5, 0); hRight.receiveShadow = true;
const hFrontL = new THREE.Mesh(new THREE.BoxGeometry(4.1, 5, 0.4), hWallMat); hFrontL.position.set(-2.95, 2.5, 4.5);
const hFrontR = new THREE.Mesh(new THREE.BoxGeometry(4.1, 5, 0.4), hWallMat); hFrontR.position.set(2.95, 2.5, 4.5);
const hFrontTop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 0.4), hWallMat); hFrontTop.position.set(0, 3.9, 4.5);
const hRoof = new THREE.Mesh(new THREE.ConeGeometry(7.8, 3.2, 4), new THREE.MeshStandardMaterial({ color: 0x26150e })); hRoof.position.set(0, 6.6, 0); hRoof.rotation.y = Math.PI / 4;
const hLight = new THREE.PointLight(0xff9e3b, 26, 28, 1.3); hLight.position.set(0, 3.4, 1.5);

const kTable = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.5), barkMat); kTable.position.set(-2.2, 0.45, -1.5); kTable.castShadow = true; kTable.receiveShadow = true;
const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.45, 0.06, 24), new THREE.MeshStandardMaterial({ color: 0xf1f1f1, roughness: 0.2 })); plate.position.set(-2.6, 0.93, -1.5);

const pieGroup = new THREE.Group();
const crustMat = new THREE.MeshStandardMaterial({ color: 0xc87d32, roughness: 0.55 });
const meatMat = new THREE.MeshStandardMaterial({ color: 0x591c16, roughness: 0.4 });
const pieBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.36, 0.18, 24), crustMat); pieBase.position.y = 0.09; pieBase.castShadow = true;
const pieFilling = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.04, 24), meatMat); pieFilling.position.y = 0.17;
pieGroup.add(pieBase, pieFilling);
for (let s = -2; s <= 2; s++) {
  const st1 = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.035, 0.055), crustMat); st1.position.set(0, 0.195, s * 0.13);
  const st2 = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.035, 0.76), crustMat); st2.position.set(s * 0.13, 0.195, 0);
  pieGroup.add(st1, st2);
}
pieGroup.position.set(-2.6, 0.96, -1.5);
pieGroup.visible = false;

const bonesGroup = new THREE.Group();
const boneMat = new THREE.MeshStandardMaterial({ color: 0xe8e2d5, roughness: 0.45 });
const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), boneMat); skull.scale.set(0.9, 1.1, 1.05); skull.position.set(0, 0.22, 0);
const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.22), boneMat); jaw.position.set(0, 0.08, 0.08);
const eyeSocketMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
const esL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeSocketMat); esL.position.set(-0.08, 0.22, 0.19);
const esR = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeSocketMat); esR.position.set(0.08, 0.22, 0.19);
bonesGroup.add(skull, jaw, esL, esR);

for (let b = 0; b < 4; b++) {
  const bone = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 10), boneMat);
  shaft.rotation.z = Math.PI / 2;
  const k1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), boneMat); k1.position.x = -0.27;
  const k2 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), boneMat); k2.position.x = 0.27;
  bone.add(shaft, k1, k2);
  bone.position.set((b - 1.5) * 0.14, 0.05, 0.28 + (b % 2) * 0.12);
  bone.rotation.y = (b - 1.5) * 0.45;
  bonesGroup.add(bone);
}
bonesGroup.position.set(-1.55, 0.9, -1.5);
bonesGroup.rotation.y = -Math.PI / 2;
bonesGroup.visible = false;

const pieLamp = new THREE.PointLight(0xff4d4d, 0, 12);
pieLamp.position.set(-2.1, 2.3, -1.5);

house.add(hBack, hLeft, hRight, hFrontL, hFrontR, hFrontTop, hRoof, hLight, kTable, plate, pieGroup, bonesGroup, pieLamp);
house.position.set(-28, 0, -15);
scene.add(house);

const owner = new THREE.Group();
const oSkin = new THREE.MeshStandardMaterial({ color: 0xdba368, roughness: 0.6 });
const oBody = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.25, 0.35), new THREE.MeshStandardMaterial({ color: 0x8c3b2b, roughness: 0.75 })); oBody.position.y = 1.05; oBody.castShadow = true;
const oHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.42), oSkin); oHead.position.y = 1.92; oHead.castShadow = true;
const oArmL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.16), oSkin); oArmL.position.set(-0.42, 1.25, 0);
const oArmR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.16), oSkin); oArmR.position.set(0.42, 1.25, 0);
owner.add(oBody, oHead, oArmL, oArmR);
owner.position.set(-28, 0, -11.5);
owner.visible = false;
scene.add(owner);

const cat = new THREE.Group();
const furMat = new THREE.MeshPhysicalMaterial({ color: 0x040404, roughness: 0.18, metalness: 0.15, clearcoat: 0.85 });
const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f5 });
const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 1.4, 16), furMat); torso.position.y = 1.85; torso.castShadow = true;
const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 20), furMat); head.position.set(0, 2.75, 0.15); head.castShadow = true;
const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), whiteMat); eyeL.position.set(-0.17, 2.85, 0.55);
const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), whiteMat); eyeR.position.set(0.17, 2.85, 0.55);
const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), whiteMat); teeth.position.set(0, 2.52, 0.56);
const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 1.7, 12), furMat); armL.position.set(-0.48, 1.6, 0.1);
const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 1.7, 12), furMat); armR.position.set(0.48, 1.6, 0.1);
const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 1.35, 12), furMat); legL.position.set(-0.22, 0.68, 0);
const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 1.35, 12), furMat); legR.position.set(0.22, 0.68, 0);
cat.add(torso, head, eyeL, eyeR, teeth, armL, armR, legL, legR);
cat.position.set(0, 0, 58); scene.add(cat);
const steamParticles = [];
for (let i = 0; i < 18; i++) {
  const sp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), new THREE.MeshBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.25 }));
  sp.position.set(-30.6 + (Math.random() - 0.5) * 0.4, 1.2 + Math.random() * 0.8, -16.5 + (Math.random() - 0.5) * 0.4);
  sp.visible = false;
  scene.add(sp);
  steamParticles.push(sp);
}

let actx = null, noteIdx = 0;
const deadSilenceNotes = [
  659.25, 698.46, 659.25, 523.25, 493.88, 523.25, 440.00, 0,
  659.25, 698.46, 659.25, 783.99, 698.46, 659.25, 587.33, 0,
  587.33, 659.25, 587.33, 493.88, 440.00, 493.88, 415.30, 0,
  440.00, 493.88, 523.25, 587.33, 659.25, 0, 440.00, 0
];

function unlockAudio() {
  if (!actx) {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    setInterval(() => {
      if (!actx) return;
      const f = deadSilenceNotes[noteIdx % deadSilenceNotes.length]; noteIdx++;
      if (f <= 0) return;
      const t = actx.currentTime;
      const o1 = actx.createOscillator(), o2 = actx.createOscillator(), gn = actx.createGain();
      o1.type = 'sine'; o2.type = 'triangle';
      o1.frequency.setValueAtTime(f, t);
      o2.frequency.setValueAtTime(f * 2.004, t);
      gn.gain.setValueAtTime(0.001, t);
      gn.gain.linearRampToValueAtTime(0.15, t + 0.02);
      gn.gain.exponentialRampToValueAtTime(0.0008, t + 1.1);
      o1.connect(gn); o2.connect(gn); gn.connect(actx.destination);
      o1.start(t); o2.start(t); o1.stop(t + 1.15); o2.stop(t + 1.15);
    }, 390);
  }
  if (actx.state === 'suspended') actx.resume();
}
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', unlockAudio);

function playBang(isShotgun) {
  if (!actx) return;
  const o = actx.createOscillator(), gn = actx.createGain();
  o.type = isShotgun ? 'sawtooth' : 'triangle';
  o.frequency.setValueAtTime(isShotgun ? 160 : 88, actx.currentTime);
  o.frequency.exponentialRampToValueAtTime(16, actx.currentTime + (isShotgun ? 0.55 : 0.24));
  gn.gain.setValueAtTime(isShotgun ? 0.65 : 0.5, actx.currentTime);
  gn.gain.exponentialRampToValueAtTime(0.01, actx.currentTime + (isShotgun ? 0.55 : 0.24));
  o.connect(gn); gn.connect(actx.destination); o.start(); o.stop(actx.currentTime + (isShotgun ? 0.55 : 0.24));
}

const subEl = document.getElementById('sub');
const timeCutEl = document.getElementById('timeCut');
function setSub(txt, col) {
  if (!txt) { subEl.style.display = 'none'; return; }
  subEl.style.display = 'block'; subEl.style.color = col || '#fff'; subEl.innerText = txt;
}

const startTime = performance.now();
let shake = 0, bang1 = false, bang2 = false, shot1 = false, shot2 = false, shot3 = false;

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

function animate(now) {
  requestAnimationFrame(animate);
  const sec = (now - startTime) / 1000;
  const t = now * 0.012;
  camera.rotation.order = 'YXZ';

  if (sec < 6.5) {
    const z = 48 - sec * 9.8;
    camera.position.set(0, 1.7 + Math.abs(Math.sin(t * 1.4)) * 0.09, z);
    cat.position.set(0, 0, z + 9.5);
    cat.rotation.y = Math.PI;
    if (sec > 2.5 && sec < 4.2) {
      camera.rotation.y = Math.PI;
      setSub('ОН ПРЯМО ЗА СПИНОЙ! БЫСТРЕЕ В ГАРАЖ!', '#ff4d4d');
    } else {
      camera.rotation.y = 0;
      setSub('Бегу по лесной тропе... Впереди открытый гараж!', '#adb5bd');
    }
  } else if (sec < 11.5) {
    gate.visible = true;
    gate.position.y = 2.1;
    camera.position.lerp(new THREE.Vector3(-1.4, 1.65, -17.2), 0.12);
    if (sec < 9.2) {
      camera.rotation.y = 0.65;
      setSub('На столе ящик патронов и боевой дробовик! Беру!', '#ffd700');
    } else {
      tableGun.visible = false;
      fpGroup.visible = true;
      camera.rotation.y = Math.PI;
      setSub('Дробовик в руках... Смотрю на ворота...', '#fff');
    }
    cat.position.set(0, 0, -9.5);
    cat.rotation.y = Math.PI;
  } else if (sec < 15.5) {
    camera.position.set(0, 1.65, -17.5);
    camera.rotation.y = Math.PI;
    setSub('КТО-ТО С ГРОХОТОМ ДОЛБИТ В ВОРОТА!', '#ff4d4d');
    if (sec > 12.0 && !bang1) { bang1 = true; playBang(false); shake = 14; gate.rotation.x = 0.15; }
    if (sec > 13.5 && !bang2) { bang2 = true; playBang(false); shake = 18; gate.rotation.x = 0.35; }
    if (sec > 14.5) {
      gate.visible = false;
      cat.position.z = -11 - (sec - 14.5) * 3.5;
      setSub('ВОРОТА ВЫЛОМАНЫ! ОН ЗАХОДИТ!', '#ff2a2a');
    }
  } else if (sec < 20) {
    camera.position.set(0, 1.65, -17.5);
    camera.rotation.y = Math.PI;
    setSub('ОГОНЬ!', '#ffaa00');
    if (sec > 15.8 && !shot1) { shot1 = true; playBang(true); fpMuzzle.intensity = 70; shake = 18; fpGroup.position.z = 0.18; cat.position.z += 1.2; }
    if (sec > 17.0 && !shot2) { shot2 = true; playBang(true); fpMuzzle.intensity = 70; shake = 18; fpGroup.position.z = 0.18; cat.position.z += 1.2; }
    if (sec > 18.2 && !shot3) { shot3 = true; playBang(true); fpMuzzle.intensity = 70; shake = 22; fpGroup.position.z = 0.18; cat.rotation.x = Math.PI / 2; cat.position.y = 0.3; }
    fpMuzzle.intensity *= 0.78;
    fpGroup.position.z *= 0.85;
  } else if (sec < 25.5) {
    const p = (sec - 20) / 5.5;
    if (p < 0.35) {
      const sp = p / 0.35;
      camera.position.set(0, 1.7 + Math.abs(Math.sin(t * 1.4)) * 0.09, -17.5 + sp * 8.0);
      camera.rotation.y = Math.PI;
    } else {
      const sp = (p - 0.35) / 0.65;
      camera.position.set(-sp * 28.0, 1.7 + Math.abs(Math.sin(t * 1.4)) * 0.09, -9.5);
      camera.rotation.y = Math.PI / 2;
    }
    setSub('Выбегаю из гаража... Впереди открытая дверь дома!', '#fff');
  } else if (sec < 32.5) {
    owner.visible = true;
    camera.position.set(-28.0, 1.68, -12.8);
    camera.rotation.y = Math.PI;
    if (sec < 29.0) {
      setSub('Ты: «Стой! Куда ты собираешься выходить?!»', '#90e0ef');
    } else {
      owner.position.z = Math.min(-9.8, owner.position.z + 0.015);
      setSub('Мужик: «В моём гараже только что стреляли...»', '#ffd166');
    }
  } else if (sec < 35.5) {
    setSub('');
    timeCutEl.style.display = 'flex';
  } else {
    timeCutEl.style.display = 'none';
    fpGroup.visible = false;
    headLight.intensity = 0;

    owner.visible = true;
    owner.position.set(-30.6, 0, -17.4);
    owner.rotation.y = 0;

    pieGroup.visible = true;
    bonesGroup.visible = true;
    pieLamp.intensity = 15 + Math.sin(now * 0.015) * 3;

    const zoom = Math.min(1, (sec - 35.5) / 8);
    camera.position.set(-30.1, 1.75 - zoom * 0.15, -14.2 - zoom * 0.8);
    camera.rotation.set(-0.28, 0, 0);

    cat.rotation.x = 0;
    cat.position.set(-28.5, 0, -20.5);
    cat.rotation.y = 0;

    steamParticles.forEach((sp, i) => {
      sp.visible = true;
      sp.position.y += 0.008;
      if (sp.position.y > 2.0) sp.position.y = 1.15 + (i % 3) * 0.1;
    });

    setSub('Спустя 10 минут... На столе стоял мясной пирог, а напротив него лежали человеческие кости...', '#ff4d6d');
    document.getElementById('replayBtn').style.display = 'block';
  }

  if (shake > 0) {
    camera.position.x += (Math.random() - 0.5) * shake * 0.03;
    camera.position.y += (Math.random() - 0.5) * shake * 0.03;
    shake--;
  }
  if (sec < 18.2) {
    armL.rotation.x = Math.sin(t) * 0.5;
    armR.rotation.x = -Math.sin(t) * 0.5;
  }

  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
