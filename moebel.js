// Möbel und Materialien im Chalet-Stil für die 3D-Ansicht. Masse in cm.
// Möbel.bau(e) liefert eine THREE.Group, Mitte auf dem Boden, Vorderseite nach +z.
window.Moebel = (() => {
  let M = null, holz = 'altholz';
  const TON = {
    altholz: ['#9a744f', '#4d3220', '#74512f'],
    fichte: ['#c9a67c', '#8c6540', '#ab8358'],
    eiche: ['#94806a', '#5b4b3b', '#77654f'],
    dunkel: ['#6f4a30', '#35210f', '#523420'],
  };
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  function canvas(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; }
  function tex(c) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }

  // Holz mit Maserung entlang u. bretter = Anzahl Bretter auf der Texturhöhe
  function wood([base, dark, mid], bretter, seed, fuge) {
    return tex(canvas(1024, 512, (g, w, h) => {
      const r = rnd(seed), bh = h / bretter;
      for (let b = 0; b < bretter; b++) {
        g.save(); g.beginPath(); g.rect(0, b * bh, w, bh); g.clip();
        g.fillStyle = base; g.fillRect(0, b * bh, w, bh);
        g.globalAlpha = r() * .28; g.fillStyle = r() > .5 ? dark : mid; g.fillRect(0, b * bh, w, bh);
        for (let i = 0; i < 70 / Math.sqrt(bretter); i++) {
          const y = b * bh + r() * bh, a = 1 + r() * 5, p = r() * 6;
          g.globalAlpha = .08 + r() * .3; g.strokeStyle = r() > .4 ? dark : mid; g.lineWidth = .5 + r() * 2;
          g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / w * Math.PI * 2 + p) * a); g.stroke();
        }
        for (let i = 0; i < 2; i++) if (r() > .35) {
          const x = 60 + r() * (w - 120), y = b * bh + bh * (.25 + r() * .5);
          for (let k = 5; k > 0; k--) { g.globalAlpha = .22; g.strokeStyle = dark; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, k * 7, k * 2.6, 0, 0, 7); g.stroke(); }
          g.globalAlpha = .75; g.fillStyle = dark; g.beginPath(); g.ellipse(x, y, 6, 3.6, 0, 0, 7); g.fill();
        }
        if (fuge) { g.globalAlpha = .75; g.fillStyle = '#1d120a'; g.fillRect(0, b * bh, w, 3); const x = r() * w; if (fuge > 1) g.fillRect(x, b * bh, 3, bh); }
        g.restore();
      }
    }));
  }
  const fleck = (base, a, b, n, seed) => tex(canvas(512, 512, (g, w, h) => {
    const r = rnd(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) { g.globalAlpha = .05 + r() * .13; g.fillStyle = r() > .5 ? a : b; const s = 1 + r() * 5; g.fillRect(r() * w, r() * h, s * (1 + r() * 6), s); }
  }));

  function mats() {
    if (M) return M;
    const S = (o, scale) => { const m = new THREE.MeshStandardMaterial({ roughness: .8, ...o }); m.userData.s = scale || 200; return m; };
    M = {
      holz: S({ map: wood(TON[holz], 3, 11) }), front: S({ map: wood(TON[holz], 4, 23) }),
      latte: S({ map: wood(TON[holz], 5, 37, 1) }, 200),
      boden: S({ map: wood(['#94836f', '#4f4335', '#736350'], 5, 51, 2), roughness: .65 }, 260),
      platte: S({ map: fleck('#8e8c88', '#5e5c59', '#bdbab5', 2500, 8) }, 160),
      stein: S({ map: fleck('#3d3e40', '#1f2022', '#6e7072', 6000, 5), roughness: .55 }, 150),
      bad: S({ map: fleck('#77787a', '#55575a', '#97999b', 6000, 12), roughness: .6 }, 220),
      schwarz: S({ color: '#1b1b1c', roughness: .6 }), stahl: S({ color: '#161616', roughness: .4, metalness: .5 }),
      stoff: S({ map: fleck('#8f9396', '#6b6f73', '#b1b5b7', 7000, 3), roughness: 1 }, 90),
      stoffD: S({ map: fleck('#4c4e51', '#2e3033', '#75787b', 7000, 4), roughness: 1 }, 90),
      leinen: S({ map: fleck('#dcd6cb', '#c2baac', '#f3efe8', 5000, 6), roughness: 1 }, 90),
      teppich: S({ map: fleck('#3a3c40', '#232427', '#66696e', 9000, 9), roughness: 1 }, 70),
      chrom: S({ color: '#d5d8da', roughness: .2, metalness: .7 }), kupfer: S({ color: '#c48a6c', roughness: .2, metalness: .6 }),
      weiss: S({ color: '#efeeea' }), glas: S({ color: '#bcdbe8', transparent: true, opacity: .2, roughness: .1, depthWrite: false }),
      spiegel: S({ color: '#b9c6cc', roughness: .08, metalness: .75 }), schirm: S({ color: '#fff0d2', emissive: '#ffd79a', emissiveIntensity: .75 }),
      anthrazit: S({ color: '#2f3133', roughness: .75 }), anthrazitD: S({ color: '#1a1c1e', roughness: .7 }), eiGrau: S({ color: '#4a4b4c', roughness: .38, metalness: .15 }), rot: S({ color: '#b93620', roughness: .35 }), weissGlanz: S({ color: '#f3f2ee', roughness: .25 }),
      beige: S({ map: fleck('#b9a78c', '#94836a', '#d6c8b0', 6000, 14), roughness: 1 }, 90), braun: S({ map: fleck('#6b4f38', '#46321f', '#8a6b4f', 6000, 15), roughness: 1 }, 90), rotStoff: S({ map: fleck('#a83a26', '#7c2415', '#c55a42', 6000, 16), roughness: 1 }, 90),
      fell: S({ map: fleck('#e6ddce', '#c5b8a2', '#fbf7ef', 9000, 17), roughness: 1 }, 60), jute: S({ map: fleck('#b0926a', '#83683f', '#cfb58d', 9000, 18), roughness: 1 }, 50), moos: S({ map: fleck('#6d6f4b', '#4d5033', '#8b8d67', 8000, 19), roughness: 1 }, 60),
      leder: S({ color: '#7a4a2a', roughness: .55 }), ton: S({ color: '#cdc0ac', roughness: .9 }), flasche: S({ color: '#1f3327', roughness: .25 }), led: S({ color: '#fff1cf', emissive: '#ffd98a', emissiveIntensity: 1 }), braunHolz: S({ map: wood(TON.dunkel, 3, 61) }),
      gruen: S({ map: fleck('#4b5138', '#363b27', '#626a4b', 7000, 31), roughness: 1 }, 90), gruenWand: S({ color: '#565b4b', roughness: .95 }), natur: S({ map: fleck('#c3b6a2', '#a39580', '#ddd3c2', 9000, 33), roughness: 1 }, 60),
      schein: S({ map: tex(canvas(128, 256, (g, w, h) => { const v = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); v.addColorStop(0, 'rgba(255,214,140,.85)'); v.addColorStop(1, 'rgba(255,200,120,0)'); g.scale(1, 2); g.translate(0, -h / 4); g.fillStyle = v; g.fillRect(0, 0, w, h); })), transparent: true, depthWrite: false, emissive: '#ffc574', emissiveIntensity: .35 }),
      wald: S({ map: tex(canvas(768, 512, (g, w, h) => { const r = rnd(77), v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#cdbfa9'); v.addColorStop(1, '#8f8873'); g.fillStyle = v; g.fillRect(0, 0, w, h); for (const [n, y, k, c] of [[26, .62, .3, '#a39a84'], [22, .74, .4, '#7d7b67'], [17, .9, .55, '#4d5242'], [12, 1.05, .62, '#232a20']]) { g.fillStyle = c; for (let i = 0; i < n; i++) { const x = (i + r()) * w / n, H = h * k * (.6 + r() * .6), b = H * .2, u = h * y; for (let j = 0; j < 9; j++) { const t = j / 9; g.beginPath(); g.moveTo(x, u - H * (1 - t * .85)); g.lineTo(x - b * (t + .16), u - H * (.8 - t * .85)); g.lineTo(x + b * (t + .16), u - H * (.8 - t * .85)); g.fill(); } } g.globalAlpha = .28; g.fillStyle = '#c3b7a1'; if (y < 1) g.fillRect(0, 0, w, h); g.globalAlpha = 1; } })), roughness: .9 }),
      guss: S({ color: '#232625', roughness: .55, metalness: .25, side: THREE.DoubleSide }), glut: S({ color: '#ff9a2e', emissive: '#ff8a1a', emissiveIntensity: .7 }), scheit: S({ color: '#3a2417', roughness: 1 }),
      feuer: S({ color: '#e8590c', emissive: '#e8480a', emissiveIntensity: .7 }), blatt: S({ color: '#4d6b41', roughness: 1 }), tv: S({ color: '#090a0c', roughness: .15 }),
      wand: S({ color: '#d3d0ca' }), leicht: S({ color: '#cfd2c9' }), decke: S({ color: '#e4e1db' }), lift: S({ color: '#8d9194', roughness: .5, metalness: .3 }),
      schnee: S({ color: '#edf2f5' }), fels: S({ color: '#8b9aa6', flatShading: true }), tanne: S({ color: '#3e5648', roughness: 1 }),
    };
    return M;
  }
  function setHolz(k) { holz = TON[k] ? k : 'altholz'; if (!M) return; const s = { holz: [3, 11], front: [4, 23], latte: [5, 37, 1] }; for (const n in s) { M[n].map.dispose(); M[n].map = wood(TON[holz], ...s[n]); M[n].needsUpdate = true; } }

  // Quader mit Textur in echter Grösse, Maserung waagrecht oder entlang der langen Seite
  function box(g, w, h, d, m, x = 0, y = 0, z = 0) {
    if (w <= 0 || h <= 0 || d <= 0) return;
    const geo = new THREE.BoxGeometry(w, h, d), s = m.userData.s || 200, uv = geo.attributes.uv, off = (Math.abs(x * 7 + z * 13 + y * 3) % 100) / 100;
    if (m.map) [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]].forEach(([a, b], f) => {
      const hoch = f === 2 || f === 3 ? b > a : b > a * 4;
      for (let i = f * 4; i < f * 4 + 4; i++) { const u = uv.getX(i) * a, v = uv.getY(i) * b; hoch ? uv.setXY(i, v / s + off, u / s * 2 + off) : uv.setXY(i, u / s + off, v / s * 2 + off); }
    });
    const o = new THREE.Mesh(geo, m); o.position.set(x, y + h / 2, z); o.castShadow = !m.transparent; o.receiveShadow = true; g.add(o); return o;
  }
  const add = (g, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  const zyl = (g, r1, r2, h, m, x, y, z) => add(g, new THREE.CylinderGeometry(r1, r2, h, 28), m, x, y + h / 2, z);
  const beine = (g, w, d, h, t, m, i = 3) => { for (const p of [-1, 1]) for (const q of [-1, 1]) box(g, t, h, t, m, p * (w / 2 - i - t / 2), 0, q * (d / 2 - i - t / 2)); };
  const kissen = (g, w, h, d, m, x, y, z, rx = 0) => { const o = add(g, new THREE.SphereGeometry(.5, 20, 14), m, x, y + h / 2, z); o.scale.set(w * 1.08, h * 1.08, d * 1.15); o.rotation.x = rx; };
  function fronten(g, w, h, d, m, breite, y0, reihen = 1) { // Türen oder Schubladen mit dunkler Fuge
    const n = Math.max(1, Math.round(w / breite)), a = w / n, b = h / reihen;
    for (let i = 0; i < n; i++) for (let j = 0; j < reihen; j++) box(g, a - .8, b - .8, 2, m, -w / 2 + a * (i + .5), y0 + b * j + .4, d / 2 - 1);
  }
  const korpus = (g, w, h, d, breite, reihen = 1) => { box(g, w - .4, h, d - 2, M.schwarz, 0, 0, -1); fronten(g, w - .4, h - 8, d, M.front, breite, 8, reihen); };

  // Bausteine für den Katalog
  const lamellen = (g, w, h, z, y0, x0, m) => { const n = Math.max(3, Math.round(w / 6)), a = w / n; for (let i = 0; i < n; i++) box(g, a * .62, h, 3, m, x0 - w / 2 + a * (i + .5), y0, z); };
  const busch = (g, x, y, z, r, h, n) => { for (let i = 0; i < n; i++) { const a = i * 2.4, o = add(g, new THREE.SphereGeometry(1, 7, 5), M.blatt, x + Math.cos(a) * r * (.35 + .3 * (i % 3)), y + h * (i + .5) / n, z + Math.sin(a) * r * (.35 + .3 * (i % 3))); o.scale.set(r * .42, r * .12, r * .2); o.rotation.set(0, -a, .55); } };
  const vase = (g, x, y, z, k) => { const p = [[2, 0], [6, 4], [7, 9], [4, 15], [2.6, 18], [3.2, 20]].map(([r, q]) => new THREE.Vector2(r * k, q * k)); add(g, new THREE.LatheGeometry(p, 20), M.ton, x, y, z); busch(g, x, y + 19 * k, z, 13 * k, 24 * k, 8); };
  const flammen = (g, r, y) => { for (const [x, z, a] of [[-.25, .1, 1.35], [.3, .2, 1.75], [0, .05, 1.1]]) { const h = zyl(g, 2.6, 2.9, r * 1.4, M.scheit, x * r, 0, z * r); h.position.y = y + 4 + (a < 1.2 ? 5 : 0); h.rotation.z = a; } for (let i = 0; i < 9; i++) { const h = 11 + (i * 7) % 13, f = add(g, new THREE.ConeGeometry(2.6 + i % 3, h, 8), i % 3 ? M.feuer : M.glut, (i - 4) * r * .16, y + 6 + h / 2, (i % 3 - 1) * r * .22); f.castShadow = false; } const l = new THREE.PointLight('#ff8a3a', .9, 260, 1.8); l.position.set(0, y + 14, r * .8); g.add(l); };
  const haube = (g, R, unten, mitte, oben, y, o) => { const dreh = (l, a = 0, b = Math.PI * 2) => add(g, new THREE.LatheGeometry(l.map(([r, q]) => new THREE.Vector2(r * R, q)), 48, a, b), M.guss, 0, 0, 0); dreh(unten); dreh(mitte, o, Math.PI * 2 - 2 * o); dreh(oben); zyl(g, R * .92, R * .9, 1.5, M.schwarz, 0, y, 0); flammen(g, R * .72, y); };
  const ei = (g, w, d, h, m, ring) => { const c = add(g, new THREE.SphereGeometry(.5, 40, 20, 0, 7, Math.PI / 2, Math.PI / 2), m, 0, h - 7, 2); c.scale.set(w, (h - 14) * 1.9, d - 4); const k = add(g, new THREE.CylinderGeometry(.5, .5, 1, 40), ring, 0, h - 5.5, 2); k.scale.set(w * .985, 3, (d - 4) * .985); const t = add(g, new THREE.SphereGeometry(.5, 40, 12, 0, 7, 0, Math.PI / 2), m, 0, h - 4, 3); t.scale.set(w * .96, 13, (d - 6) * .95); box(g, w * .62, h - 14, d * .3, m, 0, 9, -d / 2 + d * .15); box(g, w * .7, 100, 1.2, M.bad, 0, 0, -d / 2 + .6); box(g, 24, 16, 1.5, M.stahl, 0, 104, -d / 2 + 1); };
  // Bergsilhouette aus Holz mit Lichtkante
  const berge = (g, w, h, z, y0) => { box(g, w, h - y0, 2, M.latte, 0, y0, z); const zug = (pts, dz, m) => { const s = new THREE.Shape(); s.moveTo(-w / 2, y0); pts.forEach(([x, y]) => s.lineTo(x * w, y0 + (h - y0) * y)); s.lineTo(w / 2, y0); const geo = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false }), uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + p.getY(i)) / 200, (p.getY(i) - p.getX(i)) / 100); add(g, geo, m, 0, 0, z + dz); for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], x1 = a[0] * w, x2 = b[0] * w, y1 = y0 + (h - y0) * a[1], y2 = y0 + (h - y0) * b[1], l = Math.hypot(x2 - x1, y2 - y1), o = box(g, l, 1.6, 1.4, M.led, (x1 + x2) / 2, 0, z + dz + .6); o.position.y = (y1 + y2) / 2 + .8; o.rotation.z = Math.atan2(y2 - y1, x2 - x1); o.castShadow = false; } }; zug([[-.5, .5], [-.36, .62], [-.3, .58], [-.08, .86], [.02, .7], [.08, .74], [.2, .64], [.34, .76], [.5, .52]], 1, M.holz); zug([[-.5, .42], [-.32, .56], [-.14, .42], [.02, .54], [.16, .44], [.3, .58], [.5, .4]], 4, M.braunHolz); };
  // Schein einer Leuchte auf der Wand
  const schein = (g, w, h, x, y, z) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.schein); o.position.set(x, y, z); g.add(o); };
  const wandlampe = (g, x, y, z) => { schein(g, 46, 96, x, y + 12, z + .3); box(g, 10, 24, 1.5, M.schwarz, x, y, z + 1); zyl(g, 3.4, 3.4, 19, M.guss, x, y + 4, z + 6); for (const q of [3.4, 23]) zyl(g, 3, 3, .5, M.led, x, y + q, z + 6).castShadow = false; };
  const waldbild = (g, w, h, x, y, z) => { box(g, w + 4, h + 4, 2.5, M.holz, x, y - 2, z); const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.wald); o.position.set(x, y + h / 2, z + 1.5); g.add(o); };
  const B = {
    Sofa(g, w, d, h) { box(g, w - 6, 8, d - 8, M.schwarz, 0, 2, 0); box(g, w, 32, d, M.stoff, 0, 9, 0); box(g, w, h - 34, 22, M.stoff, 0, 41, -d / 2 + 11); for (const s of [-1, 1]) box(g, 20, 20, d - 22, M.stoff, s * (w / 2 - 10), 41, 11); const n = Math.max(1, Math.round((w - 40) / 80)), a = (w - 40) / n; for (let i = 0; i < n; i++) kissen(g, a * .6, 36, 15, i % 2 ? M.stoffD : M.leinen, -w / 2 + 20 + a * (i + .5), 42, -d / 2 + 32, -.25); },
    Ecksofa(g, w, d, h) { const t = Math.min(95, d); box(g, w - 6, 8, t - 8, M.schwarz, 0, 2, -d / 2 + t / 2); box(g, w, 32, t, M.stoff, 0, 9, -d / 2 + t / 2); box(g, t, 32, d - t, M.stoff, -w / 2 + t / 2, 9, t / 2); box(g, t - 6, 8, d - t, M.schwarz, -w / 2 + t / 2, 2, t / 2 - 3); box(g, w, h - 34, 22, M.stoff, 0, 41, -d / 2 + 11); box(g, 20, 20, t - 22, M.stoff, w / 2 - 10, 41, -d / 2 + 22 + (t - 22) / 2); box(g, 20, h - 34, t - 22, M.stoff, -w / 2 + 10, 41, -d / 2 + 22 + (t - 22) / 2); box(g, t * .6, 1.5, 55, M.stoffD, -w / 2 + t / 2, 41, d / 2 - 38); for (let i = 0; i < 3; i++) kissen(g, 46, 38, 15, i % 2 ? M.leinen : M.stoffD, -w / 2 + 55 + (w - 100) * i / 2, 42, -d / 2 + 32, -.25); },
    Sessel(g, w, d, h) { beine(g, w, d, 14, 4, M.stahl, 8); box(g, w - 6, 26, d - 6, M.stoffD, 0, 14, 0); box(g, w - 6, h - 40, 16, M.stoffD, 0, 40, -d / 2 + 11); for (const s of [-1, 1]) box(g, 12, 18, d - 22, M.stoffD, s * (w / 2 - 9), 40, 8); kissen(g, w * .5, 30, 13, M.leinen, 0, 41, -d / 2 + 28, -.25); },
    Couchtisch(g, w, d, h) { box(g, w, 7, d, M.holz, 0, h - 7, 0); for (const s of [-1, 1]) box(g, 4, h - 7, d - 14, M.stahl, s * (w / 2 - 12), 0, 0); },
    'Couchtisch rund'(g, w, d, h) { const o = zyl(g, w / 2, w * .3, h, M.holz, 0, 0, 0); o.scale.z = d / w; const p = zyl(g, w / 2, w / 2, 3, M.holz, 0, h - 3, 0); p.scale.z = d / w; },
    'TV-Möbel'(g, w, d, h) { box(g, w, h - 10, d - 2, M.schwarz, 0, 10, -1); fronten(g, w - 4, h - 16, d, M.latte, 60, 13); const t = Math.min(w - 10, 150); box(g, t, t * .57, 4, M.tv, 0, 80, -d / 2 + 4); box(g, 28, 3, 18, M.leinen, -w * .3, h, 0); },
    Cheminée(g, w, d, h) { box(g, w, 40, d, M.stein, 0, 0, 0); box(g, w - 8, 55, d - 8, M.schwarz, 0, 40, -3); box(g, w - 16, 45, 1, M.glas, 0, 45, d / 2 - 3); for (let i = 0; i < 5; i++) { const f = add(g, new THREE.ConeGeometry(5 + i % 2 * 3, 18 + i % 3 * 7, 8), M.feuer, (i - 2) * w * .11, 56, d / 2 - 5); f.castShadow = false; } box(g, w * .55, 6, 6, M.holz, 0, 41, d / 2 - 3); box(g, w, h - 95, d, M.latte, 0, 95, 0); },
    Regal(g, w, d, h) { for (const s of [-1, 1]) box(g, 3, h, d, M.holz, s * (w / 2 - 1.5), 0, 0); const n = Math.max(2, Math.round(h / 38)); for (let i = 0; i <= n; i++) box(g, w - 6, 3, d, M.holz, 0, i * (h - 3) / n, 0); const f = [M.leinen, M.stoffD, M.stein, M.stoff, M.kupfer]; for (let i = 0; i < n; i++) { let x = -w / 2 + 6, k = i * 3; while (x < w / 2 - 14 - (i % 2) * w * .35) { const b = 3 + k % 4; box(g, b, 18 + k * 5 % 9, d * .65, f[k % 5], x + b / 2, i * (h - 3) / n + 3, 0); x += b + .4; k++; } } box(g, w - 4, h, 1, M.schwarz, 0, 0, -d / 2 + .5); },
    Esstisch(g, w, d, h) { box(g, w, 5, d, M.holz, 0, h - 5, 0); const l = w >= d; for (const s of [-1, 1]) for (const q of [-1, 1]) { const b = box(g, 6, h - 4, 6, M.stahl, l ? s * (w / 2 - 28) : q * (w / 2 - 22), 0, l ? q * (d / 2 - 22) : s * (d / 2 - 28)); b.rotation[l ? 'x' : 'z'] = (l ? 1 : -1) * q * -.2; } },
    Stuhl(g, w, d, h) { beine(g, w, d, 45, 3, M.stahl, 3); box(g, w - 4, 7, d - 4, M.stoff, 0, 43, 0); const b = box(g, w - 5, h - 47, 5, M.stoffD, 0, 48, -d / 2 + 4); b.rotation.x = -.1; },
    Barhocker(g, w, d, h) { beine(g, w, d, 64, 3, M.stahl, 3); for (const s of [-1, 1]) box(g, w - 8, 2, 2, M.stahl, 0, 24, s * (d / 2 - 5)); box(g, w - 3, 7, d - 3, M.stoff, 0, 62, 0); box(g, w - 4, h - 67, 5, M.stoff, 0, 67, -d / 2 + 4); },
    Bank(g, w, d, h) { box(g, w, 6, d, M.holz, 0, h - 6, 0); for (const s of [-1, 1]) box(g, 5, h - 6, d - 4, M.holz, s * (w / 2 - 12), 0, 0); },
    Bett(g, w, d, h) { box(g, w, 95, 10, M.stoff, 0, 0, -d / 2 + 5); box(g, w, 26, d - 10, M.holz, 0, 6, 5); box(g, w - 8, 18, d - 16, M.leinen, 0, 32, 4); box(g, w - 2, 10, (d - 16) * .66, M.stoff, 0, 43, d / 2 - (d - 16) * .33 - 4); box(g, w, 2.5, 50, M.stoffD, 0, 53, d / 2 - 48); const n = w > 125 ? 2 : 1; for (let i = 0; i < n; i++) { const x = n > 1 ? (i - .5) * w * .47 : 0; kissen(g, Math.min(70, w * .75), 17, 42, M.leinen, x, 50, -d / 2 + 38, .25); kissen(g, 42, 34, 14, M.stoffD, x, 52, -d / 2 + 58, -.35); } },
    Etagenbett(g, w, d) { beine(g, w, d, 165, 7, M.holz, 0); for (const y of [28, 118]) { box(g, w - 4, 14, 3, M.holz, 0, y, d / 2 - 2); box(g, w - 4, 14, 3, M.holz, 0, y, -d / 2 + 2); for (const s of [-1, 1]) box(g, 3, 14, d - 4, M.holz, s * (w / 2 - 2), y, 0); box(g, w - 10, 14, d - 10, M.leinen, 0, y + 4, 0); box(g, w * .6, 7, d - 9, M.stoff, w * .16, y + 16, 0); kissen(g, 40, 14, 60, M.stoffD, -w / 2 + 30, y + 18, 0); } box(g, w * .7, 22, 3, M.holz, -w * .13, 140, d / 2 - 2); for (const x of [w / 2 - 14, w / 2 - 50]) box(g, 4, 150, 4, M.holz, x, 0, d / 2 - 2); for (let i = 1; i < 6; i++) box(g, 36, 3, 4, M.holz, w / 2 - 32, i * 25, d / 2 - 2); },
    Nachttisch(g, w, d, h) { zyl(g, Math.min(w, d) * .48, Math.min(w, d) * .3, h * .55, M.holz, 0, h * .45, 0); zyl(g, Math.min(w, d) * .3, Math.min(w, d) * .42, h * .45, M.holz, 0, 0, 0); zyl(g, 5, 7, 14, M.schwarz, 0, h, 0); zyl(g, 8, 12, 16, M.schirm, 0, h + 14, 0); },
    Kommode(g, w, d, h) { korpus(g, w, h - 3, d, 80, 3); box(g, w, 3, d, M.holz, 0, h - 3, 0); },
    Schrank(g, w, d, h) { korpus(g, w, h, d, 55); },
    Hochschrank(g, w, d, h) { box(g, w - .4, h, d - 2, M.schwarz, 0, 0, -1); fronten(g, w - .4, h * .42, d, M.front, 60, 8); fronten(g, w - .4, h * .58 - 8, d, M.front, 60, 8 + h * .42); },
    // Hochschrank mit Vollauszug: Front fährt mit den Körben heraus
    Apothekerschrank(g, w, d, h, e) {
      const z = e.auf ? Math.min(50, d - 8) : 0, c = new THREE.Group(); c.position.z = z; g.add(c);
      for (const s of [-1, 1]) box(g, 1.6, h, d - 2, M.schwarz, s * (w / 2 - .9), 0, -1);
      box(g, w, 2, d - 2, M.schwarz, 0, h - 2, -1); box(g, w, 8, d - 6, M.schwarz, 0, 0, -3); box(g, w, h, 1, M.schwarz, 0, 0, -d / 2 + .5);
      box(c, w - .8, h - 9, 2, M.front, 0, 8, d / 2 - 1); box(c, 1.6, 90, 3, M.stahl, 0, 70, d / 2 + 2);
      box(c, 1.5, h - 14, 2, M.chrom, 0, 10, d / 2 - 4); box(c, 1.5, h - 14, 2, M.chrom, 0, 10, -d / 2 + 6);
      const f = [M.leinen, M.kupfer, M.blatt, M.glut, M.weiss, M.holz], n = 5, b = w - 7, t = d - 12;
      for (let i = 0; i < n; i++) {
        const y = 14 + i * (h - 34) / n; box(c, b, 1.2, t, M.holz, 0, y, 0);
        for (const s of [-1, 1]) for (const k of [5, 9]) box(c, .7, .7, t, M.chrom, s * b / 2, y + k, 0);
        for (let k = 0; k < 5; k++) { const q = 9 + (i * 5 + k * 7) % 14, x = (k % 2 ? 1 : -1) * b * .2, zz = -t / 2 + t * (k + .5) / 5, m = f[(i * 2 + k) % 6]; k % 3 ? zyl(c, 3.4, 3.4, q, m, x, y + 1.2, zz) : box(c, 8, q, 6, m, x, y + 1.2, zz); }
      }
    },
    Backofenschrank(g, w, d, h) { box(g, w - .4, h, d - 2, M.schwarz, 0, 0, -1); fronten(g, w - .4, 68, d, M.front, 60, 8); fronten(g, w - .4, h - 172, d, M.front, 60, 172); for (const y of [78, 126]) { box(g, w - 4, 45, 2, M.tv, 0, y, d / 2 - 1); box(g, w - 16, 2, 3, M.chrom, 0, y + 37, d / 2 + 1); } },
    Kühlschrank(g, w, d, h) { box(g, w - .4, h, d - 2, M.schwarz, 0, 0, -1); fronten(g, w - .4, h * .36, d, M.stein, 90, 6); fronten(g, w - .4, h * .64 - 6, d, M.stein, 90, 6 + h * .36); },
    Arbeitsfläche(g, w, d, h) { box(g, w - .4, h - 4, d - 4, M.schwarz, 0, 0, -2); fronten(g, w - .4, h - 14, d - 3, M.schwarz, 60, 9); box(g, w, 4, d, M.stein, 0, h - 4, 0); },
    Halbinsel(g, w, d, h, e) { box(g, w - (e.r ? 34 : 0), h - 4, d - 24, M.schwarz, e.r ? 17 : 0, 0, -6); box(g, w - (e.r ? d / 2 : 0), 5, d, M.stein, e.r ? d / 4 : 0, h - 5, 0); if (e.r) { zyl(g, d / 2, d / 2, 5, M.stein, -w / 2 + d / 2, h - 5, 0); zyl(g, 4, 4, h - 5, M.stahl, -w / 2 + d / 2, 0, 0); } },
    Oberschrank(g, w, d, h) { box(g, w - .4, h - 145, d - 2, M.schwarz, 0, 145, -1); box(g, w, 55, 1, M.stein, 0, 90, -d / 2 + .5); fronten(g, w - .4, h - 145, d, M.front, 60, 145); const l = box(g, w - 4, 1, 3, M.schirm, 0, 143.8, -d / 2 + 8); l && (l.castShadow = false); },
    Kochfeld(g, w, d, h) { box(g, w, 1, d, M.tv, 0, 90, 0); for (const p of [-.24, .24]) for (const q of [-.22, .22]) { const o = zyl(g, 8, 8, .3, M.stein, p * w, 91, q * d); o.castShadow = false; } },
    Spüle(g, w, d) { box(g, w * .55, .8, d * .78, M.tv, -w * .15, 90, 3); box(g, w * .3, .5, d * .78, M.chrom, w * .3, 90, 3); zyl(g, 1.6, 1.6, 34, M.chrom, -w * .1, 90, -d / 2 + 6); const t = add(g, new THREE.TorusGeometry(9, 1.5, 8, 16, Math.PI), M.chrom, -w * .1, 124, -d / 2 + 15); t.rotation.y = Math.PI / 2; zyl(g, 1.8, 1.8, 10, M.chrom, -w * .1, 114, -d / 2 + 24); },
    Nische(g, w, d, h) { box(g, w, h, d, M.schwarz, 0, 0, 0); box(g, w, 1, d, M.stein, 0, h, 0); },
    Pult(g, w, d, h) { box(g, w, 4, d, M.holz, 0, h - 4, 0); for (const s of [-1, 1]) { box(g, 4, h - 4, 4, M.stahl, s * (w / 2 - 6), 0, d / 2 - 6); box(g, 4, h - 4, 4, M.stahl, s * (w / 2 - 6), 0, -d / 2 + 6); box(g, 4, 4, d - 8, M.stahl, s * (w / 2 - 6), 0, 0); } box(g, 52, 32, 2, M.tv, 0, h + 12, -d / 2 + 16); box(g, 4, 14, 3, M.stahl, 0, h, -d / 2 + 14); box(g, 40, 1.5, 13, M.schwarz, 0, h, 4); },
    Bürostuhl(g, w, d, h) { zyl(g, 3, 3, 42, M.stahl, 0, 4, 0); for (const r of [0, 1.05, 2.1]) { const b = box(g, w * .9, 4, 5, M.stahl, 0, 2, 0); b.rotation.y = r; } box(g, w * .8, 8, d * .75, M.stoff, 0, 44, 0); box(g, w * .75, h - 56, 6, M.stoff, 0, 56, -d * .36); },
    Garderobe(g, w, d, h) { box(g, w, h, 3, M.latte, 0, 0, -d / 2 + 1.5); box(g, w, 5, d, M.holz, 0, 42, 0); for (const s of [-1, 1]) box(g, 4, 42, d - 3, M.stahl, s * (w / 2 - 6), 0, 1); box(g, w, 3, d * .7, M.holz, 0, h - 14, -d * .15); for (let i = 0; i < 5; i++) box(g, 2, 2, 8, M.stahl, -w / 2 + w * (i + .5) / 5, 165, -d / 2 + 6); box(g, w * .22, 78, 12, M.stoffD, -w * .28, 84, -d / 2 + 11); box(g, w * .2, 66, 10, M.leinen, w * .1, 97, -d / 2 + 10); },
    Schuhschrank(g, w, d, h) { korpus(g, w, h - 3, d, 60, 2); box(g, w, 3, d, M.holz, 0, h - 3, 0); },
    Spiegel(g, w, d, h) { box(g, w, h - 60, 3, M.stahl, 0, 60, -d / 2 + 1.5); box(g, w - 4, h - 64, 1, M.spiegel, 0, 62, -d / 2 + 3.5); },
    Teppich(g, w, d) { box(g, w, 1.5, d, M.teppich, 0, 0, 0); for (let i = 1; i < 4; i++) box(g, w - 10, .2, 1.5, M.stoff, 0, 1.5, -d / 2 + d * i / 4); },
    Stehlampe(g, w, d, h) { zyl(g, 14, 15, 2, M.stahl, 0, 0, 0); zyl(g, 1.2, 1.2, h - 30, M.stahl, 0, 2, 0); zyl(g, 13, 19, 30, M.schirm, 0, h - 32, 0); },
    Pendelleuchte(g, w, d) { const l = w >= d; for (let i = -1; i <= 1; i++) { const x = l ? i * w * .33 : 0, z = l ? 0 : i * d * .33, y = 165 + (i ? 0 : 14); add(g, new THREE.SphereGeometry(11, 24, 16), M.kupfer, x, y, z); zyl(g, .5, .5, 240 - y - 10, M.stahl, x, y + 10, z).castShadow = false; } },
    Pflanze(g, w, d, h) { zyl(g, w * .36, w * .28, 34, M.stein, 0, 0, 0); zyl(g, 1.8, 2.5, h * .4, M.holz, 0, 30, 0); for (let i = 0; i < 14; i++) { const a = i * 2.4, o = add(g, new THREE.SphereGeometry(1, 8, 6), M.blatt, Math.cos(a) * w * .27, h * .45 + i * h * .035, Math.sin(a) * w * .27); o.scale.set(11, 3, 5); o.rotation.set(0, -a, .5); } },
    Dusche(g, w, d) { box(g, w, 3, d, M.stein, 0, 0, 0); const l = w >= d; box(g, l ? 1 : w, 197, l ? d : 1, M.glas, l ? w / 2 - 1 : 0, 3, l ? 0 : -d / 2 + 1); zyl(g, 1.2, 1.2, 205, M.stahl, -w / 2 + 6, 3, 0); const k = zyl(g, 13, 13, 2, M.stahl, -w / 2 + 22, 206, 0); k.castShadow = false; box(g, 18, 2, 2, M.stahl, -w / 2 + 14, 208, 0); },
    Badewanne(g, w, d, h) { box(g, w, h, d, M.schwarz, 0, 0, 0); box(g, w - 14, .6, d - 14, M.weiss, 0, h, 0); zyl(g, 1.4, 1.4, 22, M.stahl, w / 2 - 10, h, 0); },
    WC(g, w, d, h) { box(g, w * .95, 100, 12, M.stein, 0, 0, -d / 2 + 6); const o = zyl(g, w * .46, w * .34, 28, M.schwarz, 0, h - 28, 4); o.scale.z = d * .4 / (w * .46); },
    Waschtisch(g, w, d, h) { box(g, w, 28, d, M.holz, 0, h - 42, 0); box(g, w, 3, d, M.stein, 0, h - 14, 0); box(g, w * .7, 11, d * .62, M.schwarz, 0, h - 11, 2); zyl(g, 1.3, 1.3, 20, M.stahl, 0, h - 11, -d / 2 + 4); const s = zyl(g, w * .42, w * .42, 2, M.spiegel, 0, 0, 0); s.rotation.x = Math.PI / 2; s.position.set(0, 155, -d / 2 + 2); },
    Heizung(g, w, d, h) { box(g, w, h, d, M.weiss, 0, 0, 0); }, Installation(g, w, d, h) { box(g, w, h, d, M.weiss, 0, 0, 0); },
    // Hängendes Cheminée in Tropfenform, Öffnung nach vorne, Rohr bis zur Decke
    Hängecheminée(g, w) {
      const R = w / 2, P = l => l.map(([r, y]) => new THREE.Vector2(r * R, y)), dreh = (l, a = 0, b = Math.PI * 2) => add(g, new THREE.LatheGeometry(P(l), 48, a, b), M.guss, 0, 0, 0), o = .98;
      dreh([[.02, 30], [.45, 30.5], [.78, 34], [.94, 41], [.985, 48]]);
      dreh([[.985, 48], [1, 55], [.985, 63], [.94, 71], [.88, 78]], o, Math.PI * 2 - 2 * o);
      dreh([[.88, 78], [.76, 89], [.62, 101], [.48, 115], [.37, 130], [.3, 146], [.27, 160], [.27, 240]]);
      zyl(g, R * .93, R * .9, 1.5, M.schwarz, 0, 47, 0); zyl(g, R, R, 1.5, M.stein, 0, 0, 0);
      for (const [x, z, a, y] of [[-5, 4, 1.35, 51], [6, 7, 1.75, 51], [0, 5, 1.1, 56]]) { const h = zyl(g, 2.6, 2.9, 30, M.scheit, x, 0, z); h.position.y = y; h.rotation.z = a; }
      for (let i = 0; i < 9; i++) { const h = 11 + (i * 7) % 13, f = add(g, new THREE.ConeGeometry(2.6 + i % 3, h, 8), i % 3 ? M.feuer : M.glut, (i - 4) * R * .125, 53 + h / 2, 5 + (i % 3) * 4); f.castShadow = false; }
      const l = new THREE.PointLight('#ff8a3a', .9, 260, 1.8); l.position.set(0, 62, R * .75); g.add(l);
    },
    // ---- Chalet-Katalog: Feuer
    'Cheminée Zylinder'(g, w) { const r = w / 2; zyl(g, r + 6, r + 6, 2, M.stein, 0, 0, 0); zyl(g, r, r, 32, M.guss, 0, 2, 0); zyl(g, r - 1, r - 1, 50, M.glas, 0, 34, 0).castShadow = false; flammen(g, r * .7, 36); zyl(g, r, r, 44, M.guss, 0, 84, 0); zyl(g, 13, 13, 112, M.guss, 0, 128, 0); },
    'Cheminée Kugel'(g, w) { haube(g, w / 2, [[.02, 52], [.5, 56], [.85, 67], [.98, 78]], [[.98, 78], [1, 84], [.96, 95], [.84, 105]], [[.84, 105], [.5, 116], [.3, 120], [.25, 128], [.25, 240]], 79, 1); zyl(g, w / 2, w / 2, 1.5, M.stein, 0, 0, 0); },
    'Cheminée flach'(g, w) { haube(g, w / 2, [[.02, 52], [.55, 53], [.9, 59], [1, 66]], [[1, 66], [.98, 72], [.86, 82]], [[.86, 82], [.5, 90], [.24, 98], [.17, 112], [.17, 240]], 67, 1.15); zyl(g, w / 2, w / 2, 1.5, M.stein, 0, 0, 0); },
    'Cheminée Kegel'(g, w) { zyl(g, w / 2, w / 2, 24, M.stein, 0, 0, 0); flammen(g, w * .3, 25); const p = [[.62, 92], [.6, 96], [.3, 170], [.24, 185], [.24, 240]].map(([r, y]) => new THREE.Vector2(r * w / 2, y)); add(g, new THREE.LatheGeometry(p, 40), M.guss, 0, 0, 0); },
    Kaminholzregal(g, w, d, h) { for (const s of [-1, 1]) box(g, 3, h, d, M.stahl, s * (w / 2 - 1.5), 0, 0); box(g, w, 3, d, M.stahl, 0, h - 3, 0); box(g, w, 3, d, M.stahl, 0, 4, 0); for (let y = 12; y < h - 10; y += 9) for (let x = -w / 2 + 8 + (y % 2) * 4; x < w / 2 - 6; x += 9.5) { const o = zyl(g, 4.3, 4.3, d - 4, M.holz, x, 0, 0); o.rotation.x = Math.PI / 2; o.position.y = y; } },
    // ---- Wohnen
    'Lounge-Sofa'(g, w, d, h) { box(g, w, 34, d, M.beige, 0, 3, 0); kissen(g, w * .9, 26, 34, M.beige, 0, h - 28, -d / 2 + 18); for (const s of [-1, 1]) kissen(g, 28, 24, d * .8, M.beige, s * (w / 2 - 15), 34, 4); for (let i = 0; i < 3; i++) kissen(g, 44, 34, 15, i % 2 ? M.braun : M.leinen, (i - 1) * w * .24, 38, -d / 2 + 38, -.3); box(g, 50, 1.6, d * .5, M.braun, w * .28, 37, d * .22); },
    'Lounge-Ecksofa'(g, w, d, h) { const t = Math.min(95, d); box(g, w, 34, t, M.beige, 0, 3, -d / 2 + t / 2); box(g, t, 34, d - t, M.beige, -w / 2 + t / 2, 3, t / 2); kissen(g, w * .92, 26, 32, M.beige, 0, h - 28, -d / 2 + 17); kissen(g, 32, 26, t, M.beige, -w / 2 + 17, h - 28, -d / 2 + t / 2 + 8); for (let i = 0; i < 4; i++) kissen(g, 44, 34, 15, [M.leinen, M.braun, M.fell, M.beige][i], -w / 2 + 60 + (w - 100) * i / 3, 38, -d / 2 + 38, -.3); box(g, t * .7, 1.6, 60, M.braun, -w / 2 + t / 2, 37, d / 2 - 42); },
    Schlafsofa(g, w, d, h, e) { box(g, w, 8, d - 6, M.schwarz, 0, 2, 0); box(g, w, 32, d, M.stoff, 0, 10, 0); box(g, w, h - 40, 22, M.stoff, 0, 42, -d / 2 + 11); for (const s of [-1, 1]) box(g, 16, 18, d - 22, M.stoff, s * (w / 2 - 8), 42, 11); for (const s of [-1, 1]) kissen(g, 50, 36, 15, s > 0 ? M.leinen : M.braun, s * w * .24, 43, -d / 2 + 32, -.25); if (e.auf) { box(g, w - 34, 26, 125, M.leinen, 0, 16, d / 2 + 62); box(g, w - 32, 8, 85, M.stoffD, 0, 41, d / 2 + 82); for (const s of [-1, 1]) kissen(g, 62, 14, 40, M.weiss, s * w * .2, 42, d / 2 + 16); } },
    Fellsessel(g, w, d, h) { for (const s of [-1, 1]) for (const q of [-1, 1]) box(g, 4, 34, 4, M.holz, s * (w / 2 - 7), 0, q * (d / 2 - 9)); for (const s of [-1, 1]) { box(g, 5, 4, d - 8, M.holz, s * (w / 2 - 6), 54, 0); box(g, 4, 22, 4, M.holz, s * (w / 2 - 7), 34, d / 2 - 9); } kissen(g, w - 14, 18, d - 10, M.fell, 0, 30, 0); kissen(g, w - 16, h - 36, 18, M.fell, 0, 38, -d / 2 + 14, -.2); },
    'Sessel rot'(g, w, d, h) { beine(g, w, d, 14, 4, M.stahl, 8); kissen(g, w * .92, 32, d * .85, M.rotStoff, 0, 12, 2); kissen(g, w * .9, h - 34, 20, M.rotStoff, 0, 32, -d / 2 + 14); for (const s of [-1, 1]) kissen(g, 14, 26, d * .72, M.rotStoff, s * (w / 2 - 8), 30, 4); },
    Pouf(g, w, d, h) { kissen(g, w * .92, h, d * .86, M.leinen, 0, 0, 0); },
    Baumstammhocker(g, w, d, h) { zyl(g, w * .46, w * .5, h, M.braun, 0, 0, 0); zyl(g, w * .43, w * .43, .6, M.holz, 0, h, 0); },
    'Couchtisch schwarz'(g, w, d, h) { zyl(g, w / 2, w / 2, 4, M.schwarz, 0, h - 4, 0); for (let i = 0; i < 3; i++) box(g, 3, h - 4, 3, M.stahl, Math.cos(i * 2.1) * w * .36, 0, Math.sin(i * 2.1) * w * .36); box(g, 26, 3, 18, M.leinen, 4, h, 0); zyl(g, 4, 3.4, 8, M.braun, -w * .2, h, 6); },
    Sideboard(g, w, d, h) { box(g, w, 12, 4, M.stahl, 0, 0, d / 2 - 10); box(g, w, h - 15, d - 2, M.schwarz, 0, 12, -1); lamellen(g, w - 2, h - 18, d / 2 - 1.5, 13, 0, M.schwarz); box(g, w, 3, d, M.holz, 0, h - 3, 0); vase(g, -w * .32, h, 0, 1); },
    Fellteppich(g, w, d) { const o = zyl(g, .5, .5, 3, M.fell, 0, 0, 0); o.scale.set(w, 1, d); const p = zyl(g, .5, .5, 2, M.fell, 0, 3, 0); p.scale.set(w * .86, 1, d * .84); },
    Juteteppich(g, w, d) { box(g, w, 1.6, d, M.jute, 0, 0, 0); for (const s of [-1, 1]) for (let i = 0; i < w / 5; i++) box(g, 1, .5, 6, M.jute, -w / 2 + 2 + i * 5, 0, s * (d / 2 + 3)); },
    'Streifenteppich'(g, w, d) { const n = Math.max(4, Math.round(d / 14)); for (let i = 0; i < n; i++) box(g, w, 1.6, d / n, i % 3 ? M.leinen : M.jute, 0, 0, -d / 2 + d * (i + .5) / n); },
    Grünpflanze(g, w, d, h) { zyl(g, w * .32, w * .22, 26, M.ton, 0, 8, 0); for (let i = 0; i < 3; i++) box(g, 2, 12, 2, M.holz, Math.cos(i * 2.1) * w * .22, 0, Math.sin(i * 2.1) * w * .22); busch(g, 0, 32, 0, w * .5, h - 34, 16); },
    // ---- Wandmodule
    'TV-Wand Holzlamellen'(g, w, d, h) {
      const l = Math.min(60, w * .26), b = w - l, x = l / 2;
      box(g, l, h, 2, M.anthrazit, -w / 2 + l / 2, 0, -d / 2 + 1); box(g, b, h, 1, M.schwarz, x, 0, -d / 2 + .5); lamellen(g, b, h, -d / 2 + 2.6, 0, x, M.holz);
      box(g, w, 8, d - 6, M.holz, 0, 6, -3); box(g, w, 28, d - 3, M.schwarz, 0, 14, -1.5); for (const i of [-1, 1]) box(g, w / 3 - 1, 26, 2, M.anthrazit, i * w / 3, 15, d / 2 - 1.5); box(g, w / 3 - 2, 24, 1, M.tv, 0, 16, d / 2 - 2.5); box(g, w, 4, d, M.holz, 0, 42, 0);
      const t = Math.min(b - 14, 145); box(g, t, t * .57, 4, M.tv, x, 78, -d / 2 + 8);
      for (let i = 0; i < 3; i++) { box(g, l + 4, 4, 24, M.holz, -w / 2 + l / 2 + 2, 88 + i * 36, -d / 2 + 14); }
      vase(g, -w / 2 + l * .45, 164, -d / 2 + 14, 1); kissen(g, 15, 17, 15, M.schwarz, -w / 2 + l * .5, 128, -d / 2 + 14); box(g, 24, 3, 17, M.leinen, -w / 2 + l * .5, 92, -d / 2 + 14); add(g, new THREE.SphereGeometry(8, 20, 14), M.kupfer, w * .33, 54, 2); add(g, new THREE.TorusGeometry(8, 2.4, 10, 24), M.chrom, -w * .36, 56, 4);
      box(g, b - 4, 1.5, 2, M.led, x, h - 3, -d / 2 + 6).castShadow = false;
    },
    // Set als ein Möbel: Lamellenwand mit Waldbild, Bett und Nachttische
    'Waldwand mit Bett'(g, w, d, h, e) {
      const teil = (n, bw, bd, bh, x) => { const c = new THREE.Group(); c.position.set(x, 0, -d / 2 + (n === 'Schlafzimmerwand Waldgrün' ? bd / 2 : 9 + bd / 2)); g.add(c); B[n](c, bw, bd, bh, e); }, b = w >= 272 ? 180 : Math.min(160, w), n = Math.min(50, (w - b) / 2 - 2);
      teil('Schlafzimmerwand Waldgrün', w, 8, h, 0); teil('Bett Waldgrün', b, d - 9, 55, 0);
      if (n >= 25) for (const q of [-1, 1]) teil('Nachttisch Schubladen', n, 42, 52, q * (b / 2 + n / 2 + 1));
    },
    // Einbau über der Heizung: ab 58 cm Tiefe bleibt hinten 25 cm frei
    'Garderobenwand'(g, w, d, h) {
      const A = M.anthrazitD, hohl = d >= 58 ? 25 : 1, s = Math.min(55, Math.max(28, w * .25)), m = w - 2 * s, t = d - hohl, zb = -d / 2 + hohl, vz = d / 2;
      const rahmen = (x, y, b, hh) => { box(g, b - 1, hh - 1, 2, A, x, y + .5, vz - 1); for (const q of [-1, 1]) box(g, 6, hh - 1, 1.2, A, x + q * (b / 2 - 3.5), y + .5, vz + .4); for (const yy of [y + .5, y + hh - 6.5]) box(g, b - 13, 6, 1.2, A, x, yy, vz + .4); };
      box(g, w, 9, d - 5, M.schwarz, 0, 0, -2.5);
      for (const q of [-1, 1]) { const x = q * (w - s) / 2; box(g, s, h - 17, d - 3, A, x, 9, -1.5); rahmen(x, 9, s, 128); rahmen(x, 137, s, h - 145); box(g, 1.6, 34, 2, M.schwarz, x - q * (s / 2 - 5), 72, vz + 1.6); }
      box(g, w + 1, 8, d + 1, A, 0, h - 8, 0);
      box(g, m, 33, t - 3, A, 0, 9, zb + (t - 3) / 2); for (const q of [-1, 1]) { rahmen(q * m / 4, 9, m / 2, 33); box(g, 18, 1.6, 2, M.schwarz, q * m / 4, 33, vz + 1.6); }
      box(g, m - 1, 8, t - 1, M.beige, 0, 42, zb + t / 2);
      box(g, m, h - 50, 1, A, 0, 42, zb + .5); lamellen(g, m, h - 95, zb + 2.5, 50, 0, M.latte);
      box(g, m, 3, t - 4, A, 0, h - 45, zb + (t - 4) / 2);
      for (const q of [-1, 1]) add(g, new THREE.CylinderGeometry(3.2, 3.2, .6, 18), M.led, q * m * .24, h - 45.4, zb + t * .5).castShadow = false;
      const n = Math.max(2, Math.round(m / 38)), kb = Math.min(33, m / n - 4), kt = Math.min(28, t - 8);
      for (let i = 0; i < n; i++) { const x = -m / 2 + m * (i + .5) / n; box(g, kb, 23, kt, M.jute, x, h - 42, zb + kt / 2 + 3); box(g, 9, 3, .6, M.schwarz, x, h - 26, zb + kt + 3.2); }
      const k = Math.max(3, Math.round(m / 26)); for (let i = 0; i < k; i++) { const x = -m / 2 + m * (i + .5) / k; box(g, 1.6, 13, 1.6, M.stahl, x, 158, zb + 5); box(g, 1.6, 1.6, 7, M.stahl, x, 158, zb + 8); box(g, 1.6, 1.6, 5, M.stahl, x, 169, zb + 7); }
      const p = Math.max(2, Math.min(4, Math.round(m / 27))); for (let i = 0; i < p; i++) kissen(g, 34, 32, 11, [M.leinen, M.leinen, M.braun, M.stoffD][p < 4 ? i + 1 : i], -m / 2 + 17 + (m - 34) * i / (p - 1), 49, zb + 11, -.22);
    },
    'Lamellenwand'(g, w, d, h) { box(g, w, h, 1, M.schwarz, 0, 0, -d / 2 + .5); lamellen(g, w, h, 0, 0, 0, M.holz); },
    'Konsole mit Leuchtspiegel'(g, w, d, h) {
      box(g, w * .45, h, 1, M.schwarz, -w * .275, 0, -d / 2 + .5); lamellen(g, w * .45, h, -d / 2 + 2.4, 0, -w * .275, M.holz);
      const oval = (rx, ry, m, z) => { const s = new THREE.Shape(); s.absarc(0, ry - rx, rx, 0, Math.PI); s.absarc(0, -ry + rx, rx, Math.PI, Math.PI * 2); const o = add(g, new THREE.ShapeGeometry(s, 24), m, w * .2, 112, z); o.castShadow = false; }; const r = Math.min(38, w * .28);
      oval(r + 5, 96, M.led, -d / 2 + 2.6); oval(r + 1.4, 92, M.stahl, -d / 2 + 3.4); oval(r, 90.5, M.spiegel, -d / 2 + 4);
      box(g, w, 20, d - 2, M.holz, 0, 68, 1); box(g, w, 3, d, M.holz, 0, 88, 0); vase(g, w * .33, 91, 2, 1.25); box(g, 32, 5, 20, M.leinen, -w * .22, 91, 0); zyl(g, 4, 4, 8, M.schirm, -w * .22, 96, 0);
      box(g, 3, 44, 3, M.led, -w * .24, 140, -d / 2 + 9); box(g, 7, 7, 4, M.kupfer, -w * .24, 158, -d / 2 + 6);
    },
    'Schlüsselboard'(g, w, d) { box(g, w, 4, d, M.holz, 0, 128, 0); for (let i = 0; i < 4; i++) box(g, 1.6, 7, 4, M.kupfer, -w / 2 + w * (i + .5) / 4, 119, -d / 2 + 3); box(g, w * .62, 60, 2, M.jute, w * .04, 158, -d / 2 + 1); box(g, w * .3, 40, .6, M.weiss, -w * .08, 168, -d / 2 + 2.3); box(g, w * .16, 24, .6, M.stoffD, w * .22, 182, -d / 2 + 2.3); vase(g, -w * .36, 132, 0, .8); box(g, 26, 18, 9, M.jute, w * .25, 132, 0); box(g, w * .3, 46, 5, M.leinen, w * .28, 70, -d / 2 + 6); },
    'Sitzbank mit Schubladen'(g, w, d, h) { box(g, w, 40, d - 3, M.schwarz, 0, 0, -1.5); const n = Math.max(1, Math.round(w / 65)); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + .5) / n; box(g, w / n - 1, 34, 2.5, M.front, x, 4, d / 2 - 1.5); box(g, 16, 2, 3, M.stahl, x, 24, d / 2 + 1); } box(g, w - 2, 10, d - 2, M.stoff, 0, 40, 0); for (let i = 0; i < 4; i++) kissen(g, 42, 36, 14, [M.leinen, M.stoffD, M.beige, M.stoff][i], -w / 2 + 30 + (w - 60) * i / 3, 50, -d / 2 + 14, -.25); },
    'Bücherwand mit Sitznische'(g, w, d, h, e) { const s = Math.min(45, w * .2), m = w - 2 * s; for (const q of [-1, 1]) { const c = new THREE.Group(); c.position.set(q * (w / 2 - s / 2), 0, 0); g.add(c); B.Regal(c, s, d - 8, h, e); } const c = new THREE.Group(); g.add(c); B['Sitzbank mit Schubladen'](c, m, d, 50, e); box(g, m, 40, d - 8, M.schwarz, 0, h - 40, -4); fronten(g, m, 40, d - 7, M.front, 55, h - 40); box(g, m - 4, 1.5, 3, M.led, 0, h - 42, -d / 2 + 8).castShadow = false; box(g, m, h - 40, 1, M.latte, 0, 0, -d / 2 + .5); },
    'Wandregale mit Pflanzen'(g, w, d, h) { box(g, w, h - 90, 2, M.anthrazit, 0, 90, -d / 2 + 1); for (const [x, y, b] of [[-.26, 112, .4], [.22, 146, .46], [-.2, 184, .36]]) { box(g, w * b, 4, d, M.holz, x * w, y, 0); box(g, w * b * .7, 1, 2, M.led, x * w, y - 1.2, -d / 2 + 5).castShadow = false; vase(g, x * w - w * b * .3, y + 4, 0, .7); box(g, 20, 26, 1.5, M.weiss, x * w + w * b * .1, y + 4, -d / 2 + 6); busch(g, x * w + w * b * .36, y + 6, 0, 13, 16, 7); } },
    Bergpanorama(g, w, d, h) { berge(g, w, h, -d / 2 + 1, 70); },
    'Steinwand'(g, w, d, h) { box(g, w, h, d - 2, M.anthrazit, 0, 0, -1); const r = rnd(9); for (let y = 0; y < h - 1;) { const b = 9 + r() * 9; for (let x = -w / 2; x < w / 2 - 1;) { const l = Math.min(18 + r() * 34, w / 2 - x); box(g, l - 1, Math.min(b, h - y) - 1, 1 + r() * 3, r() > .5 ? M.platte : M.bad, x + l / 2, y, d / 2 - 1.5); x += l; } y += b; } },
    Deckenbalken(g, w, d, h) { box(g, w, Math.min(20, 240 - h + 20), d, M.braunHolz, 0, 220, 0); },
    Vorhang(g, w, d, h) { box(g, w + 10, 2, 2, M.stahl, 0, h - 2, 0); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) zyl(g, 3.6, 4.2, h - 6, M.leinen, s * (w / 2 - 4 - i * 6), 2, i % 2 * 3 - 1.5); },
    // ---- Schlafen
    'Bett Bergpanorama'(g, w, d, h) { box(g, w + 0, 22, d - 6, M.holz, 0, 8, 3); box(g, w - 24, 8, d - 34, M.schwarz, 0, 0, 3); box(g, w - 14, 22, d - 26, M.leinen, 0, 30, 0); box(g, w - 8, 9, (d - 20) * .6, M.beige, 0, 45, d * .17); box(g, w - 6, 3, 62, M.moos, 0, 53, d * .22); for (const s of [-1, 1]) { kissen(g, w * .42, 18, 40, M.leinen, s * w * .22, 51, -d / 2 + 34, .35); kissen(g, 38, 32, 14, M.jute, s * w * .13, 53, -d / 2 + 54, -.3); } berge(g, w, 215, -d / 2 + 2, 0); },
    'Bett Baumstamm'(g, w, d) { for (const [z, h] of [[-d / 2 + 6, 110], [d / 2 - 6, 55]]) { for (const s of [-1, 1]) zyl(g, 6, 6.5, h, M.holz, s * (w / 2 - 6), 0, z); for (let y = 38; y < h - 4; y += 15) { const o = zyl(g, 5, 5, w - 12, M.holz, 0, 0, z); o.rotation.z = Math.PI / 2; o.position.y = y; } } for (const s of [-1, 1]) { const o = zyl(g, 6, 6, d - 12, M.holz, 0, 0, 0); o.rotation.x = Math.PI / 2; o.position.set(s * (w / 2 - 6), 30, 0); } box(g, w - 14, 22, d - 14, M.leinen, 0, 28, 0); box(g, w - 10, 9, d * .58, M.stoffD, 0, 44, d * .16); for (const s of [-1, 1]) kissen(g, w * .4, 18, 40, M.leinen, s * w * .22, 50, -d / 2 + 34, .3); },
    'Bett Waldgrün'(g, w, d) {
      box(g, w - 30, 9, d - 40, M.holz, 0, 0, 0); box(g, w, 15, d - 12, M.holz, 0, 9, 6); box(g, w - 6, 92, 11, M.leinen, 0, 14, -d / 2 + 5.5); box(g, w - 10, 22, d - 30, M.leinen, 0, 24, 4);
      const l = d * .64, z = d / 2 - l / 2 - 8; box(g, w + 2, 10, l, M.gruen, 0, 44, z); for (const q of [-1, 1]) { const b = box(g, 4, 24, l - 6, M.gruen, q * (w / 2 + 2), 26, z); b.rotation.z = q * .1; } box(g, w - 4, 20, 4, M.gruen, 0, 28, d / 2 - 7); box(g, w - 1, 3, 26, M.leinen, 0, 52, z - l / 2 + 8);
      for (const q of [-1, 1]) { kissen(g, w * .44, 44, 17, M.leinen, q * w * .23, 47, -d / 2 + 24, -.25); kissen(g, w * .4, 30, 14, M.gruen, q * w * .22, 48, -d / 2 + 41, -.3); }
    },
    'Schlafzimmerwand Waldgrün'(g, w, d, h) {
      const b = Math.min(w * .66, 200), s = (w - b) / 2, z = -d / 2; box(g, w, h, 1.5, M.gruenWand, 0, 0, z + .8); box(g, b, h, 1, M.schwarz, 0, 0, z + 1.8); lamellen(g, b, h, z + 3.8, 0, 0, M.holz);
      box(g, b, 1.5, 2, M.led, 0, h - 2, z + 6.5).castShadow = false; schein(g, b, 70, 0, h - 30, z + 5.6); const t = Math.min(b * .56, 105); waldbild(g, t, t * .68, 0, 122, z + 7); if (s > 14) for (const q of [-1, 1]) wandlampe(g, q * (b / 2 + s / 2), 142, z + 1.6);
    },
    Wandleuchte(g, w, d) { wandlampe(g, 0, 145, -d / 2); },
    Waldbild(g, w, d, h) { waldbild(g, w - 4, h - 122, 0, 120, -d / 2 + 1.5); },
    'Nachttisch Schubladen'(g, w, d, h) { beine(g, w, d, h - 2, 3, M.holz, 0); box(g, w, 2.5, d, M.holz, 0, h - 2.5, 0); box(g, w - 5, h - 16, d - 4, M.schwarz, 0, 13, -.5); for (const i of [0, 1]) { const b = (h - 18) / 2; box(g, w - 6.5, b - .8, 2, M.front, 0, 14 + i * b, d / 2 - 2); box(g, 11, 1.4, .8, M.schwarz, 0, 14 + i * b + b - 3, d / 2 - .9); } vase(g, -w * .18, h, -2, .95); zyl(g, 5, 4, 4, M.schwarz, w * .26, h, 4); },
    Naturteppich(g, w, d) { box(g, w, 1.6, d, M.natur, 0, 0, 0); },
    'Pflanze im Korb'(g, w, d, h) { zyl(g, w * .4, w * .34, 34, M.jute, 0, 0, 0); zyl(g, w * .37, w * .37, .8, M.schwarz, 0, 33, 0); busch(g, 0, 34, 0, w * .55, h - 38, 20); },
    'Nachttisch Baumstamm'(g, w, d, h) { zyl(g, w * .42, w * .46, h, M.braun, 0, 0, 0); zyl(g, w * .4, w * .4, .6, M.holz, 0, h, 0); zyl(g, 5, 5, 3, M.schwarz, 0, h + .6, 0); zyl(g, 7, 7, 14, M.schirm, 0, h + 4, 0); },
    'Kleiderschrank Lamellen'(g, w, d, h) { box(g, w - .4, h, d - 4, M.schwarz, 0, 0, -2); lamellen(g, w - 2, h - 10, d / 2 - 1.8, 5, 0, M.holz); const n = Math.max(1, Math.round(w / 80)); for (let i = 1; i < n; i++) box(g, 1.4, h - 8, 4.4, M.schwarz, -w / 2 + w * i / n, 4, d / 2 - 2); },
    'Pult mit Lichtband'(g, w, d, h) { B.Pult(g, w, d, h); box(g, 38, h - 6, d - 6, M.schwarz, w / 2 - 22, 0, 0); for (let i = 0; i < 3; i++) box(g, 36, (h - 10) / 3 - 1, 2, M.front, w / 2 - 22, 3 + i * (h - 10) / 3, d / 2 - 3); box(g, w - 10, 2, 2, M.led, 0, h + 4, -d / 2 + 2).castShadow = false; box(g, w * .55, .4, d * .45, M.schwarz, 0, h, d * .12); },
    // ---- Essen
    'Esstisch Baumkante'(g, w, d, h) { const r = rnd(5), s = new THREE.Shape(), n = 14; for (let i = 0; i <= n; i++) s.lineTo(-w / 2 + w * i / n, -d / 2 + 2 + r() * 6); for (let i = n; i >= 0; i--) s.lineTo(-w / 2 + w * i / n, d / 2 - 2 - r() * 6); const geo = new THREE.ExtrudeGeometry(s, { depth: 6, bevelEnabled: false }), uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 200, p.getY(i) / 100); const o = add(g, geo, M.holz, 0, h, 0); o.rotation.x = Math.PI / 2; const l = w >= d; for (const q of [-1, 1]) for (const t of [-1, 1]) box(g, l ? 6 : d * .0 + 5, h - 6, 5, M.stahl, l ? q * (w / 2 - 26) : t * (w / 2 - 18), 0, l ? t * (d / 2 - 18) : q * (d / 2 - 26)); if (l) for (const q of [-1, 1]) box(g, 6, 5, d - 32, M.stahl, q * (w / 2 - 26), 0, 0); },
    'Esstisch rund'(g, w, d, h) { zyl(g, w / 2, w / 2, 4, M.holz, 0, h - 4, 0); zyl(g, 7, 9, h - 8, M.schwarz, 0, 4, 0); zyl(g, w * .28, w * .3, 4, M.schwarz, 0, 0, 0); vase(g, 0, h, 0, .9); },
    'Stuhl Fell'(g, w, d, h) { beine(g, w, d, 44, 3.4, M.holz, 3); box(g, w - 4, 4, d - 4, M.holz, 0, 42, 0); kissen(g, w - 4, 8, d - 4, M.fell, 0, 45, 0); for (const s of [-1, 1]) box(g, 3.4, h - 44, 3.4, M.holz, s * (w / 2 - 5), 44, -d / 2 + 4); box(g, w - 6, 20, 3, M.holz, 0, h - 22, -d / 2 + 4); kissen(g, w - 6, 34, 7, M.fell, 0, 48, -d / 2 + 8); },
    'Barhocker Holz'(g, w, d, h) { for (const s of [-1, 1]) for (const q of [-1, 1]) { const b = box(g, 3.4, 64, 3.4, M.holz, s * (w / 2 - 8), 0, q * (d / 2 - 8)); b.rotation.z = s * .07; b.rotation.x = -q * .07; } box(g, w - 10, 2, 2, M.stahl, 0, 24, d / 2 - 6); kissen(g, w * .9, 10, d * .9, M.leder, 0, 62, 0); box(g, w * .8, h - 78, 4, M.leder, 0, 76, -d / 2 + 5); },
    'Pendelleuchte schwarz'(g, w, d) { const l = w >= d; for (let i = -1; i <= 1; i++) { const x = l ? i * w * .36 : 0, z = l ? 0 : i * d * .36; const p = [[13, 0], [13.5, 6], [12, 13], [4.5, 19], [4, 21]].map(([r, y]) => new THREE.Vector2(r, y)); add(g, new THREE.LatheGeometry(p, 28), M.guss, x, 158, z); zyl(g, 3.4, 4, 13, M.holz, x, 179, z); add(g, new THREE.SphereGeometry(4.5, 14, 10), M.schirm, x, 162, z).castShadow = false; zyl(g, .5, .5, 48, M.stahl, x, 192, z).castShadow = false; } },
    // ---- Küche
    'Küchenzeile Holzplatte'(g, w, d, h) { box(g, w - .4, h - 4, d - 4, M.schwarz, 0, 0, -2); fronten(g, w - .4, h - 14, d - 3, M.schwarz, 60, 9); box(g, w - 2, 1.5, 1, M.kupfer, 0, h - 7, d / 2 - 1.4); box(g, w, 4, d, M.holz, 0, h - 4, 0); },
    'Halbinsel Holzplatte'(g, w, d, h, e) { box(g, w - (e.r ? 34 : 0), h - 5, d - 24, M.schwarz, e.r ? 17 : 0, 0, -6); box(g, w - (e.r ? d / 2 : 0), 5, d, M.holz, e.r ? d / 4 : 0, h - 5, 0); if (e.r) { zyl(g, d / 2, d / 2, 5, M.holz, -w / 2 + d / 2, h - 5, 0); zyl(g, 4, 4, h - 5, M.stahl, -w / 2 + d / 2, 0, 0); } },
    'Oberschrank schwarz'(g, w, d, h) { box(g, w - .4, h - 145, d - 2, M.schwarz, 0, 145, -1); box(g, w, 55, 1, M.latte, 0, 90, -d / 2 + .5); fronten(g, w - .4, h - 145, d, M.anthrazit, 60, 145); box(g, w - 4, 1, 3, M.led, 0, 143.8, -d / 2 + 8).castShadow = false; },
    'Auszugs-Arbeitsfläche'(g, w, d, h, e) { box(g, w - .4, h - 4, d - 4, M.schwarz, 0, 0, -2); fronten(g, w - .4, h - 34, d - 3, M.front, 60, 9, 2); box(g, w, 4, d, M.holz, 0, h - 4, 0); const c = new THREE.Group(); c.position.z = e.auf ? 45 : 0; g.add(c); box(c, w - 1, 17, 2, M.front, 0, h - 23, d / 2 - 1.5); box(c, w * .35, 2, 3, M.stahl, 0, h - 14, d / 2 + 1); if (e.auf) { box(c, w - 6, 3, 50, M.holz, 0, h - 10, d / 2 - 25); for (const s of [-1, 1]) box(c, 1.5, 8, 48, M.chrom, s * (w / 2 - 4), h - 19, d / 2 - 25); box(c, 30, 2, 20, M.stein, 0, h - 7, d / 2 - 22); } },
    Weinregal(g, w, d, h) { box(g, w, h, 1, M.schwarz, 0, 0, -d / 2 + .5); for (const s of [-1, 1]) box(g, 2.5, h, d, M.holz, s * (w / 2 - 1.2), 0, 0); for (let y = 0; y <= h - 3; y += 13) { box(g, w - 5, 2, d, M.holz, 0, y, 0); if (y < h - 14) for (let x = -w / 2 + 8; x < w / 2 - 5; x += 10) { const o = zyl(g, 3.6, 3.6, d - 4, M.flasche, x, 0, 1); o.rotation.x = Math.PI / 2; o.position.y = y + 6; } } },
    // ---- Bad
    'WC Ei anthrazit'(g, w, d, h) { ei(g, w, d, h, M.eiGrau, M.schwarz); }, 'WC Ei rot'(g, w, d, h) { ei(g, w, d, h, M.rot, M.chrom); }, 'WC Ei weiss'(g, w, d, h) { ei(g, w, d, h, M.weissGlanz, M.chrom); },
    'Waschtisch Naturholz'(g, w, d, h) { box(g, w, 9, d, M.holz, 0, h - 22, 0); box(g, w * .9, 3, d - 6, M.holz, 0, 28, -2); for (const s of [-1, 1]) box(g, 3, h - 22, 3, M.stahl, s * (w / 2 - 4), 0, d / 2 - 6); for (let i = 0; i < 3; i++) box(g, 26, 5, 18, M.leinen, -w * .15, 31 + i * 5.2, 0); const p = [[.3, 0], [.8, 5], [1, 12], [.92, 12], [.7, 5], [.05, 2]].map(([r, y]) => new THREE.Vector2(r * Math.min(w * .32, d * .42), y)); add(g, new THREE.LatheGeometry(p, 32), M.guss, 0, h - 13, 2); zyl(g, 1.3, 1.3, 24, M.stahl, 0, h - 13, -d / 2 + 4); box(g, 1.8, 1.8, 13, M.stahl, 0, h + 10, -d / 2 + 9); const s = zyl(g, Math.min(34, w * .45), Math.min(34, w * .45), 1.5, M.led, 0, 0, 0); s.rotation.x = Math.PI / 2; s.position.set(0, 155, -d / 2 + 1.5); const q = zyl(g, Math.min(31, w * .42), Math.min(31, w * .42), 1.5, M.spiegel, 0, 0, 0); q.rotation.x = Math.PI / 2; q.position.set(0, 155, -d / 2 + 3); },
    'Badewanne Ei'(g, w, d, h) { const o = add(g, new THREE.SphereGeometry(.5, 40, 16, 0, 7, Math.PI / 2, Math.PI / 2), M.eiGrau, 0, h, 0); o.scale.set(w, h * 2.05, d); const i = zyl(g, .5, .5, 1, M.weissGlanz, 0, h - 2, 0); i.scale.set(w * .9, 1, d * .86); const k = add(g, new THREE.TorusGeometry(.5, .02, 10, 48), M.eiGrau, 0, h, 0); k.scale.set(w * .97, d * .97, 60); k.rotation.x = Math.PI / 2; zyl(g, 1.6, 1.6, 95, M.stahl, w / 2 - 14, 0, -d / 2 + 3); box(g, 3, 3, 24, M.stahl, w / 2 - 14, 92, -d / 2 + 13); },
    'Regendusche Glas'(g, w, d) { box(g, w, 2, d, M.platte, 0, 0, 0); const l = w >= d; box(g, l ? w : 1, 200, l ? 1 : d, M.latte, l ? 0 : -w / 2 + .5, 2, l ? -d / 2 + .5 : 0); box(g, l ? 1 : w * .7, 200, l ? d * .8 : 1, M.glas, l ? w / 2 - 1 : 0, 2, l ? 0 : d / 2 - 1); zyl(g, 16, 16, 1.5, M.stahl, 0, 212, 0); zyl(g, 1.2, 1.2, 28, M.stahl, 0, 212, 0); },
    Handtuchleiter(g, w, d, h) { for (const s of [-1, 1]) { const b = box(g, 4, h, 4, M.holz, s * (w / 2 - 2), 0, 0); b.rotation.x = -.06; } for (let y = 30; y < h - 10; y += 32) box(g, w - 6, 3.5, 3.5, M.holz, 0, y, 0); box(g, w * .6, 46, 6, M.leinen, 0, h * .42, 1); },
    Holzverkleidung(g, w, d, h) { box(g, w, h, d, M.latte, 0, 0, 0); },
  };
  // ---- Design: Materialien eines einzelnen Möbels austauschen. e.mat = {holz:'h:eiche', stoff:'c:#445533', platte:'s:marmor'}
  const extra = {}, hell = (hex, f) => { const c = new THREE.Color(hex); f > 0 ? c.lerp(new THREE.Color('#ffffff'), f) : c.lerp(new THREE.Color('#000000'), -f); return '#' + c.getHexString(); };
  const neuMat = (o, scale) => { const m = new THREE.MeshStandardMaterial({ roughness: .8, ...o }); if (typeof o.color === 'string') m.color.convertSRGBToLinear(); m.userData.s = scale || 200; return m; };
  function stoffArt(wert, key) {
    const id = key + wert; if (extra[id]) return extra[id]; const [art, v] = [wert[0], wert.slice(2)]; let m;
    if (art === 'h') { const p = key === 'latte' ? [5, 37, 1] : key === 'front' || key === 'schwarz' || /^anthrazit/.test(key) ? [4, 23] : [3, 11]; m = neuMat({ map: wood(TON[v] || TON.altholz, ...p) }); }
    else if (art === 's') m = v === 'beton' ? M.platte : v === 'marmor' ? neuMat({ map: marmor(), roughness: .3 }, 260) : M.stein0;
    else if (/^(stoff|stoffD|beige|rotStoff|gruen|moos|leinen|fell|braun)$/.test(key)) m = neuMat({ map: fleck(v, hell(v, -.25), hell(v, .22), 6000, 41), roughness: 1 }, 90);
    else if (/^(teppich|jute|natur)$/.test(key)) m = neuMat({ map: fleck(v, hell(v, -.3), hell(v, .25), 9000, 43), roughness: 1 }, 60);
    else if (/^(eiGrau|rot|weissGlanz)$/.test(key)) m = neuMat({ color: v, roughness: .3 });
    else if (key === 'guss') m = neuMat({ color: v, roughness: .55, metalness: .2, side: THREE.DoubleSide });
    else if (key === 'leder') m = neuMat({ color: v, roughness: .55 });
    else m = neuMat({ color: v, roughness: .62 });
    return extra[id] = m;
  }
  const marmor = () => tex(canvas(512, 512, (g, w, h) => { const r = rnd(29); g.fillStyle = '#e9e7e3'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.globalAlpha = .1 + r() * .35; g.strokeStyle = r() > .4 ? '#8d8b88' : '#b9b3a8'; g.lineWidth = .6 + r() * 2.4; let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += 20 + r() * 40; y += (r() - .4) * 46; g.lineTo(x, y); } g.stroke(); } }));
  const teileC = {};
  function teile(e) { // welche Materialien kommen vor?
    const k = e.k || e.n; if (teileC[k]) return teileC[k]; mats(); const g = roh({ ...e, mat: null, auf: 0 }), n = new Set(); g.traverse(o => { if (o.material) for (const q in M) if (M[q] === o.material) n.add(q); if (o.geometry) o.geometry.dispose(); }); return teileC[k] = n;
  }
  const HOLZ = [['Altholz', 'h:altholz', '#9a744f'], ['Fichte', 'h:fichte', '#c9a67c'], ['Eiche', 'h:eiche', '#94806a'], ['Räuchereiche', 'h:dunkel', '#6f4a30']];
  const LACK = [['Schwarz', 'c:#1b1b1c', '#1b1b1c'], ['Anthrazit', 'c:#3a3d40', '#3a3d40'], ['Weiss', 'c:#eceae5', '#eceae5'], ['Sand', 'c:#c9bba5', '#c9bba5'], ['Salbei', 'c:#8d9a83', '#8d9a83'], ['Waldgrün', 'c:#414a35', '#414a35'], ['Nachtblau', 'c:#29384a', '#29384a']];
  const STOFF = [['Hellgrau', 'c:#a3a7a9', '#a3a7a9'], ['Anthrazit', 'c:#45484b', '#45484b'], ['Creme', 'c:#e2dacb', '#e2dacb'], ['Beige', 'c:#b9a78c', '#b9a78c'], ['Waldgrün', 'c:#4b5138', '#4b5138'], ['Salbei', 'c:#8f9a84', '#8f9a84'], ['Rot', 'c:#a83a26', '#a83a26'], ['Cognac', 'c:#8a5530', '#8a5530'], ['Blau', 'c:#3b5068', '#3b5068'], ['Senf', 'c:#b98a34', '#b98a34']];
  const STEIN = [['Granit dunkel', 's:granit', '#3d3e40'], ['Beton', 's:beton', '#8e8c88'], ['Marmor', 's:marmor', '#e9e7e3']];
  const KERAMIK = [['Weiss', 'c:#f3f2ee', '#f3f2ee'], ['Anthrazit', 'c:#4a4b4c', '#4a4b4c'], ['Schwarz', 'c:#1f1f20', '#1f1f20'], ['Rot', 'c:#b93620', '#b93620'], ['Sand', 'c:#c9bba5', '#c9bba5'], ['Salbei', 'c:#8d9a83', '#8d9a83']];
  const METALL = [['Schwarz', 'c:#232625', '#232625'], ['Anthrazit', 'c:#4b4f51', '#4b4f51'], ['Rost', 'c:#7a4226', '#7a4226'], ['Weiss', 'c:#e8e6e1', '#e8e6e1'], ['Messing', 'c:#a98545', '#a98545'], ['Chrom', 'c:#b9bdc0', '#b9bdc0']];
  function felder(e) {
    const k = e.k || e.n, t = teile(e), L = [], da = (...n) => n.filter(x => t.has(x)), add = (id, name, keys, opt) => { if (keys.length) L.push({ id, name, keys, opt }); };
    const kueche = /^(Küchenzeile|Arbeitsfläche|Halbinsel|Oberschrank schwarz|Kühlschrank|Nische)/.test(k), hp = /Holzplatte/.test(k);
    add('front', 'Fronten', k === 'Garderobenwand' ? da('anthrazitD') : kueche ? da('schwarz', 'anthrazit', ...(k === 'Kühlschrank' ? ['stein'] : [])) : da('front'), [...HOLZ, ...LACK]);
    if (kueche && !/^(Oberschrank|Kühlschrank)/.test(k)) add('platte', 'Arbeitsplatte', hp ? da('holz') : da('stein'), [...STEIN, ...HOLZ]);
    else if (!/^Pflanze|^Grünpflanze/.test(k)) add('holz', 'Holz', da('holz', 'latte', 'braunHolz'), [...HOLZ, ...LACK]);
    if (/teppich$/i.test(k)) add('stoff', 'Farbe', da('teppich', 'fell', 'jute', 'natur', 'leinen'), STOFF);
    else {
      const neben = /^(Sessel|Stuhl)$/.test(k) ? ['stoffD'] : /^(Pouf|Vorhang)$/.test(k) ? ['leinen'] : /Fell/.test(k) ? ['fell'] : [];
      add('stoff', /^Bett|mit Bett$/.test(k) ? 'Bettwäsche und Kopfteil' : k === 'Vorhang' ? 'Stoff' : 'Bezug', da('stoff', 'beige', 'rotStoff', 'gruen', 'moos', 'leder', ...neben), STOFF);
      if (/sofa|^Bett|mit Bett$|^Etagen|^Sitzbank|Sitznische|^Sessel$|^Fellsessel|^Garderobe/i.test(k)) add('akzent', 'Kissen und Akzente', da('stoffD', 'leinen', 'braun').filter(x => !neben.includes(x)), STOFF);
    }
    add('keramik', 'Farbe', da('eiGrau', 'rot', 'weissGlanz').filter(x => k !== 'Badewanne Ei' || x === 'eiGrau'), KERAMIK);
    if (/^WC$|^Badewanne$/.test(k)) add('keramik', 'Farbe', da('schwarz'), KERAMIK);
    add('metall', /^(Cheminée|Hänge|Rund)/.test(k) ? 'Farbe' : 'Metall', da('guss', 'kupfer').filter(x => /leuchte|lampe|^Cheminée|^Hänge|^Rund/i.test(k)), METALL);
    add('wand', /Waldgrün$|^Waldwand/.test(k) ? 'Wandfarbe' : 'Paneel', da('gruenWand', ...(/^(TV-Wand|Wandregale|Steinwand)/.test(k) ? ['anthrazit'] : [])), [...LACK, ['Olivgrün', 'c:#565b4b', '#565b4b']]);
    if (!kueche && !/^(WC|Badewanne|Regendusche|Dusche|Hänge|Cheminée|Rund|Kochfeld|Spüle|Pflanze)/.test(k)) add('korpus', /tisch|stuhl|hocker|Pult|Sessel/i.test(k) ? 'Gestell' : 'Korpus und Metall', da('schwarz', 'stahl'), [...LACK, ['Messing', 'c:#a98545', '#a98545']]);
    return L;
  }
  function bau(e) {
    mats(); M.stein0 = M.stein0 || M.stein; if (!e.mat) return roh(e);
    const alt = {}; for (const f of felder(e)) { const v = e.mat[f.id]; if (typeof v === 'string' && /^(c:#[0-9a-f]{6}|h:[a-z]+|s:[a-z]+)$/.test(v)) for (const k of f.keys) { if (!(k in alt)) alt[k] = M[k]; M[k] = stoffArt(v, k); } }
    try { return roh(e); } finally { Object.assign(M, alt); }
  }
  function roh(e) {
    mats();
    const k = (e.k || e.n) === 'Rund Ø 60' ? 'Hängecheminée' : e.k || e.n, q = e.q || 0, w = q % 2 ? e.h : e.w, d = q % 2 ? e.w : e.h, g = new THREE.Group();
    const f = B[k] || (/^Bett/.test(k) ? B.Bett : null);
    f ? f(g, w, d, e.z, e) : box(g, w - 1, e.z, d - 1, M.holz);
    g.rotation.y = -(q * 90 + (e.a || 0)) * Math.PI / 180; g.position.set(e.x + e.w / 2 - 650, 0, e.y + e.h / 2 - 450);
    return g;
  }
  // Vorschaubild für den Katalog
  let V = null; const bilder = {};
  function bild(liste) {
    const id = holz + JSON.stringify(liste.map(e => [e.k || e.n, e.w, e.h, e.z, e.mat || 0, e.auf || 0])); if (bilder[id]) return bilder[id];
    mats();
    if (!V) { const re = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); re.setSize(480, 360); re.outputEncoding = THREE.sRGBEncoding; re.toneMapping = THREE.ACESFilmicToneMapping; re.shadowMap.enabled = true; re.shadowMap.type = THREE.PCFSoftShadowMap; const sc = new THREE.Scene(); sc.background = new THREE.Color('#ddd6cb'); sc.add(new THREE.HemisphereLight('#fff', '#b9a68a', .38)); const l = new THREE.DirectionalLight('#fff0d8', .85); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.001; l.shadow.normalBias = 1.5; sc.add(l, l.target); const b = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), M.boden.clone()); b.material.map = null; b.material.color.set('#cfc5b6'); b.rotation.x = -Math.PI / 2; b.receiveShadow = true; sc.add(b); V = { re, sc, l, ca: new THREE.PerspectiveCamera(28, 4 / 3, 10, 6000) }; }
    const g = new THREE.Group(); let x = 0; for (const e of liste) { const o = bau({ ...e, x: 650 + x, y: 450 - e.h / 2, q: 0 }); g.add(o); x += e.w + 25; }
    V.sc.add(g); const bx = new THREE.Box3().setFromObject(g), c = bx.getCenter(new THREE.Vector3()), s = bx.getSize(new THREE.Vector3()), r = Math.max(40, Math.hypot(s.x, s.y * 1.15, s.z) / 2), di = r / Math.sin(14 * Math.PI / 180) * .92;
    V.ca.position.set(c.x + di * .42, c.y + di * .3, c.z + di * .86); V.ca.lookAt(c); V.l.position.set(c.x + r * 1.6, c.y + r * 3, c.z + r * 2.4); V.l.target.position.copy(c); Object.assign(V.l.shadow.camera, { left: -r * 1.6, right: r * 1.6, top: r * 1.6, bottom: -r * 1.6, near: 1, far: r * 9 }); V.l.shadow.camera.updateProjectionMatrix();
    V.re.render(V.sc, V.ca); const u = V.re.domElement.toDataURL('image/jpeg', .82); V.sc.remove(g); g.traverse(o => o.geometry && o.geometry.dispose()); return bilder[id] = u;
  }
  // Wandfarbe: Farbton, Holzverkleidung oder Stein
  const WAND = [['Weiss', 'c:#f1efea', '#f1efea'], ['Creme', 'c:#e6dcc8', '#e6dcc8'], ['Greige', 'c:#c8bcab', '#c8bcab'], ['Hellgrau', 'c:#b9babb', '#b9babb'], ['Salbei', 'c:#9aa58f', '#9aa58f'], ['Olivgrün', 'c:#6d725c', '#6d725c'], ['Waldgrün', 'c:#414a35', '#414a35'], ['Rauchblau', 'c:#7f919f', '#7f919f'], ['Nachtblau', 'c:#29384a', '#29384a'], ['Terrakotta', 'c:#b4694a', '#b4694a'], ['Ocker', 'c:#c39a55', '#c39a55'], ['Anthrazit', 'c:#3a3d40', '#3a3d40'], ...HOLZ, ...STEIN.slice(1)];
  function wandMat(v) { mats(); if (!/^(c:#[0-9a-f]{6}|h:[a-z]+|s:[a-z]+)$/.test(v)) return null; if (v[0] !== 'c') { M.stein0 = M.stein0 || M.stein; return stoffArt(v, 'holz'); } const k = 'wand' + v; return extra[k] = extra[k] || neuMat({ color: v.slice(2), roughness: .95 }); }
  return { bau, box, mats, setHolz, add, bild, felder, WAND, wandMat };
})();
