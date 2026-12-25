// Tiểu hành tinh Bennu: đứng giữa hố nhỏ Nightingale, nơi tàu OSIRIS-REx chạm tay robot xuống lấy đất đá ngày 20/10/2020. Mặt đất là lưới thật có vách dựng đứng và gầm đá, không phải bản đồ độ cao như nơi khác.
// Quanh chỗ đứng 25 m lấy từ lưới laser OLA 5 cm, xa hơn là lưới laser 40 cm của cả Bennu. Người và máy quay đi theo hai lớp độ cao rút ra từ chính hai lưới đó.
// textures/bennu.bin: JSON { gan, xa: { Q: mét mỗi đơn vị, k: [[số đỉnh, số chỉ số] của từng khối] } }, hai lớp độ cao 512x512 (ô 10 cm và 80 cm), rồi từng khối: vị trí (hiệu với đỉnh trước), hướng mặt + mức là tảng đá, phần trời nhìn thấy, chỉ số (đỉnh cao nhất đã gặp trừ đi chỉ số)
// textures/bennu-near.jpg (ô 5 cm), -far.jpg (ô 20 cm): R, G là hướng mặt về đông, về nam, B là độ sáng x 100, từ ảnh tàu OSIRIS-REx đã bỏ phần sáng tối do nắng. -dam: ô đá dăm 1,5 m, -da: ô mặt tảng đá 2,4 m, cả hai lặp lại và là mô phỏng; R, G là độ dốc, B là đậm nhạt
import { CG, HAT } from './saochoi.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ----- Bóng nắng: ba ảnh độ sâu nhìn từ phía Mặt Trời: quanh chân 9 m, cả hố 31 m, cả vùng. Bennu quay một vòng 4,3 giờ nên vài giây phải vẽ lại một ảnh ----- */
const BAN = [9, 31, 0], TURN = [.0016, .0034, .0068];
Object.assign(CG, { beA: { value: null }, beB: { value: null }, beC: { value: null }, beM: { value: new Float32Array(48) } });
const BEP = `uniform highp sampler2DShadow beA,beB,beC;uniform mat4 beM[3];
float be4(highp sampler2DShadow t,vec3 a,float r){return .25*(textureLod(t,a+vec3(r,.4*r,0.),0.)+textureLod(t,a+vec3(-.4*r,r,0.),0.)+textureLod(t,a+vec3(-r,-.4*r,0.),0.)+textureLod(t,a+vec3(.4*r,-r,0.),0.));}
float beS(vec3 w,vec3 n){float s=1.;vec3 a=(beM[0]*vec4(w+n*.016,1.)).xyz;vec2 e=abs(a.xy-.5);if(max(e.x,e.y)<.485)s=be4(beA,a,.0005);
else{a=(beM[1]*vec4(w+n*.05,1.)).xyz;e=abs(a.xy-.5);if(max(e.x,e.y)<.49)s=be4(beB,a,.00042);
else{a=(beM[2]*vec4(w+n*.35,1.)).xyz;e=abs(a.xy-.5);if(max(e.x,e.y)<.499)s=be4(beC,a,.00034);}}return s;}
`;
export const HZB = 'uniform vec3 sl;' + BEP + '#define hzS(a,b,n) beS(wp,vec3(0.,1.,0.))\n#define HBN ' + HAT('inverseTransformDirection(normal,viewMatrix)') + '\n';      // bản cho đá

/* ----- Tải dữ liệu ----- */
export async function loadBe(THREE, k, d, b, ani) {
  const L = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, L))), N = 512; let o = 4 + L, p = 0;
  const h = [0, 1].map(() => { const a = new Int16Array(b, o, N * N); o += N * N * 2; return a; }), u = new Uint8Array(b, o);
  const v = () => { let x = 0, s = 0, c; do { c = u[p++]; x |= (c & 127) << s; s += 7; } while (c > 127); return x; }, z = () => { const x = v(); return x & 1 ? -((x + 1) >> 1) : x >> 1; };
  const khoi = ({ Q, k }) => ({ Q, l: k.map(([n, m]) => {
    const P = new Int16Array(n * 4), I = new Uint16Array(m); let x = 0, y = 0, t = 0, w = 0; for (let i = 0; i < n * 4; i += 4) { P[i] = x += z(); P[i + 1] = y += z(); P[i + 2] = t += z(); }
    const G = new Int8Array(b.slice(o + p, o + p + n * 4)); p += n * 4; for (let i = 0; i < n; i++) P[i * 4 + 3] = u[p++] * 128; for (let i = 0; i < m; i++) { const q = w - v(); I[i] = q; if (q === w) w++; } return { P, G, I };
  }) });
  d.gan = khoi(J.gan); d.ngoai = khoi(J.xa);
  const at = (a, x, z) => { x = clamp(x, 0, N - 1.001); z = clamp(z, 0, N - 1.001); const i = x | 0, j = z | 0, p = x - i, q = z - j, c = j * N + i; return (a[c] * (1 - p) + a[c + 1] * p) * (1 - q) + (a[c + N] * (1 - p) + a[c + N + 1] * p) * q; };
  d.H = (x, z) => { const w = sm(23.8, 25.2, Math.max(Math.abs(x), Math.abs(z))), a = w < 1 ? at(h[0], (x - .025) / .1 + 256, (z - .025) / .1 + 256) * .001 : 0; return w ? a * (1 - w) + at(h[1], (x - .2) / .8 + 256, (z - .2) / .8 + 256) * .01 * w : a; };
  const T = new THREE.TextureLoader(), [near, far, dam, da] = await Promise.all(['near', 'far', 'dam', 'da'].map(f => T.loadAsync(`textures/${k}-${f}.jpg`)));
  for (const t of [near, far, dam, da]) Object.assign(t, { flipY: false, anisotropy: Math.min(8, ani), needsUpdate: true }); for (const t of [dam, da]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  d.near = near; d.far = far; d.dam = dam; d.da = da; d.lum = () => 1; d.mau = (x, z, C) => C; d.hz = Object.assign(new THREE.DataTexture(new Uint8Array(1), 1, 1, THREE.RedFormat), { needsUpdate: true });
}

/* ----- Mặt đất. gan: vùng có lưới 5 cm thì hướng mặt lấy ngay từ lưới, ngoài đó lấy từ ảnh. Đá dăm trải ba cỡ, càng xa dùng cỡ càng to ----- */
function beMat(THREE, c, airU, tex, d, gan) {
  const m = new THREE.MeshLambertMaterial(), C = x => ({ value: new THREE.Color(x) }); if (gan) m.defines = { ...m.defines, GAN: 1 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, airU, { tN: { value: d.near }, tF: { value: d.far }, dT: { value: d.dam }, rT: { value: d.da }, gx: { value: tex.grit }, Ca: C(c.g[0]), Cb: C(c.g[1]) });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ng;attribute float ao;varying vec3 wp,vN;varying float zk,rk,vO;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(ng.xyz);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;vN=objectNormal;rk=ng.w;vO=ao;zk=1.73/projectionMatrix[1][1];');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp,vN;varying float zk,rk,vO;uniform sampler2D tN,tF,dT,rT,gx;uniform vec3 pc,sl,Ca,Cb;vec3 gG=vec3(0.);float gA=0.;\n' + BEP + `
const mat2 rr=mat2(.8,-.6,.6,.8);
void gri(vec3 p,vec3 N,float s,float k){vec3 w=N*N;w*=w;w/=max(w.x+w.y+w.z,1e-6);p/=s;vec4 z=vec4(.50196,.50196,0.,.5),a=texture2D(gx,rr*p.zy)-z,b=texture2D(gx,rr*p.xz+.31)-z,c=texture2D(gx,rr*p.xy+.67)-z;a.rg=a.rg*rr;b.rg=b.rg*rr;c.rg=c.rg*rr;
gG+=k*(w.x*vec3(0.,a.g,a.r)+w.y*vec3(b.r,0.,b.g)+w.z*vec3(c.r,c.g,0.));gA+=k*(w.x*a.a+w.y*b.a+w.z*c.a);}
float al=1.;void tang(vec3 p,vec3 N,float s,float k){vec3 w=N*N;w*=w;w/=max(w.x+w.y+w.z,1e-6);p/=s;const vec3 z=vec3(.5,.5,0.);vec3 a=texture2D(rT,p.zy+.13).rgb-z,b=texture2D(rT,p.xz+.37).rgb-z,c=texture2D(rT,p.xy+.71).rgb-z;
gG+=4.25*k*(w.x*vec3(0.,a.g,a.r)+w.y*vec3(b.r,0.,b.g)+w.z*vec3(c.r,c.g,0.));al*=mix(1.,2.*(w.x*a.b+w.y*b.b+w.z*c.b),min(1.,k*1.3));}      // mặt tảng đá, chiếu theo ba hướng
void dam(vec2 u,mat2 R,float k,float m){vec3 t=texture2D(dT,R*u).rgb;vec2 g=(t.rg-.5)*4.25*R;gG+=k*vec3(g.x,0.,g.y);al*=mix(1.,t.b*2.,min(m,k*2.));}
`).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 Ng=normalize(vN);float dd=length(wp-pc)*zk,up=smoothstep(.28,.55,Ng.y),ro=clamp(rk,0.,1.);vec2 uN=wp.xz/102.4+.5,uF=wp.xz/409.6+.5,eN=abs(uN-.5);
      vec3 im=mix(texture2D(tF,uF).rgb,texture2D(tN,uN).rgb,1.-smoothstep(.465,.497,max(eN.x,eN.y)));al=mix(1.05,im.b*2.55,up);
      #ifdef GAN
      vec3 Nw=Ng;
      #else
      vec2 h=im.rg*2.-1.;vec3 Nw=normalize(mix(Ng,vec3(h.x,sqrt(max(1.-dot(h,h),.03)),h.y),up));
      #endif
      float so=(1.-ro)*smoothstep(.4,.68,Ng.y),k1=so*(1.-smoothstep(8.,20.,dd)),k2=(.2+.8*so)*up*smoothstep(3.,11.,dd)*(1.-smoothstep(60.,150.,dd)),k3=(.3+.7*so)*up*smoothstep(35.,110.,dd);
      if(k1>.01)dam(wp.xz/1.5,mat2(1.,0.,0.,1.),.52*k1,.95);if(k2>.01)dam(wp.xz/5.3+.37,rr,.4*k2,.85);if(k3>.01)dam(wp.xz/19.+.71,mat2(.28,.96,-.96,.28),.34*k3,.7);
      if(ro>.01){tang(wp,Ng,9.1,.62*ro);if(dd<70.)tang(wp+vec3(3.1,.7,1.9),Ng,2.4,.95*ro*(1.-smoothstep(25.,70.,dd)));if(dd<14.)gri(wp,Ng,.62,.6*ro*(1.-smoothstep(5.,14.,dd)));}
      float big=texture2D(gx,wp.xz/37.+wp.y*vec2(.013,.021)).a;diffuseColor.rgb=mix(Ca,Cb,clamp(.5+1.6*(big-.5)+.6*gA,0.,1.))*al*(1.+.7*gA)*mix(.42,1.,smoothstep(.1,.85,vO));
      Nw=normalize(Nw-(gG-Nw*dot(gG,Nw)));`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(Nw,0.)).xyz);').replace('#include <normal_fragment_maps>', '')
      .replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '')
      .replace('#include <lights_fragment_begin>', `{vec3 v=normalize(vViewPosition),l=directionalLights[0].direction;float m0=dot(normal,l),m1=max(dot(normal,v),.2),k0;m0=.5*(m0+sqrt(m0*m0+.012))-.02;k0=.64*max(m0,0.)/(m0+m1)*(.32+1.24*exp(-1.15*acos(clamp(dot(l,v),-1.,1.))));
      if(k0>.001){k0*=beS(wp,Ng);
      #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
      if(k0>.001){DirectionalLightShadow q=directionalLightShadows[0];k0*=getShadow(directionalShadowMap[0],q.shadowMapSize,q.shadowIntensity,q.shadowBias,q.shadowRadius,vDirectionalShadowCoord[0]);}
      #endif
      }
      vec3 E=directionalLights[0].color*(k0+${HAT('Nw')});
      #if NUM_HEMI_LIGHTS>0
      E+=getHemisphereLightIrradiance(hemisphereLights[0],normal);
      #endif
      reflectedLight.directDiffuse=E*RECIPROCAL_PI*diffuseColor.rgb;}`);
  }; m.customProgramCacheKey = () => 'bennu'; return m;
}

/* ----- Dựng cả vùng quanh chỗ đứng ----- */
export function makeBennu(THREE, gl, d, H, c, airU, tex, lite) {
  const g = new THREE.Group(), mat = [1, 0].map(k => beMat(THREE, c, airU, tex, d, k)), box = new THREE.Box3(), geos = [];
  const RES = lite ? 1024 : 2048, sc = new THREE.OrthographicCamera(), scene = new THREE.Scene(), flat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }); scene.matrixWorldAutoUpdate = false;
  [d.gan, d.ngoai].forEach(({ Q, l }, t) => { for (const { P, G, I } of l) {
    const e = new THREE.BufferGeometry(), ib = new THREE.InterleavedBuffer(P, 4); e.setAttribute('position', new THREE.InterleavedBufferAttribute(ib, 3, 0)); e.setAttribute('ao', new THREE.InterleavedBufferAttribute(ib, 1, 3, true)); e.setAttribute('ng', new THREE.BufferAttribute(G, 4, true)); e.setIndex(new THREE.BufferAttribute(I, 1)); e.computeBoundingBox(); e.computeBoundingSphere(); geos.push(e);
    const o = new THREE.Mesh(e, mat[t]), q = new THREE.Mesh(e, flat); o.receiveShadow = true; o.renderOrder = -2; g.add(o); scene.add(q); for (const m of [o, q]) m.scale.setScalar(Q); q.updateMatrixWorld(true); box.union(e.boundingBox.clone().applyMatrix4(q.matrixWorld));
  } });
  const goc = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)), M = new THREE.Matrix4(), R = new THREE.Vector3(), Y = new THREE.Vector3(), S = new THREE.Vector3(), P = new THREE.Vector3(), U = ['beA', 'beB', 'beC'];
  const casc = BAN.map((_, i) => { const t = new THREE.WebGLRenderTarget(RES, RES, { format: THREE.RedFormat, generateMipmaps: false }), z = t.depthTexture = new THREE.DepthTexture(RES, RES, THREE.UnsignedIntType); z.compareFunction = THREE.LessEqualCompare; z.minFilter = z.magFilter = THREE.LinearFilter; CG[U[i]].value = z; return { t, m: new THREE.Matrix4(), u: new THREE.Vector3(9, 9, 9), x: NaN, z: NaN }; }); CG.beM.value = casc.map(q => q.m);
  let px = 0, pz = 0, first = true;
  function shoot(q, i) {
    if (Math.abs(S.y) > .9995) Y.set(0, 0, -1); else Y.set(0, 1, 0); Y.addScaledVector(S, -Y.dot(S)).normalize(); R.crossVectors(Y, S); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const e of goc) [R, Y, S].forEach((a, k) => { const t = a.dot(e); lo[k] = Math.min(lo[k], t); hi[k] = Math.max(hi[k], t); });
    if (BAN[i]) { i ? P.set(0, 0, 0) : P.set(px, H(px, pz) + .6, pz); [R, Y].forEach((a, k) => { const t = a.dot(P); lo[k] = t - BAN[i]; hi[k] = t + BAN[i]; }); }
    const w = hi[0] - lo[0], h = hi[1] - lo[1], x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2, top = hi[2] + 5, Z = top - lo[2] + 5; Object.assign(sc, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2, near: 0, far: Z }); sc.updateProjectionMatrix();
    sc.position.set(0, 0, 0).addScaledVector(R, x).addScaledVector(Y, y).addScaledVector(S, top); sc.quaternion.setFromRotationMatrix(M.makeBasis(R, Y, S)); sc.updateMatrixWorld(); const old = gl.getRenderTarget(); gl.setRenderTarget(q.t); gl.clear(); gl.render(scene, sc); gl.setRenderTarget(old);
    q.m.set(R.x / w, R.y / w, R.z / w, .5 - x / w, Y.x / h, Y.y / h, Y.z / h, .5 - y / h, -S.x / Z, -S.y / Z, -S.z / Z, top / Z - [.008, .025, .25][i] / Z, 0, 0, 0, 1);
  }
  return {
    g, top: H,
    sun(u, main = true) {
      if (!main) return; S.set(...u);
      for (let i = 0; i < 3; i++) { const q = casc[i]; if (!first && q.u.distanceTo(S) < TURN[i] && (i || Math.hypot(px - q.x, pz - q.z) < 1.8)) continue; q.u.copy(S); q.x = px; q.z = pz; shoot(q, i); if (!first) break; } first = false;      // mỗi khung hình vẽ nhiều nhất một ảnh, trừ lúc vừa đáp
    },
    follow(x, z) { px = x; pz = z; },
    dispose() { for (const e of [...geos, ...mat, flat]) e.dispose(); for (const q of casc) { q.t.depthTexture.dispose(); q.t.dispose(); } for (const k of U) CG[k].value = null; }
  };
}
