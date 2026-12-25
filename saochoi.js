// Sao chổi 67P: đứng ở bãi bụi Hapi, chỗ thắt giữa hai khối của sao chổi, trước vách Hathor cao 900 m. Mặt bãi là lưới độ cao như mọi nơi khác (phobos.js), còn vách là lưới riêng vì có chỗ dựng đứng và nhô ra ngoài.
// textures/hathor.bin: lưới vách, mở đầu là JSON { Q: mét mỗi đơn vị, n, m, cam: trục ngang và trục dọc của từng tấm ảnh }, rồi vị trí, hướng mặt + số ảnh, tọa độ ảnh, chỉ số
// textures/hathor-nor.jpg: R và G là độ dốc nhỏ theo trục ngang, trục dọc của tấm ảnh Rosetta phủ lên chỗ đó, B là đậm nhạt. -2k: bản nhỏ cho điện thoại
// textures/hapi.bin: hai lớp độ cao, khoảng cách tới chân vách (m), góc vách che theo 32 hướng, danh sách tảng đá
import { rnd } from './bang.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ----- Bóng nắng: hai ảnh độ sâu nhìn từ phía Mặt Trời, một ảnh nét quanh người (340 m), một ảnh phủ cả thung lũng. Chỉ vẽ lại khi nắng đổi hướng hoặc đã đi xa ----- */
const NEAR = 340, TURN = [.0009, .0022];
export const CG = { cgA: { value: null }, cgB: { value: null }, cgM: { value: new Float32Array(32) } };
export const CGP = `uniform highp sampler2DShadow cgA,cgB;uniform mat4 cgM[2];
float cgS(vec3 w,vec3 n){float s=1.;vec3 a=(cgM[0]*vec4(w+n*.8,1.)).xyz;vec2 e=abs(a.xy-.5);
if(max(e.x,e.y)<.49){const float t=.0004;s=.25*(textureLod(cgA,a+vec3(t,.4*t,0.),0.)+textureLod(cgA,a+vec3(-.4*t,t,0.),0.)+textureLod(cgA,a+vec3(-t,-.4*t,0.),0.)+textureLod(cgA,a+vec3(.4*t,-t,0.),0.));}
else{a=(cgM[1]*vec4(w+n*3.,1.)).xyz;e=abs(a.xy-.5);if(max(e.x,e.y)<.499){const float r=.00034;s=.25*(textureLod(cgB,a+vec3(r,.4*r,0.),0.)+textureLod(cgB,a+vec3(-.4*r,r,0.),0.)+textureLod(cgB,a+vec3(-r,-.4*r,0.),0.)+textureLod(cgB,a+vec3(.4*r,-r,0.),0.));}}
return s;}
`;
export const HAT = N => `(.006+.016*max(0.,dot(${N},normalize(vec3(-sl.x,.3,-sl.z)))))`;      // ánh sáng từ vách đang có nắng hắt sang chỗ khuất. Đất sao chổi đen như than nên chỉ có rất ít
export const HZG = 'uniform vec3 sl;' + CGP + '#define hzS(a,b,n) cgS(wp,vec3(0.,1.,0.))\n#define HBN ' + HAT('inverseTransformDirection(normal,viewMatrix)') + '\n';      // bản cho đá

/* ----- Tải dữ liệu ----- */
export async function loadCg(THREE, k, d, b, ani, lite) {
  let o = 0; d.g = d.lv.map(([n]) => { const a = new Int16Array(b, o, n * n); o += n * n * 2; return a; });
  const kb = new Uint8Array(b, o, 65536), hz = new Uint8Array(b, o + 65536, 131072), a = new Int16Array(b, o + 196608);
  d.boul = Array.from({ length: a[0] }, (_, i) => { const v = a.subarray(1 + i * 6, 7 + i * 6); return [v[0] / 10, v[1] / 10, v[2] / 100, v[4] / 100, v[3] / 100, v[5] / 1000]; });      // [x, z, rộng, cao, dài (m), góc xoay]
  const mep = (x, z) => { x = clamp(x / 4 + 128, 0, 254.99); z = clamp(z / 4 + 128, 0, 254.99); const i = x | 0, j = z | 0, p = x - i, q = z - j, c = j * 256 + i; return (kb[c] * (1 - p) + kb[c + 1] * p) * (1 - q) + (kb[c + 256] * (1 - p) + kb[c + 257] * p) * q; };
  d.wet = (x, z) => mep(x, z) < 11;      // sát chân vách thì dừng, máy quay ở sau lưng khỏi chui vào đá
  d.che = (dx, dz, x, z) => {      // góc vách che (tang) theo hướng [dx, dz]
    x = clamp(x / 14 + 31.5, 0, 62.99); z = clamp(z / 14 + 31.5, 0, 62.99); const i = x | 0, j = z | 0, p = x - i, q = z - j, u = (Math.atan2(dx, -dz) / Math.PI * 16 + 32) % 32, e = Math.floor(u), f = u - e, at = (i, j) => { const c = (j * 64 + i) * 32; return hz[c + e] * (1 - f) + hz[c + (e + 1) % 32] * f; };
    return Math.tan((((at(i, j) * (1 - p) + at(i + 1, j) * p) * (1 - q) + (at(i, j + 1) * (1 - p) + at(i + 1, j + 1) * p) * q) / 255 * 105 - 35) * Math.PI / 180);
  };
  const T = new THREE.TextureLoader(), [near, far, nor, q] = await Promise.all([T.loadAsync(`textures/${k}-near.jpg`), T.loadAsync(`textures/${k}-far.jpg`), T.loadAsync(`textures/hathor-nor${lite ? '-2k' : ''}.jpg`), fetch('textures/hathor.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })]);
  for (const t of [near, far, nor]) Object.assign(t, { flipY: false, anisotropy: Math.min(8, ani), needsUpdate: true });
  const L = new DataView(q).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(q, 4, L))); let p = 4 + L; const P = new Int16Array(q, p, J.n * 3); p += J.n * 6; p += (4 - J.n * 6 % 4) % 4;
  d.vach = { P: Float32Array.from(P, x => x * J.Q), N: new Int8Array(q, p, J.n * 4), U: new Uint16Array(q, p + J.n * 4, J.n * 2), I: new Uint32Array(q, p + J.n * 8, J.m), cam: J.cam };
  d.near = near; d.far = far; d.nor = nor; d.lum = () => 1; d.mau = (x, z, C) => C;
  d.hz = Object.assign(new THREE.DataTexture(new Uint8Array(1), 1, 1, THREE.RedFormat), { needsUpdate: true });
}

/* ----- Mặt vách: hướng mặt = lưới + độ dốc nhỏ trong ảnh Rosetta (cỡ vài mét trở lên), lại gần thì thêm vân đá mô phỏng ----- */
function wallMat(THREE, c, airU, tex, d) {
  const m = new THREE.MeshLambertMaterial(), C = x => ({ value: new THREE.Color(x) }), v3 = i => ({ value: d.vach.cam.map(a => new THREE.Vector3(a[i], a[i + 1], a[i + 2])) }), n = d.vach.cam.length;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, airU, { hT: { value: d.nor }, gx: { value: tex.grit }, vt: { value: tex.scar }, cX: v3(0), cY: v3(3), Ca: C(c.vd[0]), Cb: C(c.vd[1]), Cd: C(c.g[1]) });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 ng;attribute vec2 tv;uniform vec3 cX[${n}],cY[${n}];varying vec3 wp,vA,vX,vY,vN;varying vec2 vU;varying float im,zk;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(ng.xyz);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position;vN=objectNormal;vU=tv;zk=1.73/projectionMatrix[1][1];if(ng.w<-.5){vA=vN;vX=vY=vec3(0.);im=0.;}else{int i=int(ng.w+.5);vX=cX[i];vY=cY[i];vA=vN/max(dot(vN,cross(vX,vY)),.25);im=1.;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp,vA,vX,vY,vN;varying vec2 vU;varying float im,zk;uniform sampler2D hT,gx,vt;uniform vec3 pc,sl,Ca,Cb,Cd;vec3 gG=vec3(0.);float gA=0.;\n' + CGP + `
const mat2 rr=mat2(.8,-.6,.6,.8);
void gri(vec3 p,vec3 N,float s,float k){vec3 w=N*N;w*=w;w/=max(w.x+w.y+w.z,1e-6);p/=s;vec4 z=vec4(.50196,.50196,0.,.5),a=texture2D(gx,rr*p.zy)-z,b=texture2D(gx,rr*p.xz+.31)-z,c=texture2D(gx,rr*p.xy+.67)-z;a.rg=a.rg*rr;b.rg=b.rg*rr;c.rg=c.rg*rr;
gG+=k*(w.x*vec3(0.,a.g,a.r)+w.y*vec3(b.r,0.,b.g)+w.z*vec3(c.r,c.g,0.));gA+=k*(w.x*a.a+w.y*b.a+w.z*c.a);}
void nut(vec3 p,vec3 N,float s,float k){vec3 w=N*N;w*=w;w/=max(w.x+w.y+w.z,1e-6);p/=s;vec3 z=vec3(.42667,.42667,.47),a=texture2D(vt,p.zy+.13).rgb-z,b=texture2D(vt,p.xz+.37).rgb-z,c=texture2D(vt,p.xy+.71).rgb-z;
gG+=k*(w.x*vec3(0.,a.g,a.r)+w.y*vec3(b.r,0.,b.g)+w.z*vec3(c.r,c.g,0.));gA+=.45*k*(w.x*a.b+w.y*b.b+w.z*c.b);}      // đá nứt thành khối
`).replace('#include <color_fragment>', `#include <color_fragment>
      float dd=length(wp-pc)*zk;vec3 Ng=normalize(vN),t=texture2D(hT,vU).rgb;vec2 h=(t.rg*255.-128.)/68.;      // dd: đang zoom thì vân gần hiện ra từ xa hơn
      vec3 Nw=normalize(vA-(h.x*vX+h.y*vY));float al=mix(1.,t.b*1.9922,im),st=1.-smoothstep(.45,.8,Ng.y);
      if(im<.99){float k=1.-im,q=.35+.65*st;nut(wp,Ng,211.,1.9*k*q);nut(wp,Ng,67.,1.5*k*q);gri(wp,Ng,53.,1.1*k);}else if(dd<900.)nut(wp,Ng,173.,.4*st*(1.-smoothstep(500.,900.,dd)));
      if(dd<520.)nut(wp,Ng,41.,1.1*st*(1.-smoothstep(220.,520.,dd)));if(dd<1100.)gri(wp,Ng,29.,.55*(1.-smoothstep(500.,1100.,dd)));if(dd<360.)gri(wp,Ng,8.3,.8*(1.-smoothstep(130.,360.,dd)));if(dd<110.)gri(wp,Ng,2.3,.8*(1.-smoothstep(40.,110.,dd)));if(dd<22.)gri(wp,Ng,.62,.7*(1.-smoothstep(8.,22.,dd)));
      float big=texture2D(gx,wp.xz/421.+wp.y*vec2(.0013,.0021)).a;diffuseColor.rgb=mix(mix(Ca,Cb,clamp(.5+1.6*(big-.5)+.7*gA,0.,1.)),Cd,.75*smoothstep(.55,.9,Nw.y))*al*(1.+.75*gA);
      Nw=normalize(Nw-1.05*(gG-Nw*dot(gG,Nw)));`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(Nw,0.)).xyz);').replace('#include <normal_fragment_maps>', '')
      .replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '')
      .replace('#include <lights_fragment_begin>', `{vec3 v=normalize(vViewPosition),l=directionalLights[0].direction;float m0=dot(normal,l),m1=max(dot(normal,v),.2),k0;m0=.5*(m0+sqrt(m0*m0+.012))-.02;k0=.64*max(m0,0.)/(m0+m1)*(.32+1.24*exp(-1.15*acos(clamp(dot(l,v),-1.,1.))));if(k0>.001)k0*=cgS(wp,Ng);
      vec3 E=directionalLights[0].color*(k0+${HAT('Nw')});
      #if NUM_HEMI_LIGHTS>0
      E+=getHemisphereLightIrradiance(hemisphereLights[0],normal);
      #endif
      reflectedLight.directDiffuse=E*RECIPROCAL_PI*diffuseColor.rgb;}`);
  }; m.customProgramCacheKey = () => 'hathor'; return m;
}

/* ----- Tia bụi khí phun lên từ bãi Hapi và bụi trôi quanh người. Có thật (Rosetta chụp được từ tháng 8/2014), còn vị trí từng tia, hình dạng, chuyển động là mô phỏng ----- */
// [x, z, cao (m), bề rộng ở gốc, ở ngọn, nghiêng về đông, về nam, đậm]: ba chùm rộng rất mờ và mười tia mảnh
const JET = [[330, -60, 1600, 25, 420, .12, -.06, .34], [-330, -20, 1500, 25, 380, -.14, -.02, .32], [120, 190, 1000, 15, 220, .02, -.12, .2], [318, -95, 1700, 3, 46, .05, -.10, .8], [340, -40, 1500, 4, 60, .13, -.03, .6], [372, 8, 1400, 3, 42, .20, .03, .7], [300, -10, 1200, 3, 36, .02, .05, .5], [440, -30, 1800, 5, 80, .28, -.05, .55], [-290, -45, 1500, 4, 62, -.08, -.05, .42], [-330, 15, 1400, 5, 74, -.18, .03, .38], [-390, 30, 1700, 6, 90, -.28, .06, .4], [110, 205, 900, 3, 40, .02, -.12, .35], [-60, 170, 800, 3, 36, -.05, -.10, .3]];
function makeJets(THREE, H, airU, tex, U) {
  const g = new THREE.InstancedBufferGeometry(), p = [], ix = [], n = 24; for (let j = 0; j <= n; j++) for (const x of [-1, 0, 1]) p.push(x, j / n, 0); for (let j = 0; j < n; j++) for (let i = 0; i < 2; i++) { const a = j * 3 + i; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); g.instanceCount = JET.length;
  g.setAttribute('o', new THREE.InstancedBufferAttribute(new Float32Array(JET.flatMap(([x, z, h]) => [x, H(x, z) - 1, z, h])), 4)); g.setAttribute('q', new THREE.InstancedBufferAttribute(new Float32Array(JET.flatMap(j => [j[3], j[4], j[5], j[6]])), 4)); g.setAttribute('k', new THREE.InstancedBufferAttribute(new Float32Array(JET.map(j => j[7])), 1));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { ...U, sl: airU.sl, tm: airU.tm, gx: { value: tex.grit }, ...CG },
    vertexShader: `attribute vec4 o,q;attribute float k;varying vec2 u;varying vec3 wp;varying vec4 z;void main(){u=position.xy;float v=u.y*u.y*.5+u.y*.5;vec3 d=normalize(vec3(q.z,1.,q.w)),b=o.xyz+d*v*o.w,s=normalize(cross(d,cameraPosition-b));float w=mix(q.x,q.y,pow(v,.85));wp=b+s*u.x*w;u.y=v;z=vec4(k*smoothstep(25.,120.,length(cameraPosition-b)),o.w,w,fract(o.x*.137+o.z*.071));gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader: CGP + `uniform vec3 sl;uniform float tm,act;uniform sampler2D gx;varying vec2 u;varying vec3 wp;varying vec4 z;
void main(){float h=u.y*z.y,x=u.x*z.z,a=texture2D(gx,vec2(x/90.+z.w,h/900.-tm*.006)).a,b=texture2D(gx,vec2(x/34.+z.w*3.,h/420.-tm*.013)).a,f=u.x+.3*(a-.5);
float e=exp(-f*f*5.)*smoothstep(1.,.6,abs(u.x)),s=.55+.9*smoothstep(.3,.7,.5*a+.5*b),q=smoothstep(0.,.012,u.y)*pow(1.-u.y,1.2)*pow(min(1.,12./z.z),.7);      // càng lên cao tia càng loãng
vec3 v=normalize(wp-cameraPosition);float g=max(dot(v,sl),0.);gl_FragColor=vec4(vec3(1.,.96,.9)*(act*z.x*e*s*q*(.8+.9*g*g*g)*cgS(wp,vec3(0.))),1.);}` })); m.frustumCulled = false; m.renderOrder = 6; return m;
}
function makeDust(THREE, airU, U, lite) {
  const N = lite ? 500 : 1100, r = rnd(21), a = new Float32Array(N * 3), q = new Float32Array(N * 4); for (let i = 0; i < N; i++) { for (let e = 0; e < 3; e++) a[i * 3 + e] = r(); q.set([r() * 2 - 1, r(), r() * 2 - 1, r()], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('q', new THREE.BufferAttribute(q, 4)); const px = { value: 1 };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, tm: airU.tm, sv: airU.sv, sl: airU.sl, px },
    vertexShader: `attribute vec4 q;uniform float tm,px,act;uniform vec3 sl;varying float a;void main(){const vec3 B=vec3(150.,90.,150.);vec3 c=cameraPosition,p=fract(position+vec3(q.x*.35,.25+.8*q.y,q.z*.35)*tm/B-c/B+.5)*B-B*.5;float d=length(p);vec4 e=viewMatrix*vec4(p+c,1.);gl_Position=projectionMatrix*e;
float r=px*(.010+.045*q.w*q.w*q.w)/max(-e.z,.5);gl_PointSize=clamp(r,1.2,7.);float f=max(dot(p/max(d,.1),sl),0.);a=min(1.,r/1.2)*smoothstep(1.5,5.,d)*(1.-smoothstep(45.,72.,d))*(.55+.45*sin(tm*(.6+2.*q.y)+q.w*40.))*(.7+1.6*f*f)*min(1.,.45+.5*act);}`,
    fragmentShader: 'uniform float sv;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.96,.9)*a*sv*(1.-smoothstep(.25,1.,d)),1.);}' })); m.frustumCulled = false; m.renderOrder = 7; m.px = px; return m;
}

/* ----- Dựng cả thung lũng. B: đá tảng (makeBlocks) ----- */
export function makeHapi(THREE, gl, B, kit, d, H, c, airU, tex, lite) {
  B ||= { g: new THREE.Group(), list: [], top: () => -1e9, follow() {}, dispose() {} };
  const g = new THREE.Group(), v = d.vach, geo = new THREE.BufferGeometry(); g.add(B.g);
  geo.setAttribute('position', new THREE.BufferAttribute(v.P, 3)); geo.setAttribute('ng', new THREE.BufferAttribute(v.N, 4)); geo.setAttribute('tv', new THREE.BufferAttribute(v.U, 2, true)); geo.setIndex(new THREE.BufferAttribute(v.I, 1));
  const wall = new THREE.Mesh(geo, wallMat(THREE, c, airU, tex, d)); wall.frustumCulled = false; wall.renderOrder = -2; g.add(wall);
  const act = { act: { value: .5 } }, jets = makeJets(THREE, H, airU, tex, act), dust = makeDust(THREE, airU, act, lite); g.add(jets, dust);
  /* ----- ảnh bóng: vách, sàn (hạ thấp 2,5 m để không tự che), đá tảng ----- */
  const RES = lite ? 1024 : 2048, sc = new THREE.OrthographicCamera(), scene = new THREE.Scene(), flat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 }), back = new THREE.MeshBasicMaterial({ side: THREE.BackSide, colorWrite: false }); scene.matrixWorldAutoUpdate = false;
  const add = m => { m.frustumCulled = false; scene.add(m); return m; }; add(new THREE.Mesh(geo, flat));
  const fl = new THREE.BufferGeometry(); { const n = 120, w = 16, p = new Float32Array((n + 1) ** 2 * 3), ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i - n / 2) * w, z = (j - n / 2) * w, o = (j * (n + 1) + i) * 3; p[o] = x; p[o + 1] = H.dem(x, z) - 2.5; p[o + 2] = z; if (i < n && j < n) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } } fl.setAttribute('position', new THREE.BufferAttribute(p, 3)); fl.setIndex(ix); } add(new THREE.Mesh(fl, flat));
  const by = new Map(); for (const o of B.list) (by.get(o.k) || by.set(o.k, []).get(o.k)).push(o); const inst = [...by].map(([k, l]) => { const m = add(new THREE.InstancedMesh(kit.geos[k][k ? 2 : 1], back, 0)); m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(l.flatMap(o => o.m)), 16); m.count = l.length; return m; });
  geo.computeBoundingBox(); const bb = geo.boundingBox, goc = Array.from({ length: 8 }, (_, i) => new THREE.Vector3(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)), M = new THREE.Matrix4(), R = new THREE.Vector3(), Y = new THREE.Vector3(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const casc = [0, 1].map(i => { const t = new THREE.WebGLRenderTarget(RES, RES, { format: THREE.RedFormat, generateMipmaps: false }), z = t.depthTexture = new THREE.DepthTexture(RES, RES, THREE.UnsignedIntType); z.compareFunction = THREE.LessEqualCompare; z.minFilter = z.magFilter = THREE.LinearFilter; CG[i ? 'cgB' : 'cgA'].value = z; return { t, m: new THREE.Matrix4(), u: new THREE.Vector3(9, 9, 9), x: NaN, z: NaN }; }); CG.cgM.value = casc.map(q => q.m);
  let px = 0, pz = 0, first = true;
  function shoot(q, i) {
    if (Math.abs(S.y) > .9995) Y.set(0, 0, -1); else Y.set(0, 1, 0); Y.addScaledVector(S, -Y.dot(S)).normalize(); R.crossVectors(Y, S); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const e of goc) [R, Y, S].forEach((a, k) => { const t = a.dot(e); lo[k] = Math.min(lo[k], t); hi[k] = Math.max(hi[k], t); });
    if (!i) { P.set(px, H(px, pz) + 40, pz); [R, Y].forEach((a, k) => { const t = a.dot(P); lo[k] = t - NEAR; hi[k] = t + NEAR; }); }
    const w = hi[0] - lo[0] + 20, h = hi[1] - lo[1] + 20, x = (lo[0] + hi[0]) / 2, y = (lo[1] + hi[1]) / 2, top = hi[2] + 60, Z = top - lo[2] + 60; Object.assign(sc, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2, near: 0, far: Z }); sc.updateProjectionMatrix();
    sc.position.set(0, 0, 0).addScaledVector(R, x).addScaledVector(Y, y).addScaledVector(S, top); sc.quaternion.setFromRotationMatrix(M.makeBasis(R, Y, S)); sc.updateMatrixWorld(); const old = gl.getRenderTarget(); gl.setRenderTarget(q.t); gl.clear(); gl.render(scene, sc); gl.setRenderTarget(old);
    q.m.set(R.x / w, R.y / w, R.z / w, .5 - x / w, Y.x / h, Y.y / h, Y.z / h, .5 - y / h, -S.x / Z, -S.y / Z, -S.z / Z, top / Z - (i ? 1.6 : .3) / Z, 0, 0, 0, 1);
  }
  return {
    g, top: B.top, wall, jets, dust,
    sun(u, main = true, au = 3.5) {
      if (!main) return; act.act.value = .34 * clamp((4.14 / au) ** 1.5, .35, 3); dust.px.value = innerHeight * Math.min(devicePixelRatio, 2) * .9; S.set(...u);
      for (let i = 0; i < 2; i++) { const q = casc[i]; if (!first && q.u.distanceTo(S) < TURN[i] && (i || Math.hypot(px - q.x, pz - q.z) < NEAR * .16)) continue; q.u.copy(S); q.x = px; q.z = pz; shoot(q, i); if (!first) break; } first = false;      // mỗi khung hình vẽ nhiều nhất một ảnh, trừ lúc vừa đáp
    },
    sky: (dx, dz, x, y, z) => d.che(dx, dz, x, z),
    follow(x, z) { px = x; pz = z; B.follow(x, z); },
    dispose() { B.dispose(); geo.dispose(); wall.material.dispose(); jets.geometry.dispose(); jets.material.dispose(); dust.geometry.dispose(); dust.material.dispose(); fl.dispose(); flat.dispose(); back.dispose(); for (const m of inst) m.dispose(); for (const q of casc) { q.t.depthTexture.dispose(); q.t.dispose(); } CG.cgA.value = CG.cgB.value = null; }
  };
}
