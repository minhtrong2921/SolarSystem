// Hố Jezero trên Sao Hỏa: lưng chừng vách châu thổ sông cổ, cạnh chỗ xe Perseverance đậu tháng 8/2022 và chỗ trực thăng Ingenuity đậu tháng 1/2023.
// Cách làm như Phobos (phobos.js) nhưng có không khí, có thêm một ảnh hướng mặt đất ở tầm giữa, và đá chia hai họ: đá phân lớp màu vàng nâu, đá xám bị gió mài.
// textures/jezero.bin: năm lớp độ cao, ảnh màu 128x128, danh sách tảng đá dò từ bóng nắng trong ảnh, gờ đá ở mép vách [x·10, z·10, hướng·5000, tỉ lệ·10000], phiến đá [x·100, z·100, bề ngang·1000, hướng·5000, mẫu số]
// -near (ô 25 cm), -mid (1,6 m), -far (20 m): R, G là hướng mặt đất về đông, về nam, B là độ sáng riêng của đất x 100. -dat: ô đất lẫn sỏi 2,4 m, -da: ô nền đá nứt 5 m, hai ô này lặp lại và là mô phỏng; R, G là độ dốc, B là đậm nhạt
import { stoneMat, scatter, topMap, rnd } from './bang.js';
import { loadPho, makeBlocks, HZP, HZR } from './phobos.js';
import { loadModel } from './models.js';
import { HAZE } from './air.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// Đường xe chạy ngày sol 535 (22/8/2022), từ tây sang rồi dừng, tọa độ của NASA đổi ra mét
const DUONG = [[-68.3, -1.8], [-60.9, 3], [-53.4, 7.7], [-49.2, 10.2], [-45.4, 10.3], [-39.9, 11.7], [-36.9, 11.7], [-34, 11.4], [-29, 10.9], [-24.1, 10.4], [-18.3, 10], [-13.4, 9.5], [-8.5, 9.1], [-6.5, 9.1], [-4.6, 9.4], [-1.6, 9.7], [1.4, 10.2], [4.4, 10.7]], VR = 64, VX = -25.5, VZ = 6;

/* ----- Tải dữ liệu ----- */
export async function loadJez(THREE, k, d, b, ani) {
  const T = new THREE.TextureLoader(), P = Promise.all(['mid', 'dat', 'da'].map(f => T.loadAsync(`textures/${k}-${f}.jpg`))); P.catch(() => {}); await loadPho(THREE, k, d, b, ani); const t = await P;
  for (const x of t) Object.assign(x, { flipY: false, anisotropy: Math.min(x === t[0] ? 8 : 4, ani), needsUpdate: true }); [d.mid, d.dat, d.nen] = t; for (const x of [d.dat, d.nen]) x.wrapS = x.wrapT = THREE.RepeatWrapping;
  const a = new Int16Array(b, d.lv.reduce((s, [n]) => s + n * n * 2, 49152)); let o = 1 + a[0] * 4; const doc = (n, f) => { const m = a[o++], l = Array.from({ length: m }, (_, i) => f(a.subarray(o + i * n, o + i * n + n))); o += m * n; return l; };
  d.go = doc(4, v => [v[0] / 10, v[1] / 10, v[2] / 5000, v[3] / 10000]); d.phien = doc(5, v => [v[0] / 100, v[1] / 100, v[2] / 1000, v[3] / 5000, v[4]]); d.vet = vetBanh(THREE);
  d.tranh = (x, z) => Math.abs(z - 8) < 9 && x < 6 && DUONG.some((p, i) => i && gan(x, z, DUONG[i - 1], p)[0] < 1.5);      // trên vệt bánh xe thì không có đá
}
const gan = (x, z, [ax, az], [bx, bz]) => { const u = bx - ax, w = bz - az, l = Math.hypot(u, w), t = clamp(((x - ax) * u + (z - az) * w) / l / l, 0, 1); return [Math.hypot(x - ax - u * t, z - az - w * t), t * l, u / l, w / l, ((x - ax) * w - (z - az) * u) / l]; };
// Vệt bánh xe: mỗi điểm mang [cách giữa đường bao nhiêu mét, đã chạy bao nhiêu mét, hướng chạy; nằm bên trái đường thì hướng đổi dấu]. Bốn số này đổi đều nên ảnh 12 cm mỗi điểm vẫn cho mép vệt thật sắc
function vetBanh(THREE) {
  const n = 512, a = new Uint16Array(n * n * 4), f = THREE.DataUtils.toHalfFloat; let L = 0; const S = DUONG.slice(1).map((p, i) => { const q = DUONG[i], s = L; L += Math.hypot(p[0] - q[0], p[1] - q[1]); return [q, p, s]; });
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = VX + ((i + .5) / n - .5) * VR, z = VZ + ((j + .5) / n - .5) * VR, k = (j * n + i) * 4; let m = 9, b = null, s0 = 0; if (Math.abs(z - 6) < 11) for (const [q, p, s] of S) { const e = gan(x, z, q, p); if (e[0] < m) { m = e[0]; b = e; s0 = s; } } const e = b && b[4] < 0 ? -1 : 1; a[k] = f(m); a[k + 1] = f(b ? s0 + b[1] : 0); a[k + 2] = f(b ? b[2] * e : 1); a[k + 3] = f(b ? b[3] * e : 0); }
  return Object.assign(new THREE.DataTexture(a, n, n, THREE.RGBAFormat, THREE.HalfFloatType), { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, needsUpdate: true });
}

/* ----- Mặt đất -----
   Gần chân: hướng mặt lấy từ lưới (ô 35 cm), từ 10–45 m trở ra lấy từ ảnh. Chỗ sáng trong ảnh là nền đá lộ ra, chỗ sẫm là cát; vân nhỏ trải ba cỡ, càng xa dùng cỡ càng to */
export function jezMat(THREE, c, d, airU, low, tex) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }), C = x => ({ value: new THREE.Color(x) }), W = ([n, w, x, z]) => ({ value: new THREE.Vector3(1 / (n * w), .5 - x / (n * w), .5 - z / (n * w)) });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, airU, { low: { value: low }, tN: { value: d.near }, tM: { value: d.mid }, tF: { value: d.far }, wN: W(d.nearW), wM: W(d.midW), wF: W(d.farW), gx: { value: tex.grit }, dT: { value: d.dat }, pT: { value: d.nen }, vb: { value: d.vet }, Cr: C(c.lo), Cd: C(c.toi), Cv: C(c.vach) });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp,wn;varying float hv;uniform vec3 pc;uniform vec2 hq;uniform float low,sv;\n' + HZP)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;wn=normal;if(low>0.){vec2 w=abs(wp.xz-hq);float dy=3.*(1.-smoothstep(190.,204.,max(w.x,w.y)));transformed.y-=dy;wp.y-=dy;}hv=hzS(wp.xz,pc.xz,sv);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 wp,wn;varying float hv;uniform sampler2D tN,tM,tF,gx,dT,pT,vb;uniform vec3 wN,wM,wF,pc,fc,Cr,Cd,Cv;uniform float fk;${HAZE}
const mat2 r1=mat2(.8,-.6,.6,.8),r2=mat2(.28,.96,-.96,.28);const vec3 G0=vec3(.5,.5,0.);
vec2 gX,gY;vec3 o1(sampler2D t,vec2 u,float s,mat2 R){vec3 a=texture2DGradEXT(t,R*u,R*gX/s,R*gY/s).rgb-G0;return vec3((a.rg*R)*4.25,a.b*2.);}      // [độ dốc theo x, z; đậm nhạt]. Tự đưa độ co giãn (gX, gY) vào thì card đồ họa mới bỏ qua được các lớp vân không dùng tới; để máy tự tính thì lớp nào cũng phải đọc
`).replace('#include <color_fragment>', `#include <color_fragment>
      vec2 p=wp.xz,uN=p*wN.x+wN.yz,uM=p*wM.x+wM.yz,uF=p*wF.x+wF.yz,eN=abs(uN-.5),eM=abs(uM-.5),eF=abs(uF-.5);float dd=length(wp-pc),kN=1.-smoothstep(.45,.495,max(eN.x,eN.y)),kM=1.-smoothstep(.45,.495,max(eM.x,eM.y)),kF=1.-smoothstep(.45,.495,max(eF.x,eF.y));
      gX=dFdx(p);gY=dFdy(p);float hx=dFdx(wp.y),hy=dFdy(wp.y);vec3 im;if(kN>.999)im=texture2DGradEXT(tN,uN,gX*wN.x,gY*wN.x).rgb;else{im=mix(texture2DGradEXT(tF,uF,gX*wF.x,gY*wF.x).rgb,texture2DGradEXT(tM,uM,gX*wM.x,gY*wM.x).rgb,kM);if(kN>0.)im=mix(im,texture2DGradEXT(tN,uN,gX*wN.x,gY*wN.x).rgb,kN);}vec2 g=im.rg*2.-1.;g=-g/sqrt(max(1.-dot(g,g),.04));
      vec2 sg=mix(-wn.xz/max(wn.y,.1),g,kF*smoothstep(10.,45.,dd));float al=mix(1.,im.b*2.55,kF),st=length(sg),n1=texture2D(gx,p.yx/71.+.37).a-.5,n2=texture2D(gx,r1*p/9.).a-.5;
      float mt=smoothstep(.40,.80,st),ro=smoothstep(1.24,1.60,al+.55*n1+.3*n2),kt=1.;
      if(mt>.01){float a=texture2DGradEXT(gx,vec2((p.x+p.y)/310.,wp.y/9.),vec2((gX.x+gX.y)/310.,hx/9.),vec2((gY.x+gY.y)/310.,hy/9.)).a-.5,b=texture2DGradEXT(gx,vec2((p.x-p.y)/110.+.3,wp.y/2.7),vec2((gX.x-gX.y)/110.,hx/2.7),vec2((gY.x-gY.y)/110.,hy/2.7)).a-.5,q=(a+.8*b)*smoothstep(8.,60.,dd);sg*=1.+1.5*mt*q;al*=1.+.75*mt*q;}      // vách: lớp cứng dốc hơn, lớp mềm thoải hơn
      vec3 dt=vec3(0.,0.,1.),da=vec3(0.,0.,1.);vec2 sd=vec2(0.),sr=vec2(0.);float bd=1.,br=1.;
      if(ro<.99){float a=1.-smoothstep(16.,46.,dd),b=smoothstep(4.,16.,dd)*(1.-smoothstep(70.,190.,dd)),e=smoothstep(45.,150.,dd)*(1.-smoothstep(500.,1500.,dd));
      if(a>0.){dt=o1(dT,p/2.4,2.4,mat2(1.));sd+=a*1.2*dt.xy;bd*=mix(1.,dt.z,a);float h=1.-smoothstep(4.,11.,dd);if(h>0.){vec3 q=o1(dT,p/.83+.2,.83,r2);sd+=h*.7*q.xy;bd*=mix(1.,q.z,.6*h);}}if(b>0.){vec3 q=o1(dT,p/8.3+.3,8.3,r1);sd+=b*.75*q.xy;bd*=mix(1.,q.z,.75*b);}if(e>0.){vec3 q=o1(dT,p/31.+.6,31.,r2);sd+=e*.6*q.xy;bd*=mix(1.,q.z,.6*e);}}
      if(ro+mt>.01){float a=1.-smoothstep(24.,80.,dd),b=smoothstep(8.,40.,dd)*(1.-smoothstep(150.,420.,dd)),e=smoothstep(110.,400.,dd)*(1.-smoothstep(1500.,4500.,dd));
      if(a>0.){da=o1(pT,p/5.,5.,mat2(1.));sr+=a*.95*da.xy;br*=mix(1.,da.z,a);}if(b>0.){vec3 q=o1(pT,p/17.+.4,17.,r1);sr+=b*.8*q.xy;br*=mix(1.,q.z,.85*b);}if(e>0.){vec3 q=o1(pT,p/64.+.1,64.,r2);sr+=e*.65*q.xy;br*=mix(1.,q.z,.7*e);}}
      ro*=1.-.55*smoothstep(.02,.22,n1-.4*n2)*(1.-smoothstep(60.,200.,dd));float rk=max(ro,.55*mt);sg+=mix(sd*(1.-.5*mt),sr,rk);
      if(dd>120.){vec4 e=texture2DGradEXT(gx,p.yx/563.+.61,gX.yx/563.,gY.yx/563.),f=texture2DGradEXT(gx,r1*p/197.+.27,r1*gX/197.,r1*gY/197.);float w=smoothstep(500.,2500.,dd)*(1.-smoothstep(12000.,30000.,dd)),v=smoothstep(120.,500.,dd)*(1.-smoothstep(3000.,8000.,dd));sg+=.5*w*(e.gr-.50196)+.45*v*((f.rg-.50196)*r1);al*=1.+.35*w*(e.a-.5)+.3*v*(f.a-.5);}
      vec3 dc=mix(diffuseColor.rgb,Cd,.8*smoothstep(1.02,.62,al+.5*n1));dc=mix(dc,Cv,.7*mt*(1.-ro));if(dd<60.)dc=mix(dc,vec3(.95,1.02,1.1)*dot(dc,vec3(.34)),(1.-smoothstep(20.,60.,dd))*.7*smoothstep(.86,.62,dt.z));      // sỏi sẫm thì ngả xám
      dc=mix(dc*clamp(al,.45,1.75)*bd,Cr*clamp(al/1.5,.55,1.35)*(1.+.3*n1),ro*.92);dc*=mix(1.,br,rk);
      {vec2 u=(p-vec2(${VX.toFixed(1)},${VZ.toFixed(1)}))/${VR.toFixed(1)}+.5,e=abs(u-.5);if(dd<140.&&max(e.x,e.y)<.495){vec4 q=texture2DGradEXT(vb,u,gX/${VR.toFixed(1)},gY/${VR.toFixed(1)});float o=sign(q.b),t=q.r-1.13,h=abs(t)-.17,w=min(abs(dot(gY,vec2(-q.a,q.b)))+abs(dot(gX,vec2(-q.a,q.b))),.3),f=(1.-smoothstep(-.6*w,.035+.6*w,h))*smoothstep(2.1,2.7,length(p-vec2(4.4,10.7)))*(1.-smoothstep(90.,140.,dd));
      if(f>.003||h<.12){float z=(q.g+.9*t*t)/.0688,y=1.-smoothstep(.18,.5,(abs(dot(gX,q.ba))+abs(dot(gY,q.ba)))/.0688),v=smoothstep(.10,.0,abs(h-.015))*(1.-smoothstep(12.,40.,dd))*smoothstep(2.1,2.7,length(p-vec2(4.4,10.7)));sg=mix(sg,-wn.xz/max(wn.y,.1),.8*f*(1.-smoothstep(10.,40.,dd)));sg+=normalize(q.ba+1e-5)*(o*.62*f*y*sin(6.2832*z))+vec2(-q.a,q.b)*sign(t)*.34*v;dc=mix(dc,diffuseColor.rgb*.80*(1.-.16*y*cos(6.2832*z)),.85*f);}}}      // vệt bánh xe: đất nén phẳng, sẫm hơn, có gờ ngang của vấu bánh, hai mép hơi đùn lên
      diffuseColor.rgb=dc;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(-sg.x,1.,-sg.y,0.)).xyz);').replace('#include <normal_fragment_maps>', '')
      .replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '')
      .replace('#include <lights_fragment_begin>', `{vec3 v=normalize(vViewPosition),l=directionalLights[0].direction;float m0=dot(normal,l),k;m0=.5*(m0+sqrt(m0*m0+.006))-.012;k=max(m0,0.)*(.80+.45*exp(-1.5*acos(clamp(dot(l,v),-1.,1.))))*hv;      // đất bụi hắt sáng ngược về phía nắng
      #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
      if(k>.001){DirectionalLightShadow q=directionalLightShadows[0];k*=getShadow(directionalShadowMap[0],q.shadowMapSize,q.shadowIntensity,q.shadowBias,q.shadowRadius,vDirectionalShadowCoord[0]);}
      #endif
      vec3 E=directionalLights[0].color*k;
      #if NUM_DIR_LIGHTS>1
      E+=directionalLights[1].color*max(dot(normal,directionalLights[1].direction),0.);
      #endif
      #if NUM_HEMI_LIGHTS>0
      E+=getHemisphereLightIrradiance(hemisphereLights[0],normal);
      #endif
      reflectedLight.directDiffuse=E*RECIPROCAL_PI*diffuseColor.rgb;}`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb=hazy(gl_FragColor.rgb,wp-pc,fc,fk);');
  }; m.customProgramCacheKey = () => 'jezero'; return m;
}

/* ----- Đá: tảng rơi (chỗ nằm và cỡ theo ảnh), gờ đá phân lớp dọc mép vách (vị trí theo bản đồ độ cao), phiến đá ở vệt đá sáng ----- */
export function makeJez(THREE, kit, H, d, c, airU, NOISE, sunD, gt, cv) {
  const g = new THREE.Group(), r = rnd(31), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), Qy = new THREE.Quaternion(), M = new THREE.Matrix4(), bl = [[], []];
  const mat = () => stoneMat(THREE, kit, airU, NOISE, { ...c.dv, hz: HZR, gt, lo: 1 }, cv, c.op || 0), go = [], ph = [];
  const X = new THREE.Vector3(), Z = new THREE.Vector3(), U = new THREE.Vector3(), roi = [];
  for (const [x, z, a0, k] of d.go) {      // trục x của mẫu nằm dọc mép vách và ngả theo đất ở hai đầu; chỗ nào chân gờ hở thì hạ xuống
    const a = a0 + (r() - .5) * .2, ux = Math.sin(a), uz = Math.cos(a), px = x - ux * 2.4 * k, pz = z - uz * 2.4 * k, at = (s, o) => H(px + uz * s * k + ux * o * k, pz - ux * s * k + uz * o * k), g = clamp((at(12, -1) - at(-12, -1)) / (24 * k), -.32, .32), sy = .9 + .25 * r(), sx = .94 + .2 * r(); let y = at(0, -.6) + (-.62 + .3 * r()) * k, ho = 0;
    for (const s of [-15, -11, -6, 0, 6, 11, 15]) ho = Math.max(ho, y + g * s * k - 5.9 * k * sy - at(s * sx, s * s > 200 ? 2 : 5.6)); if (ho > 2.4 * k) continue; y -= ho;
    X.set(uz, g, -ux).normalize(); Z.set(ux, 0, uz); U.crossVectors(Z, X); M.makeBasis(X, U, Z).scale(S.set(k * sx, k * sy, k)).setPosition(px, y, pz); go.push({ k: 0, x: px, z: pz, y, a: 17 * k, q: 1, d: [ux, uz], k0: k, m: M.toArray() });
    for (let n = 3 + Math.floor(r() * 4); n--;) { const w = clamp(k * .75 * r() ** -.55, .3, 2.1), s = (r() * 2 - 1) * 15 * k, o = (6.2 + 13 * r() ** 1.6) * k + w * .55; roi.push([px + uz * s + ux * o, pz - ux * s + uz * o, w, r() * 6.28, r() < .3 ? 4 + Math.floor(r() * 3) : 1 + Math.floor(r() * 3)]); }
  }
  const trong = (x, z, w) => go.some(o => { const u = x - o.x, v = z - o.z; if (u * u + v * v > 400) return false; const s = u * o.d[1] - v * o.d[0], t = u * o.d[0] + v * o.d[1]; return Math.abs(s) < 15.5 * o.k0 + w * .3 && t > -8 * o.k0 && t < 6 * o.k0 + w * .5; });      // nằm trong thân gờ đá
  for (const [x, z, w, h] of d.boul) { const u = r(), v = r(), lop = u < .46; if (d.tranh(x, z) || trong(x, z, w) || Math.hypot(x - 4.4, z - 10.7) < 3 + w || Math.hypot(x + 6.6, z + 10.8) < 2 + w) continue; bl[+!lop].push([x, z, w, Math.min(h, (lop ? .72 : .95) * w), 0, 0, lop || v < .3 ? 1 + Math.floor(r() * 3) : 7 + Math.floor(r() * 2)]); }
  const B = [c.dv, c.da].map((da, i) => makeBlocks(THREE, kit, Object.assign((x, z) => H(x, z), { blk: bl[i] }), { ...c, da }, airU, NOISE, sunD, gt, cv)); for (const b of B) g.add(b.g);
  for (const [x, z, w, a, k] of [...d.phien, ...roi]) {      // áp theo mặt đất, chìm một phần
    if (trong(x, z, w)) continue;
    const e = Math.max(.5, w * .4), nx = (H(x - e, z) - H(x + e, z)) / (2 * e), nz = (H(x, z - e) - H(x, z + e)) / (2 * e), s = w / 2 / .93, dep = k > 3, v = s * (dep ? 1 + .7 * r() : .75 + .3 * r()), y = H(x, z) + v * (dep ? .02 : .12);
    Q.setFromUnitVectors(UP, P.set(nx + (r() - .5) * (dep ? .12 : .3), 1, nz + (r() - .5) * (dep ? .12 : .3)).normalize()).multiply(Qy.setFromAxisAngle(UP, a)); ph.push({ k, x, z, y, a: w * .55, q: Math.max(1, w), xa: w * 250, m: M.compose(P.set(x, y, z), Q, S.set(s * (.92 + .16 * r()), v, s * (.8 + .24 * r()))).toArray() });
  }
  const A = scatter(THREE, kit, mat(), go, [58, 210, 1500], 1), F = scatter(THREE, kit, mat(), ph, [13, 42, 420], 1); for (const o of [A, F]) { g.add(o.g); for (const m of o.g.children) m.renderOrder = 1; }
  // Mặt đứng được của gờ đá, phiến đá: đưa điểm về hệ của mẫu rồi tra độ cao mặt trên
  const inv = new THREE.Matrix4(), mt = [], gn = []; let lx = NaN, lz = NaN;
  const tren = (o, x, z) => { const n = o.k ? 64 : 128, q = mt[o.k] ||= topMap(kit.geos[o.k][0], n), v = o.v ||= inv.fromArray(o.m).invert().toArray(), f = i => v[i] * x + v[i + 4] * y + v[i + 8] * z + v[i + 12]; let y = o.y; for (let e = 0; e < 3; e++) { const i = Math.round((f(0) - q.a.x) * q.sx), j = Math.round((f(2) - q.a.z) * q.sz), h = i < 0 || j < 0 || i >= n || j >= n ? -1e9 : q.h[j * n + i]; if (h < -1e8) return -1e9; y += (h - f(1)) / v[5]; } return y; };
  return {
    g, list: B.flatMap(b => b.list), top(x, z) { let y = Math.max(B[0].top(x, z), B[1].top(x, z)); for (const o of gn) if (Math.hypot(x - o.x, z - o.z) < o.a) y = Math.max(y, tren(o, x, z)); return y; },
    follow(x, z) { for (const b of B) b.follow(x, z); if (Math.hypot(x - lx, z - lz) < 3) return; lx = x; lz = z; A.move(x, z); F.move(x, z); gn.length = 0; for (const o of [...go, ...ph]) if (Math.hypot(o.x - x, o.z - z) < o.a + 14) gn.push(o); },
    dispose() { for (const b of B) b.dispose(); A.dispose(); F.dispose(); }
  };
}

/* ----- Xe Perseverance và trực thăng Ingenuity: mẫu của NASA, đúng cỡ thật, đầu xe quay về +z. Bụi mỏng phủ mặt ngửa là thêm vào. Không tải được thì trả về false ----- */
export async function dressPers(THREE, xe, bay) {
  const src = await loadModel('perseverance'), a = src?.getObjectByName('xe'), b = src?.getObjectByName('bay'); if (!a || !b) return false; const seen = new Set();
  for (const [g, o, bui] of [[xe, a, .5], [bay, b, .34]]) { g.add(o); o.traverse(q => { if (!q.isMesh) return; q.castShadow = q.receiveShadow = true; const m = q.material; if (seen.has(m)) return; seen.add(m); m.metalness = Math.min(m.metalness, .3); m.roughness = Math.max(m.roughness, .6); if (m.map) m.map.anisotropy = 8;
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb*=.86;{float u=inverseTransformDirection(normalize(vNormal),viewMatrix).y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.19,.105),${bui.toFixed(2)}*smoothstep(.15,.95,u)+.10);}`); }; m.customProgramCacheKey = () => 'xejz' + bui; }); }
  return true;
}
