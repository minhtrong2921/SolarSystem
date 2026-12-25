// Bầu trời Sao Hỏa và các hành tinh khí: màu trời, màu nắng và ánh trời hắt xuống đất, tính từ tán xạ ánh sáng của khí và bụi. Trái Đất dùng sky.js riêng.
// Tính trên CPU ra một bảng nhỏ mỗi khi Mặt Trời đổi độ cao, giống cách của sky.js
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const EYE = .06, NO3 = [0, 0, 0];      // km
// Nơi khác, đỏ/lục/lam. tau: độ đục của bụi hay sương theo phương thẳng đứng, w: phần ánh sáng được tán xạ (còn lại bị hút), f: phần tán xạ dồn về phía trước theo độ nhọn G, phần còn lại theo g0,
// ray: độ đục của riêng chất khí, hut: khí hút màu (mêtan hút đỏ), dat: màu mặt đất hoặc tầng mây hắt ngược lên, E: mức phơi sáng
const AIRS = {
  // Bụi: độ đục .55 là mức thường gặp. Cỡ hạt 1,4 micromet và chiết suất (khoáng sáng lẫn 3% hematit) lấy từ CosmoScout VR (Schneegans và cộng sự 2024), tính tán xạ Mie bằng miepython ở 640, 550, 450 nm rồi khớp w, f, G, g0.
  // Hematit hút lam nên trời nâu vàng; hạt dồn màu lam về phía trước mạnh nhất nên quanh Mặt Trời ngả xanh
  mars: { R: 3390, top: 80, HR: 11, HM: 11, ray: [.0014, .0026, .0057], tau: [.55, .55, .55], w: [.949, .828, .708], G: [.913, .929, .944], f: [.572, .627, .703], g0: .48, dat: [.3, .17, .09], E: 3.3 },
  // Hành tinh khí: khí hydro và heli tán xạ Rayleigh, độ đục tính từ chiết suất hydro, trọng lực và áp suất ở chỗ đứng ngay trên mây (.7 / 1 / .5 / .5 bar). Lớp sương mỏng trên mây và độ hút đỏ của mêtan là ước lượng; dat là màu tầng mây
  jupiter: { R: 69911, top: 260, HR: 27, HM: 20, ray: [.041, .075, .167], tau: [.16, .17, .18], w: [.99, .96, .87], G: [.8, .8, .8], f: [.5, .5, .5], g0: .4, dat: [.72, .6, .45], E: 5.5 },
  saturn: { R: 58232, top: 560, HR: 59, HM: 45, ray: [.135, .25, .56], tau: [.5, .54, .6], w: [.99, .955, .84], G: [.8, .8, .8], f: [.5, .5, .5], g0: .4, dat: [.75, .64, .44], E: 3.6 },
  uranus: { R: 25362, top: 270, HR: 28, HM: 20, ray: [.068, .125, .28], tau: [.14, .14, .14], w: [.98, .98, .97], G: [.78, .78, .78], f: [.5, .5, .5], g0: .4, hut: [.045, .006, 0], dat: [.42, .68, .72], E: 3.6 },
  neptune: { R: 24622, top: 200, HR: 20, HM: 15, ray: [.057, .104, .232], tau: [.1, .1, .1], w: [.98, .98, .98], G: [.78, .78, .78], f: [.5, .5, .5], g0: .4, hut: [.06, .008, 0], dat: [.25, .45, .72], E: 3.6 }
};
let P = null, TT, MS;
const dens = h => [Math.exp(-h / P.HR), Math.exp(-h / P.HM)];
const TH = 40, TM = 96, hAt = i => P.top * (i / (TH - 1)) ** 2, muAt = j => { const x = j / (TM - 1) * 2 - 1; return Math.sign(x) * x * x; };
// Độ trong suốt từ độ cao h nhìn về hướng có cos góc thiên đỉnh mu
function clear() {
  const TT = new Float32Array(TH * TM * 3), R0 = P.R, R1 = R0 + P.top, { BR, BE, BA = NO3 } = P;
  for (let i = 0; i < TH; i++) for (let j = 0; j < TM; j++) {
    const r = R0 + hAt(i), mu = muAt(j), o = (i * TM + j) * 3, g = r * r * (mu * mu - 1) + R0 * R0; if (mu < 0 && g > 0) continue;      // bị hành tinh che
    const far = -r * mu + Math.sqrt(r * r * (mu * mu - 1) + R1 * R1), n = 60; let a = 0, b = 0;
    for (let k = 0; k < n; k++) { const t0 = far * (k / n) ** 2, t1 = far * ((k + 1) / n) ** 2, t = (t0 + t1) / 2, d = dens(Math.sqrt(r * r + t * t + 2 * r * mu * t) - R0); a += d[0] * (t1 - t0); b += d[1] * (t1 - t0); }
    for (let k = 0; k < 3; k++) TT[o + k] = Math.exp(-((BR[k] + BA[k]) * a + BE[k] * b));
  } return TT;
}
function trans(h, mu, out) {
  const y = Math.sqrt(Math.min(.999, Math.max(0, h) / P.top)) * (TH - 1), x = (Math.sign(mu) * Math.sqrt(Math.abs(mu)) + 1) / 2 * (TM - 1), i = Math.min(TH - 2, y | 0), j = Math.min(TM - 2, x | 0), u = y - i, v = x - j, a = (i * TM + j) * 3, b = a + TM * 3;
  for (let k = 0; k < 3; k++) out[k] = (TT[a + k] * (1 - v) + TT[a + 3 + k] * v) * (1 - u) + (TT[b + k] * (1 - v) + TT[b + 3 + k] * v) * u; return out;
}
// Ánh sáng dội nhiều lần trong không khí và từ mặt đất, theo độ cao và góc Mặt Trời (cách của Hillaire 2020)
const NH = 8, NM = 28, msMu = j => { const x = j / (NM - 1) * 2 - 1; return Math.sign(x) * x * x; };
function bounce() {
  const M = new Float32Array(NH * NM * 3), t = [0, 0, 0], R0 = P.R, dirs = []; for (let a = 0; a < 8; a++) for (let b = 0; b < 6; b++) { const z = (a + .5) / 4 - 1, s = Math.sqrt(1 - z * z), q = (b + .5) / 6 * Math.PI; dirs.push([s * Math.cos(q), z]); }
  for (let i = 0; i < NH; i++) for (let j = 0; j < NM; j++) {
    const r = R0 + Math.max(.02, P.top * .7 * (i / (NH - 1)) ** 2), mu = msMu(j), sx = Math.sqrt(1 - mu * mu), L2 = [0, 0, 0], F = [0, 0, 0];
    for (const [vx, vy] of dirs) {
      const g = r * r * (vy * vy - 1) + R0 * R0, hit = vy < 0 && g > 0, far = hit ? -r * vy - Math.sqrt(g) : -r * vy + Math.sqrt(r * r * (vy * vy - 1) + (R0 + P.top) ** 2), n = 14, T = [1, 1, 1];
      for (let k = 0; k < n; k++) { const t0 = far * (k / n) ** 2, t1 = far * ((k + 1) / n) ** 2, dt = t1 - t0, s = (t0 + t1) / 2, q = Math.sqrt(r * r + s * s + 2 * r * vy * s), d = dens(q - R0); trans(q - R0, ((r + s * vy) * mu + s * vx * sx) / q, t);
        for (let e = 0; e < 3; e++) { const sc = P.BR[e] * d[0] + P.BS[e] * d[1], x = sc + (P.BE[e] - P.BS[e]) * d[1] + (P.BA ? P.BA[e] * d[0] : 0), w = T[e] * (x > 1e-9 ? (1 - Math.exp(-x * dt)) / x : dt) * sc; L2[e] += w * t[e] * .0796; F[e] += w; T[e] *= Math.exp(-x * dt); } }
      if (hit) { const m = ((r + far * vy) * mu + far * vx * sx) / R0; trans(0, m, t); for (let e = 0; e < 3; e++) { L2[e] += T[e] * P.dat[e] / Math.PI * Math.max(0, m) * t[e]; F[e] += T[e] * P.dat[e] * .8; } }
    }
    for (let e = 0; e < 3; e++) M[(i * NM + j) * 3 + e] = L2[e] / dirs.length / (1 - Math.min(.97, F[e] / dirs.length));
  } return M;
}
function many(h, mu, out) {
  const y = Math.min(NH - 1.001, Math.sqrt(Math.max(0, h) / (P.top * .7)) * (NH - 1)), x = Math.min(NM - 1.001, (Math.sign(mu) * Math.sqrt(Math.abs(mu)) + 1) / 2 * (NM - 1)), i = y | 0, j = x | 0, u = y - i, v = x - j, a = (i * NM + j) * 3, b = a + NM * 3;
  for (let k = 0; k < 3; k++) out[k] = (MS[a + k] * (1 - v) + MS[a + 3 + k] * v) * (1 - u) + (MS[b + k] * (1 - v) + MS[b + 3 + k] * v) * u; return out;
}
// Đổi sang không khí của nơi khác. Phần tán xạ dồn thẳng về phía trước coi như vẫn đi tiếp, nên nắng và tia nhìn bị cản ít hơn độ đục đo được
const ready = {};
function use(id) {
  if (!ready[id]) {
    const p = P = AIRS[id]; p.BR = p.ray.map(x => x / p.HR); if (p.hut) p.BA = p.hut.map(x => x / p.HR);
    p.BF = p.tau.map((x, i) => x / p.HM * p.w[i] * p.f[i]); p.BS = p.tau.map((x, i) => x / p.HM * p.w[i] * (1 - p.f[i])); p.BE = p.tau.map((x, i) => x / p.HM - p.BF[i]);
    TT = clear(); MS = bounce(); ready[id] = [p, TT, MS];
  }
  [P, TT, MS] = ready[id];
}
const W = 48, H = 40, A = new Float32Array(W * H * 3), B = new Float32Array(W * H * 3), halfA = new Uint16Array(W * H * 4), halfB = new Uint16Array(W * H * 4), one = THREE.DataUtils.toHalfFloat(1), ts = [0, 0, 0], tv = [0, 0, 0];
const table = d => { const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const texA = table(halfA), texB = table(halfB);
let Gx = [.76, .76, .76];      // độ nhọn lúc này: nắng càng thấp càng bị tán xạ về phía trước nhiều lần, quầng quanh Mặt Trời càng rộng
const mieV = (c, e) => { const g = Gx[e], k = 1 + g * g - 2 * g * c; return .1194 * (1 - g * g) * (1 + c * c) / ((2 + g * g) * k * Math.sqrt(k)); };
// sy: sin độ cao Mặt Trời. Cột: phương vị so với Mặt Trời 0 đến 180°, hàng: độ cao, dày ở gần chân trời. Bảng A: phần tỏa đều, bảng B: phần dồn về phía trước. sum: tổng ánh sáng cả vòm trời rọi xuống mặt đất phẳng
const sum = [0, 0, 0];
function solveAir(sy) {
  { const am = 1 / (Math.max(sy, 0) + .06); Gx = P.G.map((g, e) => g ** (1 + Math.min(2.5, .5 * P.tau[e] * P.w[e] * P.f[e] * am))); }
  const { BR, BS, BF, BE, BA = NO3, R: R0, g0 } = P, R1 = R0 + P.top, sx = Math.sqrt(Math.max(0, 1 - sy * sy)), N = 24, r = R0 + EYE; sum[0] = sum[1] = sum[2] = 0; const hg = (c, g) => { const k = 1 + g * g - 2 * g * c; return .0796 * (1 - g * g) / (k * Math.sqrt(k)); };
  for (let j = 0; j < H; j++) {
    const el = (j / (H - 1)) ** 2 * Math.PI / 2, vy = Math.max(.0015, Math.sin(el)), vx = Math.sqrt(1 - vy * vy), far = -r * vy + Math.sqrt(r * r * (vy * vy - 1) + R1 * R1), dom = Math.PI / 2 * 2 * (j / (H - 1)) / (H - 1) * Math.cos(el) * vy * 2 * Math.PI / (W - 1);
    for (let i = 0; i < W; i++) {
      const ca = Math.cos(i / (W - 1) * Math.PI), c = vx * sx * ca + vy * sy, pr = .0597 * (1 + c * c), pm = hg(c, g0), o = (j * W + i) * 3, p = (j * W + i) * 4, T = [1, 1, 1], a = [0, 0, 0], b = [0, 0, 0];
      for (let k = 0; k < N; k++) {
        const t0 = far * (k / N) ** 2, t1 = far * ((k + 1) / N) ** 2, dt = t1 - t0, t = (t0 + t1) / 2, q = Math.sqrt(r * r + t * t + 2 * r * vy * t), h = q - R0, dr = Math.exp(-h / P.HR), dm = Math.exp(-h / P.HM), mu = ((r + t * vy) * sy + t * vx * sx * ca) / q; trans(h, mu, ts); many(h, mu, tv);
        for (let e = 0; e < 3; e++) { const x = (BR[e] + BA[e]) * dr + BE[e] * dm, w = T[e] * (1 - Math.exp(-x * dt)) / Math.max(x, 1e-9); a[e] += w * (BR[e] * dr * (ts[e] * pr + tv[e]) + BS[e] * dm * (ts[e] * pm + tv[e])); b[e] += w * BF[e] * dm * ts[e]; T[e] *= Math.exp(-x * dt); }
      }
      for (let e = 0; e < 3; e++) { A[o + e] = a[e]; B[o + e] = b[e]; halfA[p + e] = THREE.DataUtils.toHalfFloat(a[e]); halfB[p + e] = THREE.DataUtils.toHalfFloat(b[e]); sum[e] += (a[e] + b[e] * Math.min(4, mieV(c, e))) * dom * (i && i < W - 1 ? 1 : .5); } halfA[p + 3] = halfB[p + 3] = one;
    }
  }
  texA.needsUpdate = texB.needsUpdate = true;
}
// Đọc bảng trong shader. airT: ánh sáng trời theo hướng v, gl: mức vầng sáng quanh Mặt Trời
export const AIRF = `uniform sampler2D aiA,aiB;uniform float aiE;uniform vec3 aiG;
float airP(float c,float g){float k=1.+g*g-2.*g*c;return .1194*(1.-g*g)*(1.+c*c)/((2.+g*g)*k*sqrt(k));}
vec3 airT(vec3 v,vec3 L,float gl){float y=max(v.y,0.),m=dot(v,L);vec2 a=v.xz/max(length(v.xz),1e-4),b=L.xz/max(length(L.xz),1e-4);
  vec2 q=vec2(acos(clamp(dot(a,b),-1.,1.))/3.14159265,sqrt(asin(min(y,1.))/1.5707963))*vec2(${(W - 1) / W},${(H - 1) / H})+vec2(${.5 / W},${.5 / H});
  return (texture2D(aiA,q).rgb+texture2D(aiB,q).rgb*vec3(airP(m,aiG.x),airP(m,aiG.y),airP(m,aiG.z))*gl)*aiE;}
vec3 filmA(vec3 c){c=max(c,0.);float m=max(max(c.r,c.g),max(c.b,1e-5));vec3 s=1.-exp(-c);s=pow(mix(c/m*(1.-exp(-m)),s,.2),vec3(.4545));return clamp(mix(vec3(dot(s,vec3(.3,.59,.11))),s,1.12),0.,1.);}`;      // filmA: nén chỗ chói theo kênh sáng nhất nên quầng quanh Mặt Trời giữ được màu

// Sương xa trên mặt đất và đá: cùng màu với chân trời ở hướng đang nhìn, cộng theo ánh sáng nên chỗ tối ở xa nhạt trước. fg: màu phía Mặt Trời và độ mạnh, a âm là chỉ dùng một màu fc; fL: hướng Mặt Trời, w là quầng ở nơi khí rất dày; fn: quầng gọn hay loang
export const HAZE = 'uniform vec4 fg,fL;uniform float fn;vec3 hazy(vec3 o,vec3 v,vec3 fc,float fk){float d=length(v),k=1.-exp(-d*fk);if(fg.a<0.)return mix(o,fc,k);if(k<=0.)return o;float c=dot(v/d,fL.xyz);vec3 f=mix(fc,fg.rgb,fg.a*pow(max(c*.5+.5,0.),fn))+fg.rgb*fL.w*pow(max(c,0.),5.);return pow(mix(pow(max(o,0.),vec3(2.2)),pow(f,vec3(2.2)),k),vec3(1./2.2));}\n';

const lumi = v => .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
export function makeAir(lite) {      // lite: máy yếu, tính lại thưa hơn
  const sk = { aiA: { value: texA }, aiB: { value: texB }, aiE: { value: 1 }, aiG: { value: new THREE.Vector3(.76, .76, .76) } }, fine = lite ? 2.5 : 1, low = [0, 0, 0]; let at = '', t0 = 0, sun = 9;
  return {
    sk, has: id => id in AIRS,
    // Màu hiển thị của trời theo hướng: el độ cao (rad), ca: cos góc phương vị so với Mặt Trời
    probe(el, ca, out) {
      const i = Math.round(Math.acos(Math.max(-1, Math.min(1, ca))) / Math.PI * (W - 1)), j = Math.round(Math.sqrt(Math.max(0, el) / (Math.PI / 2)) * (H - 1)), o = (j * W + i) * 3, c = Math.cos(el) * Math.sqrt(Math.max(0, 1 - sun * sun)) * ca + Math.sin(el) * sun;
      const q = [0, 1, 2].map(e => (A[o + e] + B[o + e] * Math.min(1.2, mieV(c, e))) * sk.aiE.value), M = Math.max(...q, 1e-5), s = q.map(x => (.8 * x / M * (1 - Math.exp(-M)) + .2 * (1 - Math.exp(-x))) ** .4545), l = .3 * s[0] + .59 * s[1] + .11 * s[2];
      return out.set(...s.map(x => Math.max(0, Math.min(1, l + (x - l) * 1.12))));
    },
    // Gọi mỗi khung hình. Trả về nắng chiếu thẳng (dir), ánh sáng cả vòm trời (sky), k: mắt quen dần khi trời tối, theo tổng ánh sáng, tau: độ đục thẳng đứng, glow: màu sát Mặt Trời
    now(id, L, dim) {
      if (at !== id) { use(at = id); sun = 9; if (!P.ref) { solveAir(1); trans(0, 1, ts); P.ref = lumi(ts) + lumi(sum); } }
      const dy = Math.abs(L[1] - sun); if (dy > (Math.abs(L[1]) < .15 ? .0006 : .003) * fine && (dy > .08 || performance.now() - t0 > 45)) { t0 = performance.now(); sun = L[1]; solveAir(sun); trans(EYE, sun, low); sk.aiG.value.set(...Gx); }      // tua nhanh thì vài khung hình mới tính lại một lần
      const all = lumi(low) * Math.max(0, sun) + lumi(sum), k = Math.min(60, (P.ref / Math.max(all, 1e-6)) ** .7); sk.aiE.value = P.E * k * dim;
      return { dir: low, sky: sum, k, tau: lumi([0, 1, 2].map(e => P.ray[e] + (P.hut ? P.hut[e] : 0) + P.BE[e] * P.HM)), glow: [0, 1, 2].map(e => low[e] * P.BF[e] * mieV(.99, e)) };
    }
  };
}
