// Bầu trời Trái Đất: màu trời tính từ tán xạ ánh sáng (Rayleigh, Mie, ozone), mây tích 3D và mây ti.
// Màu trời tính trên CPU ra một bảng nhỏ mỗi khi Mặt Trời đổi độ cao. Mây dò tia vào một ảnh toàn cảnh, mỗi khung hình vẽ một cột nên máy yếu vẫn chạy được.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
import { noiseTexture } from './clouds.js';

/* ---------- Tán xạ (km) ---------- */
const R0 = 6360, R1 = 6460, BR = [.0058, .0135, .0331], BM = .0045, BO = [.00065, .00188, .000085], HR = 8, HM = 1.2, EYE = .06;
const dens = h => [Math.exp(-h / HR), Math.exp(-h / HM), Math.max(0, 1 - Math.abs(h - 25) / 15)];
const TH = 40, TM = 96, TT = new Float32Array(TH * TM * 3);      // độ trong suốt từ độ cao h nhìn về hướng có cos góc thiên đỉnh mu
const hAt = i => 100 * (i / (TH - 1)) ** 2, muAt = j => { const x = j / (TM - 1) * 2 - 1; return Math.sign(x) * x * x; };
for (let i = 0; i < TH; i++) for (let j = 0; j < TM; j++) {
  const r = R0 + hAt(i), mu = muAt(j), o = (i * TM + j) * 3, g = r * r * (mu * mu - 1) + R0 * R0; if (mu < 0 && g > 0) continue;      // bị Trái Đất che
  const far = -r * mu + Math.sqrt(r * r * (mu * mu - 1) + R1 * R1), n = 60; let a = 0, b = 0, c = 0;
  for (let k = 0; k < n; k++) { const t0 = far * (k / n) ** 2, t1 = far * ((k + 1) / n) ** 2, t = (t0 + t1) / 2, d = dens(Math.sqrt(r * r + t * t + 2 * r * mu * t) - R0); a += d[0] * (t1 - t0); b += d[1] * (t1 - t0); c += d[2] * (t1 - t0); }
  for (let k = 0; k < 3; k++) TT[o + k] = Math.exp(-(BR[k] * a + BM * 1.1 * b + BO[k] * c));
}
function trans(h, mu, out) {
  const y = Math.sqrt(Math.min(99.9, Math.max(0, h)) / 100) * (TH - 1), x = (Math.sign(mu) * Math.sqrt(Math.abs(mu)) + 1) / 2 * (TM - 1), i = Math.min(TH - 2, y | 0), j = Math.min(TM - 2, x | 0), u = y - i, v = x - j, a = (i * TM + j) * 3, b = a + TM * 3;
  for (let k = 0; k < 3; k++) out[k] = (TT[a + k] * (1 - v) + TT[a + 3 + k] * v) * (1 - u) + (TT[b + k] * (1 - v) + TT[b + 3 + k] * v) * u; return out;
}
const W = 48, H = 40, A = new Float32Array(W * H * 3), B = new Float32Array(W * H * 3), halfA = new Uint16Array(W * H * 4), halfB = new Uint16Array(W * H * 4), one = THREE.DataUtils.toHalfFloat(1);
const table = d => { const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
const texA = table(halfA), texB = table(halfB), tv = [0, 0, 0], ts = [0, 0, 0];
function solve(sy) {      // sy: sin độ cao Mặt Trời. Cột: phương vị so với Mặt Trời 0 đến 180°, hàng: độ cao, dày ở gần chân trời
  const sx = Math.sqrt(Math.max(0, 1 - sy * sy)), N = 22, r = R0 + EYE;
  for (let j = 0; j < H; j++) {
    const el = (j / (H - 1)) ** 2 * Math.PI / 2, vy = Math.max(.0015, Math.sin(el)), vx = Math.sqrt(1 - vy * vy), far = -r * vy + Math.sqrt(r * r * (vy * vy - 1) + R1 * R1);
    for (let i = 0; i < W; i++) {
      const ca = Math.cos(i / (W - 1) * Math.PI), c = vx * sx * ca + vy * sy, pr = .0597 * (1 + c * c), o = (j * W + i) * 3; let odR = 0, odM = 0, odO = 0; const a = [0, 0, 0], b = [0, 0, 0];
      for (let k = 0; k < N; k++) {
        const t0 = far * (k / N) ** 2.2, t1 = far * ((k + 1) / N) ** 2.2, dt = t1 - t0, t = (t0 + t1) / 2, q = Math.sqrt(r * r + t * t + 2 * r * vy * t), h = q - R0, d = dens(h), mu = ((r + t * vy) * sy + t * vx * sx * ca) / q;
        odR += d[0] * dt / 2; odM += d[1] * dt / 2; odO += d[2] * dt / 2; trans(h, mu, ts); trans(h + 9, Math.min(1, mu * .8 + .1), tv);      // tv: ánh sáng tán xạ nhiều lần, ước lượng
        for (let e = 0; e < 3; e++) { const T = Math.exp(-(BR[e] * odR + BM * 1.1 * odM + BO[e] * odO)) * dt; a[e] += T * (BR[e] * d[0] * (ts[e] * pr + tv[e] * .024) + BM * d[1] * tv[e] * .03); b[e] += T * BM * d[1] * ts[e]; }
        odR += d[0] * dt / 2; odM += d[1] * dt / 2; odO += d[2] * dt / 2;
      }
      for (let e = 0; e < 3; e++) { A[o + e] = a[e]; B[o + e] = b[e]; const p = (j * W + i) * 4; halfA[p + e] = THREE.DataUtils.toHalfFloat(a[e]); halfB[p + e] = THREE.DataUtils.toHalfFloat(b[e]); if (!e) halfA[p + 3] = halfB[p + 3] = one; }
    }
  }
  texA.needsUpdate = texB.needsUpdate = true;
}
const mie = c => { const g = .76, k = 1 + g * g - 2 * g * c; return .1194 * (1 - g * g) * (1 + c * c) / ((2 + g * g) * k * Math.sqrt(k)); };
// Đọc bảng trong shader. skyT: ánh sáng trời theo hướng v, gl: mức vầng sáng quanh Mặt Trời
export const SKYF = `uniform sampler2D skA,skB;uniform float skE;
float miep(float c,float g){float k=1.+g*g-2.*g*c;return .1194*(1.-g*g)*(1.+c*c)/((2.+g*g)*k*sqrt(k));}
vec3 skyT(vec3 v,vec3 L,float gl){float y=max(v.y,0.);vec2 a=v.xz/max(length(v.xz),1e-4),b=L.xz/max(length(L.xz),1e-4);
  vec2 q=vec2(acos(clamp(dot(a,b),-1.,1.))/3.14159265,sqrt(asin(min(y,1.))/1.5707963))*vec2(${(W - 1) / W},${(H - 1) / H})+vec2(${.5 / W},${.5 / H});
  return (texture2D(skA,q).rgb+texture2D(skB,q).rgb*miep(dot(v,L),.76)*gl)*skE;}
vec3 film(vec3 c){c=pow(1.-exp(-max(c,0.)),vec3(.4545));return clamp(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.28),0.,1.);}`;

/* ---------- Mây ---------- */
const COLS = 48;
const VERT = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
// Ra: r nắng chiếu tới mây tích, g ánh sáng trời, b mây ti, a độ che của mây tích
const MARCH = `precision highp sampler3D;uniform sampler3D noise;uniform vec3 L;uniform vec2 wind,seed;uniform float cover,cirrus;varying vec2 u;
const float LO=1.15,HI=2.75;
float shape(vec3 p){vec2 w=p.xz+wind+seed;float h=(p.y-LO)/(HI-LO);if(h<0.||h>1.)return -1.;
  float big=textureLod(noise,vec3(w*.021,.31),0.).r*.62+textureLod(noise,vec3(w*.057,.77),0.).r*.38;float top=clamp((big-.30)*2.6,.12,1.);
  float n=textureLod(noise,vec3(w.x,p.y*1.25,w.y)*.118,0.).r*.6+textureLod(noise,vec3(w.x,p.y,w.y)*.29+.4,0.).g*.4;
  return (n*.62+big*.62-.86+cover*.42)*smoothstep(0.,.07,h)-.42*pow(h/top,2.)*step(.05,h)-(1.-smoothstep(0.,.07,h))*.12;}
float den(vec3 p){float d=shape(p);if(d<-.12)return d;vec3 q=p+vec3(wind.x*1.1,0.,wind.y*1.1)+vec3(seed.x,0.,seed.y);
  return d-(1.-textureLod(noise,q*.83,0.).g)*.13-(1.-textureLod(noise,q*2.3,0.).g)*.055+.06;}
void main(){float az=u.x*6.2831853,el=pow(u.y,1.6)*1.5707963;vec3 v=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));float y=max(v.y,.012);
  vec3 l=normalize(vec3(L.x,max(L.y,.07),L.z));float t0=LO/y,t1=min(HI/y,t0+16.),far=smoothstep(70.,38.,t0);float T=1.,S=0.,G=0.;
  if(far>0.){float st=(t1-t0)/44.,t=t0+st*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
    for(int i=0;i<44;i++){vec3 p=v*t;float d=den(p);
      if(d>0.){float a=1.-exp(-min(d*34.,9.)*st),o=0.,s=.07;for(int k=0;k<5;k++){s*=1.75;o+=max(k<2?den(p+l*s):shape(p+l*s),0.)*s;}o*=26.;
        float h=(p.y-LO)/(HI-LO),sun=.62*exp(-o)+.27*exp(-o*.28)+.11*exp(-o*.07);sun*=.55+.45*(1.-exp(-d*30.));
        S+=T*a*sun;G+=T*a*(.42+.58*smoothstep(0.,.55,h));T*=1.-a;if(T<.02)break;}
      t+=st;}}
  vec2 c=(v.xz/y*9.+wind*.6)*.012+seed*.07;vec2 e=vec2(c.x*.45+c.y*.2,c.y-c.x*.35);float w=textureLod(noise,vec3(e*.8,.2),0.).r,ci=textureLod(noise,vec3(e*vec2(1.2,5.)+w*.7,.6),0.).r*.55+textureLod(noise,vec3(e*vec2(3.1,14.)+w*1.3,.1),0.).r*.3+textureLod(noise,vec3(e*vec2(9.,31.)+w,.9),0.).r*.15;
  ci=smoothstep(.44,.78,ci)*smoothstep(.36,.64,w)*cirrus*smoothstep(.02,.16,v.y);
  gl_FragColor=vec4(S,G,ci,1.-T)*vec4(far,far,1.,far)+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;}`;
const SHOW = SKYF + `uniform sampler2D p0,p1;uniform float mixK,k,nt;uniform vec3 L,sunLow,sunHi,amb;varying vec3 p;
void main(){vec3 v=normalize(p);if(v.y<.002)discard;float x=atan(v.x,-v.z)/6.2831853;vec2 q=vec2(x,pow(asin(min(v.y,1.))/1.5707963,.625));
  vec4 c=mix(texture2D(p0,q),texture2D(p1,q),mixK);float m=dot(v,L),ph=.72+.9*miep(m,.55)+.5*miep(m,.86);float d=1.7/max(v.y,.01),hz=1.-exp(-d*.021);
  vec3 sky=skyT(v,L,1.),cum=sunLow*c.r*ph+amb*c.g;cum=mix(cum,sky*c.a,hz);
  float ci=c.b*.62*(1.-c.a);vec3 col=cum+ci*mix(sunHi*(.5+1.1*miep(m,.7))+amb*.5,sky,.35*hz);float a=c.a+ci;
  vec3 o=film(col/max(a,.003));o=max(o,vec3(.05,.062,.1)*nt);gl_FragColor=vec4(o*a*k,a*k);}`;

export function makeSky(scene, lite) {      // lite: máy yếu, ảnh mây nhỏ hơn
  const PW = lite ? 1152 : 1536, PH = lite ? 288 : 384, fine = lite ? 2.5 : 1;
  const nz = noiseTexture(), rt = [0, 1, 2].map(() => new THREE.WebGLRenderTarget(PW, PH, { depthBuffer: false, wrapS: THREE.RepeatWrapping, generateMipmaps: false }));
  const V3 = () => ({ value: new THREE.Vector3() }), sk = { skA: { value: texA }, skB: { value: texB }, skE: { value: 1 } };
  const march = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: VERT, fragmentShader: MARCH, uniforms: { noise: { value: nz }, L: V3(), wind: { value: new THREE.Vector2() }, seed: { value: new THREE.Vector2() }, cover: { value: .5 }, cirrus: { value: .5 } } });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), march), qs = new THREE.Scene(), qc = new THREE.Camera(); quad.frustumCulled = false; qs.add(quad);
  const u = { ...sk, p0: { value: rt[0].texture }, p1: { value: rt[0].texture }, mixK: { value: 1 }, k: { value: 0 }, nt: { value: 0 }, L: V3(), sunLow: V3(), sunHi: V3(), amb: V3() };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(960, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: u, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: SHOW }));
  mesh.renderOrder = 62; mesh.visible = false; mesh.frustumCulled = false; scene.add(mesh);
  let sun = 9, a = 0, b = 0, back = 1, col = 0, key = ''; const lit = new THREE.Vector3(0, 9, 0), next = new THREE.Vector3(), low = [0, 0, 0], hi = [0, 0, 0];
  const paint = (gl, t, x, w) => { rt[t].scissorTest = true; rt[t].scissor.set(x, 0, w, PH); const c = gl.getRenderTarget(); gl.setRenderTarget(rt[t]); gl.render(qs, qc); gl.setRenderTarget(c); };
  // Màu hiển thị của trời theo hướng: el độ cao (rad), ca: cos góc phương vị so với Mặt Trời
  const probe = (el, ca, out, lin) => {
    const i = Math.round(Math.acos(Math.max(-1, Math.min(1, ca))) / Math.PI * (W - 1)), j = Math.round(Math.sqrt(Math.max(0, el) / (Math.PI / 2)) * (H - 1)), o = (j * W + i) * 3, c = Math.cos(el) * Math.sqrt(Math.max(0, 1 - sun * sun)) * ca + Math.sin(el) * sun, m = Math.min(1.2, mie(c)), f = x => lin ? x : (1 - Math.exp(-x)) ** .4545;
    out.set(f((A[o] + B[o] * m) * sk.skE.value), f((A[o + 1] + B[o + 1] * m) * sk.skE.value), f((A[o + 2] + B[o + 2] * m) * sk.skE.value));
    if (!lin) { const l = .3 * out.x + .59 * out.y + .11 * out.z, g = x => Math.max(0, Math.min(1, l + (x - l) * 1.28)); out.set(g(out.x), g(out.y), g(out.z)); } return out;
  };
  return {
    sk, probe, low, pano: () => ({ t: rt[a].texture, k: mesh.visible ? u.k.value : 0 }),
    // Màu trời: gọi mỗi khung hình, chỉ tính lại khi Mặt Trời đổi độ cao đủ thấy
    air(L, dim) {
      if (Math.abs(L[1] - sun) > (Math.abs(L[1]) < .15 ? .0004 : .002) * fine) { sun = L[1]; solve(sun); }
      const deg = Math.asin(sun) * 180 / Math.PI, x = Math.max(0, Math.min(1, (6 - deg) / 14)); sk.skE.value = 13 * (1 + 7 * x * x * (3 - 2 * x)) * dim;      // mắt quen dần với bóng tối lúc chạng vạng
      trans(EYE, sun, low); return low;
    },
    // o: { L, k: độ hiện, cover, cirrus, seed: [x, z], step: quãng gió (km), key: đổi thì vẽ lại hết, nt }
    clouds(gl, o) {
      mesh.visible = o.k > .004; if (!mesh.visible) return; const m = march.uniforms; next.set(...o.L); m.wind.value.x += o.step; m.wind.value.y += o.step * .35;
      if (o.key !== key || lit.angleTo(next) > .3) {      // đổi chỗ, đổi ngày hoặc nhảy giờ: vẽ lại toàn bộ ngay
        key = o.key; m.L.value.copy(next); m.cover.value = o.cover; m.cirrus.value = o.cirrus; m.seed.value.set(...o.seed); lit.copy(next); a = b = 0; back = 1; col = 0; paint(gl, 0, 0, PW);
      } else {
        if (!col) { m.L.value.copy(next); } const w = PW / COLS; paint(gl, back, col * w, w);
        if (++col === COLS) { col = 0; a = b; b = back; back = 3 - a - b; if (a === b) back = (b + 1) % 3; lit.copy(m.L.value); }
      }
      u.p0.value = rt[a].texture; u.p1.value = rt[b].texture; u.mixK.value = a === b ? 1 : col / COLS;
      const E = sk.skE.value; u.k.value = o.k; u.nt.value = o.nt; u.L.value.copy(next); trans(2, sun, ts); u.sunLow.value.set(...ts).multiplyScalar(E * .2); trans(9.5, sun + .035, hi); u.sunHi.value.set(...hi).multiplyScalar(E * .19); probe(.9, -.2, u.amb.value, true).multiplyScalar(1.15);
    }
  };
}
