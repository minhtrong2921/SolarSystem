// Phế tích La Mã Baelo Claudia ở Bolonia (models/baelo.glb) và tàu cá, ghe, thúng ở biển Mũi Né (models/bien.glb), dựng bằng Blender.
// Phế tích: tường theo OpenStreetMap, vị trí cột đo từ ảnh máy bay. Mũi Né: số lượng, chỗ đặt, màu sơn là mô phỏng.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { loadModel } from './models.js';
import { haloPoints } from './river.js';
import { makeLang } from './lang.js';

const cl = (x, a, b) => Math.min(b, Math.max(a, x));
/* Nhà hát: lòng khán đài khoét vào sườn đồi thành mặt nón dốc đều, để bậc ngồi không bị đất trồi lên che */
const TX = 1192, TZ = -219.8, SX = -Math.sin(.342), SZ = Math.cos(.342), Y0 = -31.16;
export function carve(x, z, y) {
  const dx = x - TX, dz = z - TZ, r = Math.hypot(dx, dz); if (r >= 27 || dx * SX + dz * SZ >= -1.2) return y;
  return y + (Y0 - .12 + cl(Math.min(r, 24.2) - 9, 0, 99) * .4375 - (r > 9 ? .14 : 0) - y) * (1 - cl((r - 24.5) / 2.5, 0, 1));
}
const tier = (x, z) => { const dx = x - TX, dz = z - TZ, r = Math.hypot(dx, dz); return r < 9.3 || r > 25 || dx * SX + dz * SZ > .3 ? -1e9 : Y0 + .35 * Math.min(18, Math.floor((r - 9.3) / .8) + 1); };

/* Vật cản: đoạn [x1, z1, x2, z2, nửa dày] và hình tròn [x, z, bán kính], xếp vào ô 4 m để dò nhanh */
export function makeSolid(seg, cir) {
  const m = new Map(), put = (o, x0, x1, z0, z1) => { for (let i = Math.floor((x0 - 1) / 4); i <= Math.floor((x1 + 1) / 4); i++) for (let j = Math.floor((z0 - 1) / 4); j <= Math.floor((z1 + 1) / 4); j++) { const k = i + '_' + j; m.has(k) ? m.get(k).push(o) : m.set(k, [o]); } };
  for (const s of seg) put(s, Math.min(s[0], s[2]) - s[4], Math.max(s[0], s[2]) + s[4], Math.min(s[1], s[3]) - s[4], Math.max(s[1], s[3]) + s[4]); for (const c of cir) put(c, c[0] - c[2], c[0] + c[2], c[1] - c[2], c[1] + c[2]);
  return (x, z) => { for (const o of m.get(Math.floor(x / 4) + '_' + Math.floor(z / 4)) || []) { let a = o[0], b = o[1], r = o[2]; if (o.length > 3) { const u = o[2] - a, v = o[3] - b, t = cl(((x - a) * u + (z - b) * v) / (u * u + v * v || 1), 0, 1); a += u * t; b += v * t; r = o[4]; } if ((x - a) ** 2 + (z - b) ** 2 < (r + .28) ** 2) return true; } return false; };
}
/* Vật liệu có sương và độ cong Trái Đất như mặt đất */
export function hazy(m, airU, frag = '', key = '', vs = '', vb = '') {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, airU);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;uniform vec3 pc;' + vs).replace('#include <project_vertex>', `vec4 q=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      q=instanceMatrix*q;
      #endif
      ${vb}wp=(modelMatrix*q).xyz;vec2 o=wp.xz-pc.xz;wp.y-=dot(o,o)/12742000.;vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 wp;uniform vec3 fc,pc;uniform float fk;${vs}
      float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + frag)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fc,1.-exp(-length(wp-pc)*fk));');
  }; m.customProgramCacheKey = () => 'hazy' + key; return m;
}
export const onSeats = (x, z) => tier(x, z) > -1e8;
const STONE = { tuong: 1, tang: 1 };
export function makeBaelo(airU) {
  const g = new THREE.Group(), bin = []; let dead = false, solid = null, fl = [];
  const tex = (f, srgb) => { const t = new THREE.TextureLoader().load('textures/' + f + '.webp'); Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: 8, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace }); bin.push(t); return t; };
  Promise.all([loadModel('baelo'), fetch('textures/baelo.json').then(r => r.json())]).then(([src, J]) => {
    if (dead || !src) return; const o = src.clone(true); o.position.set(J.o[0], 0, J.o[1]);
    o.traverse(m => {
      if (!m.isMesh) return; const k = m.name, wall = k === 'tuong', st = STONE[k]; m.castShadow = m.receiveShadow = true;
      m.material = hazy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, color: wall ? new THREE.Color(1.5, 1.2, .92) : st ? new THREE.Color(.96, 1.02, 1.12) : new THREE.Color(.72, .7, .66), ...(st ? { map: tex(wall ? 'da-tuong' : 'da-tang', true), normalMap: tex(wall ? 'da-tuong-n' : 'da-tang-n'), normalScale: new THREE.Vector2(1.1, 1.1) } : {}) }), airU,
        st ? `{float a=n3(wp*.55),b=n3(wp*2.7+9.),c=n3(wp*11.);diffuseColor.rgb*=.74+.5*(a*.6+b*.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.36)))*vec3(.92,.95,.86),smoothstep(.5,.8,b*.6+c*.25+a*.25)*.6);diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.86);}` : 'diffuseColor.rgb*=.8+.35*n3(wp*vec3(6.,1.5,6.));', k); bin.push(m.material);      // vệt mưa và địa y xám
    });
    g.add(o); solid = makeSolid(J.seg, J.cir); fl = J.fl;
  }).catch(e => console.warn('Không tải được phế tích:', e));
  const floor = (x, z) => { if (!solid) return -1e9; let y = tier(x, z); for (const [cx, cz, a, hw, hl, h, up] of fl) { const dx = x - cx, dz = z - cz, s = dx * Math.sin(a) - dz * Math.cos(a), t = dx * Math.cos(a) + dz * Math.sin(a); if (Math.abs(s) < hl && Math.abs(t) < hw) y = Math.max(y, h + up * (s + hl) / (2 * hl)); } return y; };
  return { g, floor, solid: (x, z) => !!solid && solid(x, z), update() {}, dispose() { dead = true; for (const b of bin) b.dispose(); } };
}

/* ----- Mũi Né ----- */
const HULLS = [[.075, .25, .5], [.05, .19, .42], [.03, .22, .13], [.42, .07, .04], [.05, .3, .33], [.09, .13, .2]];
export function makeBien(airU, H, sea, shore, hsh, at, homes) {
  const g = new THREE.Group(), bin = [], U = { night: { value: 0 } }; let dead = false, kinds = null, solid = null, blob = null, halo = null;
  const L = { tau: [], ghe: [], thung: [], cheo: [], luoi: [], phao: [], ro: [] }, seg = [], cir = [], took = [];
  // Hướng ra biển ở một chỗ trên bờ
  const out = (x, z) => { const a = shore(x + 12, z) - shore(x - 12, z), b = shore(x, z + 12) - shore(x, z - 12), l = Math.hypot(a, b) || 1; return [-a / l, -b / l]; };
  const [nx, nz] = out(...at), E = []; { const [bx, bz] = at; for (let u = -420; u <= 420; u += 4) { let a = null; for (let d = -90; d < 130; d += 2) { const x = bx - nz * u + nx * d, z = bz + nx * u + nz * d; if (shore(x, z) < 0) { a = [x, z]; break; } } if (a) E.push([u, ...a]); } }      // mép nước, u: dọc bờ
  const edge = u => { let b = E[0]; for (const e of E) if (Math.abs(e[0] - u) < Math.abs(b[0] - u)) b = e; return b; }, free = (x, z, r) => took.every(t => Math.hypot(x - t[0], z - t[1]) > r + t[2]);
  let sd = 0; const R = () => hsh(sd++, 7, 311), put = (k, u, d, o) => { const e = edge(u), x = e[1] + nx * d, z = e[2] + nz * d; if (!free(x, z, o.r)) return null; const w = d > 0; if (w ? shore(x, z) > -2.5 : shore(x, z) < 1.5) return null; took.push([x, z, o.r]); const b = { x, z, y: w ? sea : H(x, z), a: o.a, s: o.s || 1, p: R() * 6.28, float: w, tip: o.tip || 0, flip: o.flip || 0, up: o.up || 0, c: HULLS[Math.floor(R() * HULLS.length)] }; L[k].push(b); return b; };
  const sa = Math.atan2(nx, -nz), D = Math.PI;      // góc mũi tàu: 0 là bắc, tăng về đông; sa: hướng ra biển
  const net = { u: [31, 52], d: 50 };      // hai tốp kéo lưới rùng: chừa bãi và mặt nước trước họ
  if (E.length) {
    for (const u of net.u) { const b = put('luoi', u, -16, { a: R() * 6.28, r: 1.2, s: .62 }); if (b) cir.push([b.x, b.z, .6]); for (let d = -14; d < 12; d += 1.4) { const e = edge(u); took.push([e[1] + nx * d, e[2] + nz * d, 1.3]); } }
    { const e = edge(41.5); for (let d = 14; d < 58; d += 7) for (const k of [-9, 0, 9]) took.push([e[1] - nz * k + nx * d, e[2] + nx * k + nz * d, 6]); }
    // Trên cát: ghe kéo lên bãi, thúng ngửa và úp, đống lưới, rổ, phao
    for (const [u, d] of [[-13, -10], [-9.4, -10.8], [-5.6, -9.6], [19, -11], [23, -9.8], [58, -10], [62, -11], [-52, -10], [-88, -11], [96, -10]]) { const a = sa + (R() - .5) * .3 + (R() < .3 ? D : 0), b = put('ghe', u, d, { a, r: 1.6, up: .27, tip: (R() < .5 ? -1 : 1) * .13 }); if (b) for (const q of [-2.6, -1.3, 1.3, 2.6]) took.push([b.x + Math.sin(a) * q, b.z - Math.cos(a) * q, 1.5]); if (b) seg.push([b.x - Math.sin(a) * 3, b.z + Math.cos(a) * 3, b.x + Math.sin(a) * 3.1, b.z - Math.cos(a) * 3.1, .8]); }
    for (let d = 0; d < 16; d += 1.5) took.push([at[2] + Math.sin(at[4] * Math.PI / 180) * (d - 3), at[3] - Math.cos(at[4] * Math.PI / 180) * (d - 3), 1.3]);      // chừa lối nhìn thẳng ra biển từ chỗ đứng
    for (let i = 0; i < 60 && L.thung.length < 26; i++) { const u = (i < 30 ? 34 : 130) * (R() * 2 - 1), fl = R() < .45, b = put('thung', u, -6 - 20 * R(), { a: R() * 6.28, r: 1.25, s: .9 + .2 * R(), flip: fl, up: fl ? .54 : -.09, tip: fl ? (R() < .5 ? .05 : .2) : .06 * R() }); if (b) { cir.push([b.x, b.z, 1.02 * b.s]); if (!fl && R() < .8) L.cheo.push({ ...b, up: .42, tip: .28, a: b.a + .7, float: false }); } }
    for (let i = 0; i < 16; i++) { const b = put('luoi', (i < 9 ? 32 : 120) * (R() * 2 - 1), -8 - 16 * R(), { a: R() * 6.28, r: 1.5, s: .8 + .5 * R() }); if (b) cir.push([b.x, b.z, 1 * b.s]); }
    for (let i = 0; i < 14; i++) { const b = put(i & 1 ? 'ro' : 'phao', (i < 9 ? 28 : 110) * (R() * 2 - 1), -6 - 17 * R(), { a: R() * 6.28, r: 1.2 }); if (b) cir.push([b.x, b.z, .7]); }
    // Dưới nước: tàu neo xếp hướng gần giống nhau vì cùng gió
    const wind = sa - .9; for (let i = 0; i < 26; i++) put('thung', 170 * (R() * 2 - 1), 9 + 150 * R() ** 1.4, { a: R() * 6.28, r: 2.2, s: .9 + .2 * R(), up: -.13 });
    for (let i = 0; i < 17; i++) put('ghe', 170 * (R() * 2 - 1), 10 + 70 * R(), { a: wind + (R() - .5) * .7, r: 4.5, s: .95 + .2 * R() });
    for (let i = 0; i < 90 && L.tau.length < 46; i++) put('tau', 400 * (R() * 2 - 1), 55 + 520 * R() ** 1.3, { a: wind + (R() - .5) * .6, r: 9.5, s: .85 + .3 * R() });
    for (let i = 0; i < 9; i++) put('tau', 400 * (R() * 2 - 1), 900 + 2600 * R(), { a: R() * 6.28, r: 12, s: 1 + .2 * R() });
  }
  solid = makeSolid(seg, cir);
  // Chỗ trống trên mặt nước cho thúng đang chèo: tránh thuyền đang ở đó và vùng lưới
  const water = [...L.tau, ...L.ghe, ...L.thung].filter(b => b.float), RR = b => L.tau.includes(b) ? 6.5 : L.ghe.includes(b) ? 3.4 : 1.2; for (const b of water) b.r = RR(b); const mid = edge(41.5);
  const clear = (x, z, r, me) => water.every(b => b === me || Math.abs(b.x - x) > r + b.r || Math.hypot(b.x - x, b.z - z) > r + b.r) && !(Math.abs(-(x - mid[1]) * nz + (z - mid[2]) * nx) < 17 && (x - mid[1]) * nx + (z - mid[2]) * nz < 56);
  const lang = E.length ? makeLang(airU, H, sea, shore, hsh, { nx, nz, sa, edge, took, view: [at[2], at[3]], net, list: L, solid, free: clear, homes }) : null; if (lang) g.add(lang.g);
  loadModel('bien').then(src => {
    if (dead || !src) return; const G = {}; let tx = null; src.traverse(o => { if (o.isMesh) { G[o.name] = o.geometry; tx ||= o.material; } });
    const base = hazy(new THREE.MeshStandardMaterial({ map: tx.map, normalMap: tx.normalMap, normalScale: new THREE.Vector2(1.1, 1.1), roughnessMap: tx.roughnessMap, metalnessMap: tx.metalnessMap, metalness: 0, roughness: 1 }), airU, `{float k=texture2D(metalnessMap,vMapUv).b,l=dot(diffuseColor.rgb,vec3(.25,.6,.15))/.13;diffuseColor.rgb=mix(diffuseColor.rgb,vH*l,smoothstep(.25,.7,k));}`, 'bien', 'varying vec3 vH;');
    const f = base.onBeforeCompile; base.onBeforeCompile = s => { f(s); s.vertexShader = 'attribute vec3 hc;\n' + s.vertexShader.replace('vec4 q=vec4(transformed,1.);', 'vec4 q=vec4(transformed,1.);vH=hc;'); }; bin.push(base);
    kinds = Object.entries(L).filter(([k, l]) => l.length && G[k]).map(([k, l]) => ({ k, l, far: k === 'tau' ? 75 : k === 'ghe' ? 45 : 22, m: [G[k], G[k + '0'] || G[k], G[k + '1'] || G[k + '0'] || G[k]].map((q, i) => { const ge = q.clone(), c = new THREE.InstancedBufferAttribute(new Float32Array(l.length * 3), 3); ge.setAttribute('hc', c); const m = new THREE.InstancedMesh(ge, base, l.length); m.frustumCulled = false; m.castShadow = !i; m.receiveShadow = true; m.count = 0; g.add(m); bin.push(ge); return m; }) }));
    // Vệt tối dưới thân tàu: chỗ nước soi bóng thân tàu, tàu càng xa càng quan trọng
    const fl = [...L.tau, ...L.ghe, ...L.thung].filter(b => b.float), pg = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); blob = { l: fl, m: new THREE.InstancedMesh(pg, hazy(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, color: '#06151a', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), airU, 'diffuseColor.a=.62*smoothstep(1.,.25,length(vP));', 'blob', 'varying vec2 vP;', 'vP=position.xz;'), fl.length) }; blob.m.frustumCulled = false; blob.m.renderOrder = 1; g.add(blob.m); bin.push(pg, blob.m.material);
    const S = new THREE.Vector3(), Q = new THREE.Quaternion(), X = new THREE.Vector3(), M = new THREE.Matrix4(); fl.forEach((b, i) => { const t = L.tau.includes(b), h = L.ghe.includes(b); blob.m.setMatrixAt(i, M.compose(X.set(b.x, sea + .04, b.z), Q.setFromAxisAngle(S.set(0, 1, 0), -b.a), new THREE.Vector3((t ? 2.9 : h ? 1.5 : 1.5) * b.s, 1, (t ? 7.6 : h ? 4.2 : 1.5) * b.s))); });
    const hp = L.tau.flatMap((b, i) => { const s = Math.sin(b.a), c = -Math.cos(b.a), w = i % 3 ? [1, .93, .75] : [.75, 1, .85]; return [[1.2, 5.3], [-3.2, 4.6]].map(([d, y]) => [b.x + s * d * b.s, sea + y * b.s, b.z + c * d * b.s, 7, ...w]); }); if (hp.length) { halo = haloPoints(hp, airU, U); g.add(halo.m); bin.push(halo.g, halo.m.material); }
  }).catch(e => console.warn('Không tải được tàu thuyền:', e));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Z = new THREE.Quaternion(), EU = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
  return {
    g, list: L, lang, solid: (x, z) => solid(x, z) || !!lang?.solid(x, z), floor: (x, z) => lang ? lang.floor(x, z) : -1e9, over: (x, z, r) => !!lang?.over(x, z, r),
    update(px, pz, t, night, fov = 60, az = 0) {      // sóng làm tàu nhấp nhô; chiếc ở gần dùng mẫu kỹ, ở xa dùng mẫu nhẹ
      U.night.value = night; if (!kinds) { lang?.update(px, pz, t, night, fov, az); return; } const zoom = Math.max(1, 55 / fov), ax = Math.sin(az), az_ = -Math.cos(az), cut = Math.cos(Math.min(3.1, fov * .0175 * 1.15 + .12));
      for (const K of kinds) {
        const n = [0, 0, 0], big = K.k === 'tau' ? 1 : K.k === 'ghe' ? 1.5 : 2;
        for (const b of K.l) {
          const dx = b.x - px, dz = b.z - pz, d = Math.hypot(dx, dz); if (d > 90 && dx * ax + dz * az_ < cut * d) continue;      // ở xa và ngoài khung nhìn thì bỏ qua
          if (d > 450 * zoom && K.k !== 'tau' && K.k !== 'ghe') continue;
          const i = d < K.far * zoom ? 0 : d < K.far * zoom * 4 ? 1 : 2, m = K.m[i], w = b.float ? 1 : 0, a = t * (1.25 + .13 * big), y = b.y + b.up * b.s + w * (.1 * Math.sin(a * .8 + b.p) + .05 * Math.sin(a * 1.7 + b.p * 2.3));
          EU.set((b.flip ? Math.PI : 0) + w * .022 * big * Math.sin(a * .9 + b.p * 1.7), -b.a + w * .05 * Math.sin(t * .21 + b.p), b.tip + w * .035 * big * Math.sin(a + b.p), 'YXZ'); m.setMatrixAt(n[i], M.compose(P.set(b.x, y, b.z), Q.setFromEuler(EU), S.setScalar(b.s))); if (b.row) (b.M ||= new THREE.Matrix4()).copy(M); m.geometry.attributes.hc.setXYZ(n[i]++, ...b.c);
        }
        K.m.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.hc.needsUpdate = true; });
      }
      if (blob) { let k = 0; blob.l.forEach((b, i) => { if (b.row) { k = 1; blob.m.setMatrixAt(i, M.compose(P.set(b.x, sea + .04, b.z), Q.identity(), S.set(1.5 * b.s, 1, 1.5 * b.s))); } }); if (k) blob.m.instanceMatrix.needsUpdate = true; }
      lang?.update(px, pz, t, night, fov, az);
    },
    dispose() { dead = true; for (const b of bin) b.dispose(); for (const K of kinds || []) for (const m of K.m) m.dispose(); blob?.m.dispose(); lang?.dispose(); },
  };
}
