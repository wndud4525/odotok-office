/* 비서실 3D 워크스테이션 — 파랑이(ㅂ)·오도독밤·옥수수·감 4팀이 책상에 앉아 일하는 장면.
   Three.js r128 + OrbitControls. 손가락/마우스로 360° 회전, 팀 방향에서 배지·카드 하이라이트. */
(function () {
  "use strict";
  var canvas = document.getElementById("hero3d");
  var host = document.getElementById("heroMedia");
  var poster = document.getElementById("heroImg");
  if (!canvas || !host || !window.THREE) return;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  } catch (e) { return; }
  if (!renderer || !renderer.getContext()) return;

  var TEAMS = [
    { id: "sec", label: "비서팀 · 12월 일정·알람 챙기는 중" },
    { id: "exam", label: "엔클팀 · 오사카 2박 3일 특가 보는 중" },
    { id: "design", label: "디자인팀 · 웹앱·웹툰 다듬는 중" },
    { id: "etc", label: "기타팀 · 모임·원고 챙기는 중" }
  ];

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0xE4DCCC);

  var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);
  var RADIUS = 5.85, CAM_Y = 1.84, TARGET_Y = 0.98;
  camera.position.set(0, CAM_Y, RADIUS);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
  if (THREE.ACESFilmicToneMapping !== undefined) {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
  }

  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.set(0, TARGET_Y, 0);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.09;
  controls.rotateSpeed = 0.32;
  controls.minPolarAngle = Math.PI * 0.30;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.update();

  /* ── 조명 ─────────────────────────────────────────── */
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xE4DCCB, 0.55));
  var key = new THREE.DirectionalLight(0xFFFFFF, 0.62);
  key.position.set(3.2, 5.6, 3.8);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5; key.shadow.camera.right = 5;
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5;
  key.shadow.radius = 3;
  scene.add(key);
  var fill = new THREE.DirectionalLight(0xFFFFFF, 0.26);
  fill.position.set(-4.5, 3.2, -3.6);
  scene.add(fill);

  /* ── 재료 ─────────────────────────────────────────── */
  function clay(color) {
    return new THREE.MeshStandardMaterial({ color: color, roughness: 0.82, metalness: 0.02 });
  }
  function smooth(color, rough, metal) {
    return new THREE.MeshStandardMaterial({ color: color, roughness: rough === undefined ? 0.4 : rough, metalness: metal === undefined ? 0.35 : metal });
  }
  var MAT = {
    desk: clay(0xFFFFFF),
    deskEdge: clay(0xEBE3D4),
    silver: smooth(0xCFD2D6, 0.34, 0.55),
    silverDark: smooth(0xBFC3C8, 0.4, 0.5),
    screen: new THREE.MeshStandardMaterial({ color: 0x2F4B66, roughness: 0.25, metalness: 0.1, emissive: 0x2A6FA8, emissiveIntensity: 0.55 }),
    black: smooth(0x2A2A2C, 0.55, 0.1),
    eye: new THREE.MeshStandardMaterial({ color: 0x14100F, roughness: 0.3, metalness: 0.0 }),
    eyeWhite: clay(0xFFFFFF),
    floor: new THREE.MeshStandardMaterial({ color: 0xF3ECDF, roughness: 0.95, metalness: 0 })
  };

  function ell(mat, sx, sy, sz, x, y, z) {
    var m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), mat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function box(mat, w, h, d, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  /* ── 바닥 ─────────────────────────────────────────── */
  var platform = new THREE.Mesh(new THREE.CylinderGeometry(3.02, 3.02, 0.12, 64), MAT.floor);
  platform.position.y = -0.06;
  platform.receiveShadow = true;
  scene.add(platform);

  /* ── 가운데 기둥(반대편 팀을 가려 한 팀에 집중) ────────── */
  var pod = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 1.3, 40), MAT.desk);
  pod.position.y = 0.65;
  pod.castShadow = true; pod.receiveShadow = true;
  scene.add(pod);
  var potTop = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 40), MAT.deskEdge);
  potTop.position.y = 1.31;
  potTop.receiveShadow = true;
  scene.add(potTop);
  var plantPot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.18, 24), clay(0xE3D6C2));
  plantPot.position.y = 1.41;
  plantPot.castShadow = true;
  scene.add(plantPot);
  var leafMat = clay(0x7DBF8A);
  [[0, 0.32, 0, 0.02], [0.09, 0.26, 0.05, 0.5], [-0.08, 0.25, -0.04, -0.6]].forEach(function (p) {
    var leaf = ell(leafMat, 0.075, 0.15, 0.055, p[0], p[1] + 0.31, p[2]);
    leaf.rotation.z = p[3];
    scene.add(leaf);
  });

  var DESK_TOP = 0.74;

  /* ── 캐릭터 ───────────────────────────────────────── */
  function eyes(group, y, z, gap, scale) {
    var s = scale || 1;
    [-gap, gap].forEach(function (x) {
      var e = ell(MAT.eye, 0.072 * s, 0.115 * s, 0.048 * s, x, y, z);
      group.add(e);
      var hl = ell(MAT.eyeWhite, 0.022 * s, 0.022 * s, 0.014 * s, x - 0.012 * s, y + 0.045 * s, z + 0.032 * s);
      group.add(hl);
    });
  }

  function charBul() {
    var g = new THREE.Group();
    var blue = clay(0x2E7DF6);
    g.add(ell(blue, 0.42, 0.6, 0.3, 0, 0.55, 0));
    g.add(ell(blue, 0.145, 0.28, 0.25, -0.235, 0.95, 0));
    g.add(ell(blue, 0.145, 0.28, 0.25, 0.235, 0.95, 0));
    eyes(g, 0.64, 0.272, 0.135, 1.05);
    return g;
  }

  function charBam() {
    var g = new THREE.Group();
    var brown = clay(0xB37A4B);
    var tan = clay(0xE8C89A);
    g.add(ell(brown, 0.34, 0.36, 0.32, 0, 0.36, 0));
    g.add(ell(tan, 0.3, 0.16, 0.3, 0, 0.13, 0));
    var tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.14, 20), brown);
    tip.position.set(0, 0.72, 0);
    tip.castShadow = true;
    g.add(tip);
    eyes(g, 0.4, 0.29, 0.125, 0.95);
    return g;
  }

  function charCorn() {
    var g = new THREE.Group();
    var yellow = clay(0xFFD24A);
    var green = clay(0x6FBF73);
    g.add(ell(yellow, 0.235, 0.42, 0.235, 0, 0.44, 0));
    for (var r = 0; r < 3; r++) {
      for (var c = -1; c <= 1; c++) {
        g.add(ell(clay(0xFFE38A), 0.052, 0.05, 0.02, c * 0.1, 0.3 + r * 0.16, 0.215));
      }
    }
    var leafL = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 14), green);
    leafL.position.set(-0.14, 0.1, 0); leafL.rotation.z = 0.5; leafL.castShadow = true;
    g.add(leafL);
    var leafR = leafL.clone(); leafR.position.x = 0.14; leafR.rotation.z = -0.5; g.add(leafR);
    var tuft = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 12), green);
    tuft.position.set(0, 0.9, 0);
    tuft.castShadow = true;
    g.add(tuft);
    eyes(g, 0.5, 0.22, 0.105, 0.9);
    return g;
  }

  function charGam() {
    var g = new THREE.Group();
    var orange = clay(0xFF8A3D);
    var leaf = clay(0x63B36A);
    g.add(ell(orange, 0.33, 0.32, 0.31, 0, 0.33, 0));
    var top = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.1, 18), leaf);
    top.position.set(0, 0.63, 0);
    top.castShadow = true;
    g.add(top);
    eyes(g, 0.36, 0.27, 0.12, 0.92);
    return g;
  }

  /* ── 책상 + 노트북 ─────────────────────────────────── */
  function makeDesk() {
    var g = new THREE.Group();
    var top = box(MAT.desk, 1.42, 0.06, 0.86, 0, DESK_TOP, 0);
    g.add(top);
    g.add(box(MAT.deskEdge, 1.46, 0.022, 0.9, 0, DESK_TOP - 0.04, 0));
    g.add(box(MAT.desk, 0.06, 0.68, 0.7, -0.62, DESK_TOP - 0.37, 0));
    g.add(box(MAT.desk, 0.06, 0.68, 0.7, 0.62, DESK_TOP - 0.37, 0));
    g.add(box(MAT.deskEdge, 0.9, 0.05, 0.5, 0, DESK_TOP - 0.36, -0.02));

    var base = box(MAT.silver, 0.62, 0.028, 0.42, 0, DESK_TOP + 0.044, 0.2);
    g.add(base);
    g.add(box(MAT.silverDark, 0.5, 0.006, 0.28, 0, DESK_TOP + 0.06, 0.19));

    var lid = new THREE.Group();
    lid.position.set(0, DESK_TOP + 0.058, -0.01);
    lid.rotation.x = -0.16;
    var panel = box(MAT.silver, 0.62, 0.36, 0.022, 0, 0.18, 0);
    lid.add(panel);
    var logo = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 10, 26), MAT.silverDark);
    logo.position.set(0, 0.18, 0.016);
    logo.rotation.z = 0.4;
    lid.add(logo);
    g.add(lid);
    // 화면(캐릭터 쪽) 은은한 빛
    var glow = new THREE.PointLight(0x4E9BE8, 0.5, 1.4);
    glow.position.set(0, DESK_TOP + 0.2, 0.08);
    g.add(glow);
    return g;
  }

  /* ── 팀별 소품 ─────────────────────────────────────── */
  function propPhone() {
    var g = new THREE.Group();
    g.add(box(MAT.black, 0.2, 0.045, 0.27, 0, DESK_TOP + 0.05, 0));
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
      g.add(box(MAT.silverDark, 0.035, 0.012, 0.035, -0.05 + c * 0.05, DESK_TOP + 0.078, -0.05 + r * 0.05));
    }
    g.add(box(MAT.black, 0.2, 0.03, 0.06, 0, DESK_TOP + 0.09, 0.16));
    return g;
  }
  function propBooks() {
    var g = new THREE.Group();
    var cols = [0x2D6CDF, 0xE8849E, 0x5FC3A8];
    for (var i = 0; i < 3; i++) {
      var b = box(clay(cols[i]), 0.3 - i * 0.02, 0.045, 0.22, 0, DESK_TOP + 0.05 + i * 0.048, 0);
      b.rotation.y = 0.08 * i;
      g.add(b);
    }
    return g;
  }
  function propPlane() {
    var g = new THREE.Group();
    g.add(ell(MAT.silver, 0.09, 0.035, 0.03, 0, 0, 0));
    g.add(box(MAT.silver, 0.16, 0.008, 0.035, 0, 0, 0));
    g.add(box(MAT.silver, 0.05, 0.05, 0.006, -0.05, 0, 0));
    g.position.set(0.02, DESK_TOP + 0.24, -0.16);
    g.rotation.set(0, 0.35, 0.12);
    return g;
  }
  function propPalette() {
    var g = new THREE.Group();
    var p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 26), clay(0xF4EEE0));
    p.position.set(0, DESK_TOP + 0.05, 0);
    p.castShadow = true; p.receiveShadow = true;
    g.add(p);
    var cols = [0xE8552D, 0x2D6CDF, 0xF7D774, 0x5FC3A8];
    cols.forEach(function (c, i) {
      var d = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), clay(c));
      var a = i * Math.PI / 2 + 0.4;
      d.position.set(Math.cos(a) * 0.08, DESK_TOP + 0.066, Math.sin(a) * 0.08);
      g.add(d);
    });
    var brush = box(clay(0xC79A5B), 0.02, 0.02, 0.18, 0.16, DESK_TOP + 0.06, 0.05);
    brush.rotation.y = 0.4;
    g.add(brush);
    return g;
  }
  function propCanvas() {
    var g = new THREE.Group();
    var board = box(clay(0xFFFFFF), 0.3, 0.36, 0.02, 0, 0.42, 0);
    g.add(board);
    g.add(box(clay(0xC79A5B), 0.32, 0.02, 0.03, 0, 0.25, 0.01));
    var stroke = box(clay(0x2D6CDF), 0.16, 0.05, 0.005, -0.02, 0.46, 0.016);
    stroke.rotation.z = 0.2;
    g.add(stroke);
    var stroke2 = box(clay(0xE8849E), 0.1, 0.04, 0.005, 0.04, 0.36, 0.016);
    stroke2.rotation.z = -0.3;
    g.add(stroke2);
    g.position.set(0, DESK_TOP, 0);
    return g;
  }
  function propDiary() {
    var g = new THREE.Group();
    g.add(box(clay(0x8E2C3C), 0.26, 0.05, 0.2, 0, DESK_TOP + 0.05, 0));
    g.add(box(clay(0xFFFDF5), 0.24, 0.02, 0.18, 0.012, DESK_TOP + 0.08, 0));
    g.add(box(clay(0xF7D774), 0.03, 0.055, 0.02, -0.06, DESK_TOP + 0.078, -0.05));
    return g;
  }
  function propCalendar() {
    var g = new THREE.Group();
    g.add(box(clay(0xFFFFFF), 0.22, 0.26, 0.02, 0, 0.13, 0));
    g.add(box(clay(0x2D6CDF), 0.22, 0.05, 0.021, 0, 0.23, 0));
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
      g.add(box(clay(0xDED7C6), 0.03, 0.03, 0.004, -0.075 + c * 0.05, 0.17 - r * 0.05, 0.012));
    }
    g.position.set(0, DESK_TOP, 0);
    g.rotation.y = -0.35;
    return g;
  }

  /* ── 워크스테이션 배치 ─────────────────────────────── */
  var STATION_R = 1.7;
  var stations = [];
  var chars = [];

  function addStation(i, build) {
    var mat = new THREE.Group();
    var a = i * Math.PI / 2;
    mat.position.set(Math.sin(a) * STATION_R, 0, Math.cos(a) * STATION_R);
    mat.rotation.y = a;
    mat.add(makeDesk());
    build(mat);
    scene.add(mat);
    stations.push(mat);
  }

  addStation(0, function (s) {
    var ch = charBul();
    ch.scale.setScalar(1.15);
    ch.position.set(0.04, DESK_TOP + 0.02, -0.34);
    s.add(ch); chars.push(ch);
    var phone = propPhone(); phone.position.set(-0.46, 0, 0.16); s.add(phone);
  });
  addStation(1, function (s) {
    var ch = charBam();
    ch.scale.setScalar(1.12);
    ch.position.set(0.02, DESK_TOP + 0.02, -0.34);
    s.add(ch); chars.push(ch);
    var books = propBooks(); books.position.set(-0.44, 0, 0.2); s.add(books);
    s.add(propPlane());
  });
  addStation(2, function (s) {
    var ch = charCorn();
    ch.scale.setScalar(1.12);
    ch.position.set(0.04, DESK_TOP + 0.02, -0.34);
    s.add(ch); chars.push(ch);
    var pal = propPalette(); pal.position.set(-0.42, 0, 0.18); s.add(pal);
    var cv = propCanvas(); cv.position.set(0.42, 0, -0.1); cv.rotation.y = -0.5; s.add(cv);
  });
  addStation(3, function (s) {
    var ch = charGam();
    ch.scale.setScalar(1.12);
    ch.position.set(0.04, DESK_TOP + 0.02, -0.34);
    s.add(ch); chars.push(ch);
    var dy = propDiary(); dy.position.set(-0.42, 0, 0.18); dy.rotation.y = 0.25; s.add(dy);
    var ca = propCalendar(); ca.position.set(0.44, 0, -0.02); s.add(ca);
  });

  /* ── 팀 배지 · 카드 하이라이트 ─────────────────────── */
  var badge = document.getElementById("heroTeam");
  var STATUS = null;
  var current = -1;

  function esc(s) {
    return String(s).replace(/[&<>]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]; });
  }
  function paintStatus() {
    var ul = document.getElementById("heroStatus");
    if (!ul) return;
    var key = TEAMS[current < 0 ? 0 : current].id;
    var arr = (STATUS && STATUS[key]) || [];
    ul.innerHTML = arr.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("");
  }
  function setStatus(s) { STATUS = s; paintStatus(); }

  function setTeam(i) {
    if (i === current) return;
    current = i;
    var t = TEAMS[i];
    if (badge) badge.textContent = t.label;
    for (var k = 0; k < TEAMS.length; k++) {
      var el = document.getElementById("team-" + TEAMS[k].id);
      if (el) el.classList.toggle("hl", k === i);
    }
    var btns = document.querySelectorAll(".hero-team-btns [data-go]");
    for (var b = 0; b < btns.length; b++) {
      btns[b].setAttribute("aria-pressed", String(+btns[b].getAttribute("data-go") === i));
    }
    paintStatus();
  }
  window.Hero3D = { setStatus: setStatus, goTeam: function (i) { goTeam(i); } };

  var tween = null;
  function goTeam(i) {
    var cur = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
    var target = i * Math.PI / 2;
    var diff = ((target - cur + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    tween = { from: cur, to: cur + diff, t: 0 };
    controls.enabled = false;
  }
  document.querySelectorAll(".hero-team-btns [data-go]").forEach(function (b) {
    b.addEventListener("click", function () { goTeam(+b.getAttribute("data-go")); });
  });

  /* ── 크기 ─────────────────────────────────────────── */
  function resize() {
    var w = host.clientWidth || 300;
    var h = host.clientHeight || 200;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  var onCam = function () {
    var a = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
    var idx = Math.round(a / (Math.PI / 2));
    idx = ((idx % 4) + 4) % 4;
    setTeam(idx);
  };
  controls.addEventListener("change", onCam);

  /* ── 렌더 루프 ─────────────────────────────────────── */
  var t0 = performance.now();
  function frame(now) {
    var t = (now - t0) / 1000;
    for (var i = 0; i < chars.length; i++) {
      chars[i].position.y = DESK_TOP + 0.02 + Math.sin(t * 1.5 + i * 1.7) * 0.012;
      chars[i].rotation.y = Math.sin(t * 0.8 + i) * 0.05;
    }
    if (tween) {
      tween.t += 16 / 420;
      var e = Math.min(1, tween.t);
      var eased = 0.5 - Math.cos(e * Math.PI) / 2;
      var ang = tween.from + (tween.to - tween.from) * eased;
      camera.position.x = controls.target.x + Math.sin(ang) * RADIUS;
      camera.position.z = controls.target.z + Math.cos(ang) * RADIUS;
      camera.position.y = CAM_Y;
      camera.lookAt(controls.target);
      if (e >= 1) { tween = null; controls.enabled = true; controls.update(); }
    } else {
      controls.update();
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  canvas.addEventListener("pointerdown", function () { tween = null; controls.enabled = true; });
  canvas.style.touchAction = "none";
  if (window.__heroStatus) STATUS = window.__heroStatus;
  onCam();
  if (poster) poster.classList.add("is-hidden");
  requestAnimationFrame(frame);
})();
