'use strict';
// 평화마트 물건 모델 16개. 마트와는 따로 만든 파일이에요.
// 사용법: GOODS.list[i].build() 를 부르면 THREE.Group 이 나와요. 원점은 물건의 바닥 가운데, 글씨가 있는 앞면은 +z 쪽이에요.
(function () {
  const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7, metalness: 0 }, o || {}));
  const GLASS = (c, op) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: op, roughness: 0.1, metalness: 0, depthWrite: false, side: THREE.DoubleSide });
  function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t; }
  const mesh = (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); m.castShadow = true; m.receiveShadow = true; if (p) p.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, p) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
  const cyl = (rt, rb, h, mat, x, y, z, p, seg, open) => mesh(new THREE.CylinderGeometry(rt, rb, h, LOD ? Math.min(seg || 28, 12) : (seg || 28), 1, !!open), mat, x, y, z, p);
  const sph = (r, mat, x, y, z, p, sx, sy, sz) => { const m = mesh(new THREE.SphereGeometry(r, LOD ? 10 : 26, LOD ? 7 : 18), mat, x, y, z, p); m.scale.set(sx || 1, sy || 1, sz || 1); return m; };
  const tor = (R, r, mat, x, y, z, p, arc) => mesh(new THREE.TorusGeometry(R, r, LOD ? 6 : 10, LOD ? 14 : 36, arc || Math.PI * 2), mat, x, y, z, p);
  const noShadow = (m) => { m.castShadow = false; return m; };
  function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  function rod(a, b, r, mat, p) { const d = new THREE.Vector3().subVectors(b, a), len = d.length(), m = mesh(new THREE.CylinderGeometry(r, r * 1.15, len, 8), mat, 0, 0, 0, p); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; }
  const font = (px, bold) => (bold ? 'bold ' : '') + px + 'px "Malgun Gothic",sans-serif';
  function center(c, text, x, y, px, color, bold) { c.font = font(px, bold); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); }

  // ---------- 빵 ----------
  function bread() {
    const g = new THREE.Group();
    const t = tex(512, 256, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e6ae66'); gr.addColorStop(0.55, '#c98440'); gr.addColorStop(1, '#9c5e27'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#f1c98c'; c.lineWidth = 15; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(90 + i * 80, 30); c.quadraticCurveTo(125 + i * 80, 75, 100 + i * 80, 125); c.stroke(); }
      for (let i = 0; i < 520; i++) { c.fillStyle = 'rgba(255,240,210,' + (Math.random() * 0.22) + ')'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 0, 6.3); c.fill(); }
    });
    sph(0.06, M('#ffffff', { map: t, roughness: 0.92 }), 0, 0.05, 0, g, 2.1, 0.84, 1.0);   // 식빵처럼 도톰하게
    return g;
  }
  // ---------- 우유 ----------
  function milk() {
    const g = new THREE.Group(), W = 0.07, Hh = 0.16, D = 0.07;
    const lab = tex(256, 512, (c, w, h) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a79c9'; c.fillRect(0, 0, w, h * 0.14); c.fillRect(0, h * 0.84, w, h * 0.16);
      c.fillStyle = '#20252b'; [[60, 150, 46, 30], [190, 230, 40, 28], [80, 330, 44, 30], [200, 380, 34, 24]].forEach(([x, y, a, b]) => { c.beginPath(); c.ellipse(x, y, a, b, 0.5, 0, 6.3); c.fill(); });
      c.fillStyle = 'rgba(255,255,255,0.88)'; c.fillRect(30, 190, 196, 120); center(c, '우유', w / 2, 238, 76, '#1f5fa6', true); center(c, '1000mL', w / 2, 290, 30, '#33414f', false);
      center(c, '신선', w / 2, h * 0.07, 40, '#ffffff', true);
    });
    const side = M('#ffffff', { map: lab, roughness: 0.5 }), plain = M('#f3f6f9', { roughness: 0.5 });
    box(W, Hh, D, side, 0, Hh / 2, 0, g).material = [side, side, plain, plain, side, side];
    const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(0, 0.05); sh.lineTo(-W / 2, 0);
    const gab = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false }); gab.translate(0, 0, -D / 2); mesh(gab, M('#eef2f7', { roughness: 0.5 }), 0, Hh, 0, g);
    box(0.008, 0.014, D, M('#e8edf2'), 0, Hh + 0.055, 0, g);
    return g;
  }
  // ---------- 계란 ----------
  function eggs() {
    const g = new THREE.Group(), pulp = M('#bcab91', { roughness: 0.95 }), pulpD = M('#a8977d', { roughness: 0.95, side: THREE.DoubleSide });
    box(0.3, 0.012, 0.105, pulp, 0, 0.006, 0, g);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const x = -0.1125 + i * 0.045, z = j ? 0.027 : -0.027;
      cyl(0.0225, 0.017, 0.04, pulpD, x, 0.032, z, g, 16, true);
      sph(0.021, M((i + j) % 3 === 0 ? '#ead2ad' : '#f4e6d0', { roughness: 0.55 }), x, 0.047, z, g, 1, 1.22, 1);
    }
    box(0.3, 0.012, 0.012, pulp, 0, 0.044, 0, g);
    const hinge = new THREE.Group(); hinge.position.set(0, 0.02, -0.0525); hinge.rotation.x = -1.75; g.add(hinge);
    const lab = tex(512, 256, (c, w, h) => { c.fillStyle = '#d9c7a8'; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1f1f'; c.fillRect(0, h * 0.62, w, h * 0.38); center(c, '신선 계란', w / 2, h * 0.3, 78, '#4a3418', true); center(c, '특란 · 10구', w / 2, h * 0.8, 44, '#ffffff', true); });
    const lm = M('#ffffff', { map: lab, roughness: 0.9 }), lp = M('#c8b79a', { roughness: 0.9 });
    box(0.3, 0.008, 0.105, lp, 0, 0, 0.0525, hinge).material = [lp, lp, lm, lp, lp, lp];
    return g;
  }
  // ---------- 라면 ----------
  function ramen() {
    const g = new THREE.Group();
    const lab = tex(1024, 256, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e0321f'); gr.addColorStop(1, '#b81f14'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#f7c531'; c.fillRect(0, h * 0.78, w, h * 0.06);
      [256, 768].forEach((x) => { center(c, '라면', x, h * 0.4, 120, '#ffffff', true); center(c, '얼큰한 맛', x, h * 0.68, 40, '#ffe27a', true); });
      c.strokeStyle = 'rgba(255,230,150,0.55)'; c.lineWidth = 6; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(0, 20 + k * 12); c.bezierCurveTo(250, 0 + k * 20, 420, 60 + k * 8, w, 25 + k * 12); c.stroke(); }
    });
    lab.wrapS = THREE.RepeatWrapping; lab.offset.x = 0.25;   // 글씨가 앞쪽(+z)에 오게 돌려요
    cyl(0.052, 0.036, 0.1, new THREE.MeshStandardMaterial({ map: lab, roughness: 0.6, side: THREE.DoubleSide }), 0, 0.05, 0, g, 48, true);
    cyl(0.036, 0.036, 0.004, M('#efefef'), 0, 0.002, 0, g, 32);
    tor(0.0525, 0.0032, M('#f2f2f2'), 0, 0.1, 0, g).rotation.x = Math.PI / 2;
    const lid = tex(256, 256, (c, w, h) => { c.fillStyle = '#e6e8ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8281c'; c.beginPath(); c.arc(w / 2, h / 2, 92, 0, 6.3); c.fill(); center(c, '라면', w / 2, h / 2, 68, '#ffffff', true); });
    cyl(0.0545, 0.0545, 0.003, M('#ffffff', { map: lid, roughness: 0.35, metalness: 0.15 }), 0, 0.1025, 0, g, 48);
    const flap = box(0.026, 0.0012, 0.034, M('#dadde0', { roughness: 0.4, metalness: 0.2 }), 0.0, 0.113, 0.045, g); flap.rotation.x = -0.5;
    return g;
  }
  // ---------- 도시락 ----------
  function bento() {
    const g = new THREE.Group(), blk = M('#1d1f22', { roughness: 0.5 });
    box(0.2, 0.006, 0.14, blk, 0, 0.003, 0, g);
    [[0, 0.0175, 0.07, 0.2, 0.004, 0.035], [0, 0.0175, -0.07, 0.2, 0.004, 0.035]].forEach(() => 0);
    box(0.2, 0.035, 0.004, blk, 0, 0.0175, 0.068, g); box(0.2, 0.035, 0.004, blk, 0, 0.0175, -0.068, g); box(0.004, 0.035, 0.14, blk, 0.098, 0.0175, 0, g); box(0.004, 0.035, 0.14, blk, -0.098, 0.0175, 0, g);
    box(0.004, 0.03, 0.132, blk, 0.0, 0.0175, 0, g);
    const rice = M('#fbf7ee', { roughness: 0.85 });
    for (let i = 0; i < 46; i++) { const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()); sph(0.0105, rice, -0.055 + Math.cos(a) * rr * 0.036, 0.016 + (1 - rr) * 0.022, Math.sin(a) * rr * 0.05, g, 1.25, 0.8, 1); }   // 밥을 동그랗게 쌓아요
    for (let i = 0; i < 16; i++) sph(0.0016, M('#202020'), -0.07 + Math.random() * 0.03, 0.041, -0.015 + Math.random() * 0.03, g);
    box(0.045, 0.02, 0.026, M('#f2c23a', { roughness: 0.7 }), 0.03, 0.02, -0.04, g); box(0.045, 0.014, 0.026, M('#f7da7a'), 0.03, 0.033, -0.04, g);
    for (const z of [-0.002, 0.016]) cyl(0.0085, 0.0085, 0.05, M('#b8402a', { roughness: 0.6 }), 0.036, 0.0185, z, g, 12).rotation.z = Math.PI / 2;
    for (let i = 0; i < 7; i++) box(0.014, 0.01, 0.014, M('#c8402a'), 0.065 + Math.random() * 0.022, 0.016 + Math.random() * 0.01, 0.025 + Math.random() * 0.03, g).rotation.y = Math.random() * 3;
    for (let i = 0; i < 6; i++) cyl(0.003, 0.003, 0.035, M('#3f9a4a'), 0.012 + Math.random() * 0.03, 0.018, 0.04 + Math.random() * 0.02, g, 6).rotation.z = Math.PI / 2 + Math.random() * 0.5;
    for (let i = 0; i < 3; i++) cyl(0.008, 0.008, 0.003, M('#f08a2a'), 0.014 + i * 0.012, 0.03, 0.056, g, 14);
    const lab = tex(256, 128, (c, w, h) => { c.fillStyle = '#fff6df'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8402a'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); center(c, '도시락', w / 2, h / 2, 62, '#6a2a1a', true); });
    const lid = GLASS('#e8f2f6', 0.16); box(0.206, 0.04, 0.146, lid, 0, 0.055, 0, g).castShadow = false;
    box(0.206, 0.003, 0.146, GLASS('#dfeaf0', 0.2), 0, 0.075, 0, g).castShadow = false;
    box(0.07, 0.0016, 0.146, M('#ffffff', { map: lab, roughness: 0.7 }), 0.0, 0.0765, 0, g);
    return g;
  }
  // ---------- 사과 (3개 포장) ----------
  function apples() {
    const g = new THREE.Group();
    box(0.21, 0.012, 0.13, M('#f1ece0', { roughness: 0.95 }), 0, 0.006, 0, g);
    box(0.21, 0.02, 0.006, M('#f1ece0'), 0, 0.016, 0.062, g); box(0.21, 0.02, 0.006, M('#f1ece0'), 0, 0.016, -0.062, g); box(0.006, 0.02, 0.13, M('#f1ece0'), 0.102, 0.016, 0, g); box(0.006, 0.02, 0.13, M('#f1ece0'), -0.102, 0.016, 0, g);
    const at = tex(128, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8b23a'); gr.addColorStop(0.12, '#cf3a2e'); gr.addColorStop(1, '#8f1218'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,170,120,0.1)'; c.lineWidth = 2; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(Math.random() * w, 10); c.lineTo(Math.random() * w, h); c.stroke(); } });
    const am = M('#ffffff', { map: at, roughness: 0.4 });
    [[-0.05, -0.02, 0.2], [0.05, -0.022, 1.1], [0.0, 0.03, 2.2]].forEach(([x, z, r]) => {
      const a = new THREE.Group(); a.position.set(x, 0.012 + 0.036, z); a.rotation.y = r; g.add(a);
      sph(0.038, am, 0, 0, 0, a, 1, 0.92, 1); sph(0.011, M('#7a2a18'), 0, 0.031, 0, a, 1, 0.5, 1);
      cyl(0.0025, 0.0025, 0.014, M('#5a3a1d'), 0, 0.037, 0, a, 6).rotation.z = 0.15;
      const leaf = sph(0.012, M('#3e9a3c', { roughness: 0.6 }), 0.012, 0.039, 0, a, 1.7, 0.25, 0.8); leaf.rotation.z = 0.3;
    });
    const lab = tex(256, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d3392f'; c.fillRect(0, 0, w, 26); center(c, '사과 3개', w / 2, 78, 52, '#3a2a2a', true); });
    box(0.06, 0.001, 0.034, M('#ffffff', { map: lab }), 0.055, 0.0875, 0.064, g).rotation.x = 0;
    box(0.212, 0.08, 0.132, GLASS('#e6f1f5', 0.13), 0, 0.052, 0, g).castShadow = false;
    return g;
  }
  // ---------- 음료수 ----------
  function soda() {
    const g = new THREE.Group();
    const lab = tex(1024, 400, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#e8362b'); gr.addColorStop(1, '#a8160f'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.moveTo(0, h * 0.62); c.bezierCurveTo(250, h * 0.4, 520, h * 0.85, w, h * 0.55); c.lineTo(w, h * 0.7); c.bezierCurveTo(520, h * 1.0, 250, h * 0.55, 0, h * 0.78); c.closePath(); c.fill();
      [256, 768].forEach((x) => { center(c, '음료수', x, h * 0.3, 118, '#ffffff', true); center(c, '톡톡 탄산', x, h * 0.88, 38, '#ffe9c0', true); });
      for (let i = 0; i < 34; i++) { c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 6, 0, 6.3); c.fill(); }
    });
    const alu = M('#c9ced2', { roughness: 0.3, metalness: 0.35 });
    lab.wrapS = THREE.RepeatWrapping; lab.offset.x = 0.25;
    cyl(0.033, 0.033, 0.1, new THREE.MeshStandardMaterial({ map: lab, roughness: 0.35, metalness: 0.25 }), 0, 0.064, 0, g, 48, true);
    cyl(0.027, 0.033, 0.01, alu, 0, 0.119, 0, g, 48); cyl(0.0265, 0.0265, 0.004, alu, 0, 0.126, 0, g, 48); tor(0.0265, 0.0018, alu, 0, 0.1275, 0, g).rotation.x = Math.PI / 2;
    cyl(0.033, 0.027, 0.012, alu, 0, 0.008, 0, g, 48); cyl(0.024, 0.024, 0.004, alu, 0, 0.002, 0, g, 40);
    const tab = tor(0.007, 0.0016, M('#aeb4b8', { roughness: 0.3, metalness: 0.4 }), 0.004, 0.1285, 0.0, g); tab.rotation.x = Math.PI / 2; tab.scale.set(1.2, 1, 1);
    return g;
  }
  // ---------- 물 ----------
  function water() {
    const g = new THREE.Group();
    const prof = [[0, 0], [0.026, 0], [0.032, 0.008], [0.0335, 0.02], [0.0335, 0.12], [0.031, 0.138], [0.023, 0.158], [0.0145, 0.173], [0.0125, 0.178], [0.0125, 0.19], [0, 0.19]].map((p) => new THREE.Vector2(p[0], p[1]));
    const bottle = mesh(new THREE.LatheGeometry(prof, LOD ? 16 : 40), GLASS('#cfe8ff', 0.3), 0, 0, 0, g); bottle.castShadow = false;
    const wp = [[0, 0.003], [0.024, 0.003], [0.0305, 0.01], [0.0318, 0.02], [0.0318, 0.118], [0.0295, 0.134], [0.0215, 0.152], [0, 0.152]].map((p) => new THREE.Vector2(p[0], p[1]));
    mesh(new THREE.LatheGeometry(wp, LOD ? 16 : 40), GLASS('#a9d4ff', 0.55), 0, 0, 0, g).castShadow = false;
    for (const y of [0.012, 0.03]) { const r = tor(0.0322, 0.0013, GLASS('#d9ecff', 0.5), 0, y, 0, g); r.rotation.x = Math.PI / 2; r.castShadow = false; }
    const lab = tex(1024, 200, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a79c9'; c.fillRect(0, 0, w, h * 0.2); c.fillRect(0, h * 0.8, w, h * 0.2); [256, 768].forEach((x) => { center(c, '물', x, h * 0.5, 100, '#1f5fa6', true); c.fillStyle = '#6fb6ff'; c.beginPath(); c.arc(x - 100, h * 0.5, 22, 0, 6.3); c.fill(); }); });
    lab.wrapS = THREE.RepeatWrapping; lab.offset.x = 0.25;
    cyl(0.0338, 0.0338, 0.05, new THREE.MeshStandardMaterial({ map: lab, roughness: 0.5, side: THREE.DoubleSide }), 0, 0.085, 0, g, 48, true);
    cyl(0.0148, 0.0148, 0.014, M('#2a79c9', { roughness: 0.4 }), 0, 0.197, 0, g, 28);
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; box(0.0016, 0.012, 0.0016, M('#1f5fa6'), Math.cos(a) * 0.0152, 0.197, Math.sin(a) * 0.0152, g); }
    return g;
  }
  // ---------- 고기 ----------
  function meat() {
    const g = new THREE.Group(), foam = M('#f6f6f2', { roughness: 0.95 });
    box(0.22, 0.008, 0.14, foam, 0, 0.004, 0, g);
    box(0.22, 0.026, 0.005, foam, 0, 0.013, 0.0675, g); box(0.22, 0.026, 0.005, foam, 0, 0.013, -0.0675, g); box(0.005, 0.026, 0.14, foam, 0.1075, 0.013, 0, g); box(0.005, 0.026, 0.14, foam, -0.1075, 0.013, 0, g);
    box(0.2, 0.003, 0.12, M('#efe6e2'), 0, 0.0095, 0, g);
    const mt = tex(256, 256, (c, w, h) => { c.fillStyle = '#b5303a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 110; i++) { c.strokeStyle = 'rgba(255,225,215,' + (0.25 + Math.random() * 0.45) + ')'; c.lineWidth = 1.5 + Math.random() * 3; c.beginPath(); const x = Math.random() * w, y = Math.random() * h; c.moveTo(x, y); c.quadraticCurveTo(x + 30 * (Math.random() - 0.5), y + 30 * (Math.random() - 0.5), x + 60 * (Math.random() - 0.5), y + 60 * (Math.random() - 0.5)); c.stroke(); } });
    const top = M('#ffffff', { map: mt, roughness: 0.4 }), side = M('#a52a33', { roughness: 0.5 }), fat = M('#f3e8e2', { roughness: 0.6 });
    [[-0.05, 0.0], [0.05, 0.004]].forEach(([x, z], k) => { const s = box(0.092, 0.022, 0.1, side, x, 0.022, z, g); s.material = [side, side, top, side, side, side]; s.rotation.y = k ? -0.06 : 0.05; box(0.092, 0.018, 0.012, fat, x, 0.02, z + 0.056, g).rotation.y = s.rotation.y; });
    box(0.226, 0.034, 0.146, GLASS('#eef4f6', 0.14), 0, 0.027, 0, g).castShadow = false;
    const lab = tex(256, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#b3342d'; c.fillRect(0, 0, w, 26); center(c, '한우 등심', w / 2, 76, 46, '#2a2a2a', true); center(c, '10,000원', w / 2, 108, 24, '#555', false); });
    box(0.07, 0.0012, 0.04, M('#ffffff', { map: lab }), 0.07, 0.0445, 0.052, g);
    return g;
  }
  // ---------- 생선 ----------
  function fish() {
    const g = new THREE.Group(), foam = M('#f4f4f0', { roughness: 0.95 });
    box(0.3, 0.008, 0.17, foam, 0, 0.004, 0, g);
    for (const z of [-0.0825, 0.0825]) box(0.3, 0.03, 0.005, foam, 0, 0.015, z, g); for (const x of [-0.1475, 0.1475]) box(0.005, 0.03, 0.17, foam, x, 0.015, 0, g);
    const ice = GLASS('#dff3fb', 0.55); for (let i = 0; i < 16; i++) box(0.022 + Math.random() * 0.01, 0.016, 0.022 + Math.random() * 0.01, ice, -0.13 + Math.random() * 0.26, 0.016, -0.07 + Math.random() * 0.14, g).rotation.y = Math.random() * 3;
    const f = new THREE.Group(); f.position.set(0, 0.052, 0); f.rotation.y = -0.1; g.add(f);
    const bt = tex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f4d68'); gr.addColorStop(0.35, '#7d9bb3'); gr.addColorStop(0.55, '#d4dde3'); gr.addColorStop(1, '#f4f5f2'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(40,60,80,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * 0.5); c.lineTo(w, h * 0.5); c.stroke(); for (let i = 0; i < 260; i++) { c.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.18) + ')'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 3, 0, 6.3); c.fill(); } });
    sph(0.05, M('#ffffff', { map: bt, roughness: 0.3, metalness: 0.1 }), 0, 0, 0, f, 2.2, 0.75, 0.45);
    const tail = cyl(0.001, 0.036, 0.06, M('#6f8aa0', { roughness: 0.5 }), -0.145, 0, 0, f, 3); tail.rotation.z = -Math.PI / 2; tail.scale.z = 0.22; tail.rotation.x = 0;
    const dorsal = cyl(0.001, 0.02, 0.05, M('#5a7890'), -0.01, 0.043, 0, f, 3); dorsal.scale.z = 0.12; dorsal.rotation.z = -0.5;
    const pect = sph(0.016, M('#8aa3b6'), 0.04, -0.012, 0.022, f, 1.6, 0.25, 0.7); pect.rotation.z = 0.4; const pect2 = pect.clone(); pect2.position.z = -0.022; f.add(pect2);
    for (const s of [-1, 1]) { sph(0.0085, M('#ffffff'), 0.088, 0.01, s * 0.0195, f); sph(0.0048, M('#101215'), 0.0925, 0.01, s * 0.0235, f); }
    box(0.226 * 1.34, 0.045, 0.176, GLASS('#eef4f6', 0.13), 0, 0.03, 0, g).castShadow = false;
    const lab = tex(256, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a79c9'; c.fillRect(0, 0, w, 26); center(c, '생선', w / 2, 78, 54, '#222', true); });
    box(0.07, 0.0012, 0.04, M('#ffffff', { map: lab }), 0.105, 0.0555, 0.062, g);
    return g;
  }
  // ---------- 씨앗 봉투 ----------
  function seedPack(kind) {
    const g = new THREE.Group(), W = 0.075, Hh = 0.105;
    const T = { tomato: { c: '#e04a3a', n: '토마토', e: 'TOMATO' }, carrot: { c: '#f08a2a', n: '당근', e: 'CARROT' }, corn: { c: '#e6b422', n: '옥수수', e: 'SWEET CORN' } }[kind];
    const front = tex(300, 420, (c, w, h) => {
      c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, w, h); c.fillStyle = T.c; c.fillRect(0, 0, w, 78); center(c, T.n + ' 씨앗', w / 2, 40, 46, '#ffffff', true);
      c.fillStyle = 'rgba(0,0,0,0.05)'; c.beginPath(); c.arc(w / 2, 220, 108, 0, 6.3); c.fill();
      if (kind === 'tomato') { const gr = c.createRadialGradient(w / 2 - 25, 190, 10, w / 2, 215, 100); gr.addColorStop(0, '#ff7a66'); gr.addColorStop(1, '#c4261a'); c.fillStyle = gr; c.beginPath(); c.ellipse(w / 2, 225, 96, 84, 0, 0, 6.3); c.fill(); c.fillStyle = '#3f9a3c'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * 28, 150 + Math.sin(a) * 12, 34, 10, a, 0, 6.3); c.fill(); } }
      if (kind === 'carrot') { c.fillStyle = '#3f9a3c'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(w / 2 + i * 26, 130, 14, 52, i * 0.25, 0, 6.3); c.fill(); } c.fillStyle = '#f08a2a'; c.beginPath(); c.moveTo(w / 2 - 54, 170); c.lineTo(w / 2 + 54, 170); c.lineTo(w / 2, 335); c.closePath(); c.fill(); c.strokeStyle = '#c4661a'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w / 2 - 38 + i * 6, 200 + i * 28); c.lineTo(w / 2 + 38 - i * 6, 200 + i * 28); c.stroke(); } }
      if (kind === 'corn') { c.fillStyle = '#3f9a3c'; c.beginPath(); c.ellipse(w / 2 - 50, 235, 30, 118, 0.18, 0, 6.3); c.fill(); c.beginPath(); c.ellipse(w / 2 + 50, 235, 30, 118, -0.18, 0, 6.3); c.fill(); c.fillStyle = '#f3c525'; c.beginPath(); c.ellipse(w / 2, 225, 48, 112, 0, 0, 6.3); c.fill(); c.fillStyle = '#d9a916'; for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(w / 2 - 28 + j * 14, 140 + i * 20, 5, 0, 6.3); c.fill(); } }
      center(c, T.e, w / 2, 364, 30, '#4a3a2a', true); center(c, '50알 · 발아율 95%', w / 2, 396, 22, '#6a5a4a', false);
    });
    const back = tex(300, 420, (c, w, h) => { c.fillStyle = '#fbf6e8'; c.fillRect(0, 0, w, h); c.fillStyle = T.c; c.fillRect(0, 0, w, 40); center(c, T.n + ' 키우는 법', w / 2, 90, 32, '#4a3a2a', true); for (let i = 0; i < 7; i++) { c.fillStyle = '#c9bfa8'; c.fillRect(34, 130 + i * 34, w - 68 - (i % 3) * 30, 9); } });
    const fm = M('#ffffff', { map: front, roughness: 0.55 }), bm = M('#ffffff', { map: back, roughness: 0.55 }), sm = M('#efe7d2', { roughness: 0.6 });
    const body = box(W, Hh, 0.007, fm, 0, Hh / 2 + 0.006, 0, g); body.material = [sm, sm, sm, sm, fm, bm];
    const crimp = tex(128, 32, (c, w, h) => { c.fillStyle = '#efe7d2'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,70,50,0.45)'; c.lineWidth = 2; for (let x = 0; x < w; x += 6) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
    const cm = M('#ffffff', { map: crimp, roughness: 0.6 });
    box(W, 0.008, 0.009, cm, 0, 0.0995 + 0.006 + 0.0, 0, g); box(W, 0.008, 0.009, cm, 0, 0.006 - 0.0, 0, g);
    return g;
  }
  // ---------- 비누 ----------
  function soap() {
    const g = new THREE.Group();
    const geo = new THREE.ExtrudeGeometry(rrShape(0.08, 0.055, 0.014), { depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 4, curveSegments: 10 }); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.004, 0);
    mesh(geo, M('#a5d8b8', { roughness: 0.35 }), 0, 0, 0, g);
    const emb = cyl(0.013, 0.013, 0.0016, M('#8bc6a2', { roughness: 0.4 }), -0.016, 0.0245, 0, g, 28);
    const sl = tex(256, 256, (c, w, h) => { c.fillStyle = '#fdf8ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fbf9a'; c.fillRect(0, 0, w, 40); c.fillRect(0, h - 40, w, 40); center(c, '비누', w / 2, h / 2, 100, '#3d7a58', true); });
    const sm = M('#ffffff', { map: sl, roughness: 0.85 }), sp = M('#f7f0dc', { roughness: 0.85 });
    const sleeve = box(0.036, 0.0272, 0.0585, sm, 0.014, 0.0136, 0, g); sleeve.material = [sp, sp, sm, sp, sp, sp];
    return g;
  }
  // ---------- 우산 ----------
  function umbrella() {
    const g = new THREE.Group(); g.position.y = 0;
    const cloth = new THREE.MeshStandardMaterial({ color: '#27407a', roughness: 0.8, flatShading: true });
    const prof = [[0.006, 0.7], [0.007, 0.62], [0.02, 0.5], [0.034, 0.36], [0.04, 0.22], [0.036, 0.13], [0.022, 0.085], [0.011, 0.07]].map((p) => new THREE.Vector2(p[0], p[1]));
    mesh(new THREE.LatheGeometry(prof, 8), cloth, 0, 0.05, 0, g);
    const metal = M('#9aa3a8', { roughness: 0.35, metalness: 0.35 }), dark = M('#1c1d22', { roughness: 0.5 });
    cyl(0.0035, 0.0035, 0.07, metal, 0, 0.05 + 0.735, 0, g, 8); sph(0.006, metal, 0, 0.05 + 0.775, 0, g);
    cyl(0.006, 0.006, 0.09, dark, 0, 0.05 + 0.03, 0, g, 10); cyl(0.013, 0.013, 0.025, dark, 0, 0.05 + 0.075, 0, g, 14);
    const hd = tor(0.04, 0.011, M('#6f4426', { roughness: 0.55 }), 0.04, 0.05 - 0.005, 0, g, Math.PI); hd.rotation.z = Math.PI;
    const strap = tor(0.0425, 0.004, M('#1a2c58', { roughness: 0.8 }), 0, 0.05 + 0.2, 0, g); strap.rotation.x = Math.PI / 2; box(0.02, 0.025, 0.006, M('#1a2c58'), 0.042, 0.05 + 0.2, 0, g);
    return g;
  }
  // ---------- 꽃다발 ----------
  function bloom(col, col2, r) {
    const g = new THREE.Group(), pm = M(col, { roughness: 0.6 }), pm2 = M(col2 || col, { roughness: 0.6 });
    for (let ring = 0; ring < 2; ring++) { const n = ring ? 7 : 9; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (ring ? 0.3 : 0), p = sph(r * 0.5, ring ? pm2 : pm, Math.cos(a) * r * (ring ? 0.5 : 0.82), ring ? 0.006 : 0, Math.sin(a) * r * (ring ? 0.5 : 0.82), g, 1.5, 0.35, 1); p.rotation.y = -a; } }
    sph(r * 0.3, M('#f2c230', { roughness: 0.7 }), 0, 0.01, 0, g, 1, 0.7, 1); return g;
  }
  function flowers() {
    const g = new THREE.Group(), stemM = M('#3e8a3a', { roughness: 0.7 });
    const paper = new THREE.MeshStandardMaterial({ color: '#f6eddb', roughness: 0.85, side: THREE.DoubleSide, flatShading: true });
    const cone = mesh(new THREE.ConeGeometry(0.115, 0.3, 14, 1, true), paper, 0, 0.15, 0, g); cone.rotation.x = Math.PI;
    const inner = mesh(new THREE.ConeGeometry(0.1, 0.27, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#f1a8bd', roughness: 0.85, side: THREE.DoubleSide }), 0, 0.15, 0, g); inner.rotation.x = Math.PI; inner.scale.set(0.97, 1, 0.97);
    const cols = [['#ef5a7a', '#ff9db4'], ['#f7b6c9', '#ffffff'], ['#f2c230', '#ffe27a'], ['#ffffff', '#f7e3ea'], ['#e8683a', '#ffa073'], ['#b86be0', '#e3b8f5'], ['#ef5a7a', '#ff9db4']];
    cols.forEach((c, i) => {
      const a = i / cols.length * Math.PI * 2 + 0.4, t = 0.2 + (i % 3) * 0.12, R = 0.2 + (i % 2) * 0.04;
      const base = new THREE.Vector3(0, 0.19, 0), head = new THREE.Vector3(Math.sin(t) * Math.cos(a) * R, 0.27 + Math.cos(t) * R * 0.75, Math.sin(t) * Math.sin(a) * R);
      rod(base, head, 0.003, stemM, g); const b = bloom(c[0], c[1], 0.027 + (i % 2) * 0.004); b.position.copy(head); b.lookAt(head.clone().multiplyScalar(2).setY(head.y + 0.5)); b.rotateX(Math.PI / 2); g.add(b);
    });
    const leafM = M('#3a8c3c', { roughness: 0.6 });
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + 0.2, l = sph(0.04, leafM, Math.cos(a) * 0.085, 0.33, Math.sin(a) * 0.085, g, 1.6, 0.2, 0.7); l.rotation.y = -a; l.rotation.z = 0.5; }
    const rib = tor(0.036, 0.0045, M('#ee6f93', { roughness: 0.5 }), 0, 0.09, 0, g); rib.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { const lo = box(0.04, 0.008, 0.012, M('#ee6f93'), s * 0.022, 0.09, 0.04, g); lo.rotation.z = s * 0.4; }
    sph(0.007, M('#ee6f93'), 0, 0.09, 0.04, g);
    return g;
  }

  // ---------- 식빵 (단면이 보이는 진짜 빵 모양) ----------
  function loaf() {
    const g = new THREE.Group(), s = new THREE.Shape();
    s.moveTo(-0.05, 0); s.lineTo(0.05, 0); s.lineTo(0.05, 0.045); s.bezierCurveTo(0.076, 0.05, 0.074, 0.098, 0.042, 0.104); s.bezierCurveTo(0.02, 0.111, -0.02, 0.111, -0.042, 0.104); s.bezierCurveTo(-0.074, 0.098, -0.076, 0.05, -0.05, 0.045); s.lineTo(-0.05, 0);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 14 });
    geo.translate(0, 0, -0.1); geo.rotateY(Math.PI / 2);
    const crumb = M('#f3dba8', { roughness: 0.95 }), crust = M('#c9873f', { roughness: 0.85 });
    mesh(geo, [crumb, crust], 0, 0.003, 0, g);
    const tex2 = tex(64, 64, (c, w, h) => { for (let i = 0; i < 70; i++) { c.fillStyle = 'rgba(190,140,70,' + (0.2 + Math.random() * 0.3) + ')'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 0, 6.3); c.fill(); } });
    void tex2;
    // 옆에 한 조각 세워 둬요
    const sl = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 14 }); sl.translate(0, 0, -0.006);
    const slice = mesh(sl, [crumb, crust], 0.12, 0.003, 0.02, g); slice.rotation.y = 0.5;
    return g;
  }

  let LOD = false;   // true 이면 진열대용 가벼운 모양(면 수를 줄임)으로 만들어요

  window.GOODS = {
    make(item, lod) { LOD = !!lod; try { return item.build(); } finally { LOD = false; } },
    list: [
      { id: 'bread', name: '빵', price: 2000, build: loaf, view: 0.5 },
      { id: 'milk', name: '우유', price: 2500, build: milk, view: 0.5 },
      { id: 'eggs', name: '계란', price: 5000, build: eggs, view: 0.6 },
      { id: 'ramen', name: '라면', price: 1500, build: ramen, view: 0.45 },
      { id: 'bento', name: '도시락', price: 5000, build: bento, view: 0.6 },
      { id: 'apple', name: '사과 3개', price: 3000, build: apples, view: 0.55 },
      { id: 'soda', name: '음료수', price: 1500, build: soda, view: 0.4 },
      { id: 'water', name: '물', price: 1000, build: water, view: 0.5 },
      { id: 'meat', name: '고기', price: 10000, build: meat, view: 0.6 },
      { id: 'fish', name: '생선', price: 8000, build: fish, view: 0.75 },
      { id: 'tomato', name: '토마토 씨앗', price: 2000, build: () => seedPack('tomato'), view: 0.4 },
      { id: 'carrot', name: '당근 씨앗', price: 2000, build: () => seedPack('carrot'), view: 0.4 },
      { id: 'corn', name: '옥수수 씨앗', price: 3000, build: () => seedPack('corn'), view: 0.4 },
      { id: 'soap', name: '비누', price: 3000, build: soap, view: 0.4 },
      { id: 'umbrella', name: '우산', price: 10000, build: umbrella, view: 1.5, scale: 0.6 },
      { id: 'flower', name: '꽃', price: 5000, build: flowers, view: 0.95, scale: 0.9, shelfScale: 0.7 },
    ],
  };
})();
