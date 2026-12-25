// Callisto có hai chỗ đáp dùng chung file này. Rừng tháp băng ở phía nam bồn Asgard, chỗ tàu Galileo bay sát ngày 25/5/2001. Vị trí, chiều cao, bề rộng bắc–nam của tháp trong khung ảnh đo từ bóng nắng; ngoài khung ảnh thì rải ngẫu nhiên cùng cỡ.
// Vách Valhalla (val): gò băng trên mép vách dùng chung mẫu tháp, đặt ở những điểm sáng nhô cao trong ảnh Galileo ngày 4/11/1996; vách cao hàng trăm mét nên cả mặt đất cũng phải đổ bóng.
// models/thap.*: 9 mẫu tháp dựng bằng Blender, 5 mức chi tiết. -map: R bóng khe, B độ phủ băng. -nor: hướng mặt theo trục của mẫu (đông, bắc, trên), ảnh trải thẳng từ trên xuống nên mức chi tiết nào cũng dùng chung
import { topMap, scatter, stoneMat, rnd } from './bang.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

/* ----- Bóng của tháp dài hàng trăm mét, ngoài tầm bản đồ bóng thường (70 m). Ba ảnh độ sâu nhìn từ phía Mặt Trời, phủ 900 m, 4,2 km và 15 km quanh người; chỉ vẽ lại khi nắng đổi hướng hoặc đã đi xa -----
   csM: đổi tọa độ thật ra [ngang, dọc, độ sâu] của từng ảnh, csH: 0 khi Mặt Trời dưới chân trời, csV: 1 khi đã có ảnh */
const SPAN = [900, 4200, 15000], SPANV = [1000, 7000, 40000], TURN = [.0009, .002, .004], OFF = [1.4, 5, 15];
export const CU = { cs0: { value: null }, cs1: { value: null }, cs2: { value: null }, csM: { value: new Float32Array(48) }, csV: { value: 0 }, csH: { value: 1 } };
// Chưa có tháp thì ba ảnh bóng là một ảnh rỗng đúng kiểu (card đồ họa không nhận ảnh trống), và mọi chỗ coi như không bị che
let nul = null;
export function noTower(THREE) { if (!nul) { nul = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType); nul.compareFunction = THREE.LessEqualCompare; nul.needsUpdate = true; } for (const k of ['cs0', 'cs1', 'cs2']) CU[k].value = nul; CU.csV.value = 0; CU.csH.value = 1; }
export const CALP = `uniform highp sampler2DShadow cs0,cs1,cs2;uniform mat4 csM[3];uniform float csV,csH;
float calS(vec3 w,vec3 n,float d){if(csH<=0.)return 0.;if(csV<.5)return csH;vec3 a=(csM[0]*vec4(w+n*${OFF[0].toFixed(1)},1.)).xyz;vec2 e=abs(a.xy-.5);
if(max(e.x,e.y)<.49){if(d>320.)return csH*texture(cs0,a);const float t=.00034;return csH*.25*(texture(cs0,a+vec3(t,.4*t,0.))+texture(cs0,a+vec3(-.4*t,t,0.))+texture(cs0,a+vec3(-t,-.4*t,0.))+texture(cs0,a+vec3(.4*t,-t,0.)));}
a=(csM[1]*vec4(w+n*${OFF[1].toFixed(1)},1.)).xyz;e=abs(a.xy-.5);if(max(e.x,e.y)<.49)return csH*texture(cs1,a);
a=(csM[2]*vec4(w+n*${OFF[2].toFixed(1)},1.)).xyz;e=abs(a.xy-.5);return max(e.x,e.y)<.49?csH*texture(cs2,a):csH;}
`;
export const HAT = N => `(csH*(.012*(1.35-.6*${N}.y)+.030*max(0.,dot(${N},normalize(vec3(-sl.x,.22,-sl.z))))))`;      // ánh sáng hắt vào mặt khuất: từ đất quanh đó, và từ các tháp đang phơi nắng ở phía đối diện Mặt Trời
// Bản cho đá: hzS thay hàm góc núi che của phobos.js, HBN cho đá nhận cùng ánh sáng hắt
export const CALR = 'uniform vec3 sl;' + CALP + '#define hzS(a,b,n) calS(wp,vec3(0.,1.,0.),length(wp-pc))\n#define HBN ' + HAT('inverseTransformDirection(normal,viewMatrix)') + '\n';

/* ----- Mặt tháp: băng sáng ở vách và gờ, bụi sẫm trượt xuống đọng ở mặt thoải và rãnh ----- */
function towerMat(THREE, kit, c, airU, tex, d) {
  const m = new THREE.MeshLambertMaterial(), C = x => ({ value: new THREE.Color(x) }), du = new THREE.Color(c.g[0]).lerp(new THREE.Color(c.g[1]), .5), W = ([n, w, x, z]) => ({ value: new THREE.Vector4(1 / (n * w), .5 - x / (n * w), .5 - z / (n * w), n) });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, airU, { tM: { value: kit.map }, tR: { value: kit.nor }, gx: { value: tex.grit }, ct: { value: tex.pit }, Ca: C(c.bang2[0]), Cb: C(c.bang2[1]), Cd: { value: du }, tN: { value: d.near }, tF: { value: d.far }, wN: W(d.nearW), wF: W(d.farW) });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp,wn;varying vec2 uvt;varying vec4 r0;varying float r1;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;uvt=uv;r0=vec4(instanceMatrix[0].xz/dot(instanceMatrix[0].xz,instanceMatrix[0].xz),instanceMatrix[2].xz/dot(instanceMatrix[2].xz,instanceMatrix[2].xz));r1=1./instanceMatrix[1].y;wn=vec3(r0.x*normal.x+r0.z*normal.z,r1*normal.y,r0.y*normal.x+r0.w*normal.z);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp,wn;varying vec2 uvt;varying vec4 r0;varying float r1;uniform sampler2D tM,tR,gx,ct,tN,tF;uniform vec4 wN,wF;uniform vec3 pc,sl,Ca,Cb,Cd;float ao=1.,icE=0.;vec3 gG=vec3(0.);float gA=0.;\n' + CALP + `
const mat2 rr=mat2(.8,-.6,.6,.8);
float dat(vec2 p){vec2 u=p*wN.x+wN.yz,v=p*wF.x+wF.yz,a=abs(u-.5),b=abs(v-.5);return mix(1.,mix(texture2D(tF,v).b,texture2D(tN,u).b,1.-smoothstep(.45,.495,max(a.x,a.y)))*2.55,1.-smoothstep(.45,.495,max(b.x,b.y)));}      // độ sáng của đất ở chỗ đó, để bụi chân tháp liền màu với đất
void gri(vec3 p,vec3 N,float s,float k){vec3 w=N*N;w*=w;w/=max(w.x+w.y+w.z,1e-6);p/=s;vec4 z=vec4(.50196,.50196,0.,.5),a=texture2D(gx,rr*p.zy)-z,b=texture2D(gx,rr*p.xz+.31)-z,c=texture2D(gx,rr*p.xy+.67)-z;a.rg=a.rg*rr;b.rg=b.rg*rr;c.rg=c.rg*rr;      // xoay vân đi 37 độ, không thì thấy ô lưới thẳng hàng với vách
gG+=k*(w.x*vec3(0.,a.g,a.r)+w.y*vec3(b.r,0.,b.g)+w.z*vec3(c.r,c.g,0.));gA+=k*(w.x*a.a+w.y*b.a+w.z*c.a);}
`).replace('#include <color_fragment>', `#include <color_fragment>
      float dd=length(wp-pc);vec3 Ng=normalize(wn);float bs=min(3.,-1.1*log2(max(Ng.y,.1)));vec4 q=texture2D(tM,uvt,bs);vec3 nt=texture2D(tR,uvt,bs).xyz*2.-1.03;vec3 Nw=normalize(vec3(r0.x*nt.x-r0.z*nt.y,r1*nt.z,r0.y*nt.x-r0.w*nt.y));ao=q.r;      // vách càng đứng thì ảnh càng bị kéo dài, nên lấy bản mờ hơn (bs) cho khỏi thành sọc; mép nhô đè lên nhau thì tin hướng của lưới
      Nw=normalize(mix(Nw,Ng,max(smoothstep(.45,.0,dot(Nw,Ng)),.55*smoothstep(.42,.12,Ng.y)*step(dd,3200.))));
      if(dd<1500.)gri(wp,Nw,31.,.8*(1.-smoothstep(500.,1500.,dd)));if(dd<420.)gri(wp,Nw,8.3,1.-smoothstep(150.,420.,dd));if(dd<120.)gri(wp,Nw,2.3,.8*(1.-smoothstep(40.,120.,dd)));if(dd<22.)gri(wp,Nw,.62,.7*(1.-smoothstep(8.,22.,dd)));
      float big=texture2D(gx,wp.xz/163.+wp.y*vec2(.0031,.0043)).a,k=q.b+.42*gA+.16*(big-.5),ic;if(dd<4000.){float u=abs(Nw.x)/(abs(Nw.x)+abs(Nw.z)+1e-4),s=mix(texture2D(gx,vec2(wp.x/29.,wp.y/170.)).a,texture2D(gx,vec2(wp.z/29.,wp.y/170.+.4)).a,smoothstep(.3,.7,u));k-=.85*smoothstep(.53,.72,s)*(1.-smoothstep(1500.,4000.,dd))*smoothstep(1.02,.55,q.b);}      // vệt bụi trượt dọc vách
      ic=icE=smoothstep(.26,.60,k)*smoothstep(-.02,.10,q.b);
      vec3 b=mix(Cb,Ca,clamp(.30+.75*q.b+.9*gA+.5*(big-.5)+1.2*(q.g-.5),0.,1.));float ch=smoothstep(-.02,.3,q.b);diffuseColor.rgb=mix(Cd*${c.val ? 'min(dat(wp.xz),1.15)' : 'dat(wp.xz)'}*(1.+.9*gA+.35*(big-.5)),b*(1.+.7*gA),ic)*mix(1.,mix(.62,1.,ao),smoothstep(0.,.12,q.b));ao=mix(ao*ao,.35+.65*ao,ic);icE=max(ic,ch);      // băng trắng dội sáng qua lại nên kẽ băng không tối hẳn

      Nw=normalize(Nw-mix(1.1,.95,ic)*(gG-Nw*dot(gG,Nw)));`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal=normalize((viewMatrix*vec4(Nw,0.)).xyz);').replace('#include <normal_fragment_maps>', '')
      .replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_maps>', '').replace('#include <lights_fragment_end>', '')
      .replace('#include <lights_fragment_begin>', `{vec3 v=normalize(vViewPosition),l=directionalLights[0].direction;float m0=dot(normal,l),m1=max(dot(normal,v),.2),k0;m0=.5*(m0+sqrt(m0*m0+.012))-.02;k0=.64*max(m0,0.)/(m0+m1)*(.32+1.24*exp(-1.15*acos(clamp(dot(l,v),-1.,1.))));if(k0>.001)k0*=calS(wp,Nw,dd);
      #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
      if(k0>.001&&dd<120.){DirectionalLightShadow z=directionalLightShadows[0];k0*=getShadow(directionalShadowMap[0],z.shadowMapSize,z.shadowIntensity,z.shadowBias,z.shadowRadius,vDirectionalShadowCoord[0]);}
      #endif
      vec3 E=directionalLights[0].color*(k0+${HAT('Nw')}*(1.+.9*icE)*ao*(.5+q.g));
      #if NUM_HEMI_LIGHTS>0
      E+=getHemisphereLightIrradiance(hemisphereLights[0],normal)*ao;
      #endif
      reflectedLight.directDiffuse=E*RECIPROCAL_PI*diffuseColor.rgb;}`);
  }; m.customProgramCacheKey = () => 'thap' + (c.val ? 'v' : ''); return m;
}

/* ----- Dựng cả rừng tháp. d: dữ liệu địa hình (d.tower), rock: bộ tảng băng rời ----- */
const LOD = [420, 1300, 3200, 7000, 1e9];
// land: lưới mặt đất ở xa, chỉ cần ở Valhalla để vách đổ bóng xuống đồng bằng
export function makeTowers(THREE, gl, cam, kit, rock, d, H, c, airU, NOISE, tex, lite, land) {
  const g = new THREE.Group(), L = [], grid = new Map(), cell = 200, hm = [], map = k => hm[k] ||= topMap(kit.geos[k][0], 256);
  for (const [x, z, sy, sx, sz, k, yaw] of d.tower) {
    const co = Math.cos(yaw), si = Math.sin(yaw), r = 95 * Math.max(sx, sz); let y = 0, gx = 0, gz = 0; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, u = Math.cos(a), w = Math.sin(a), h = H(x + u * r, z + w * r); y += h / 8; gx += h * u / 4 / r; gz += h * w / 4 / r; }
    if (c.val) { const s = Math.hypot(gx, gz); y -= Math.max(0, s - .4) * r * .8; gx = clamp(gx, -.4, .4); gz = clamp(gz, -.4, .4); } else { gx = clamp(gx, -.2, .2); gz = clamp(gz, -.2, .2); } const o = { x, z, y, sx, sy, sz, co, si, gx, gz, k, r, h: 97 * sy, m: [sx * co, sx * (gx * co - gz * si), -sx * si, 0, 0, sy, 0, 0, sz * si, sz * (gx * si + gz * co), sz * co, 0, x, y, z, 1] }; L.push(o);      // nghiêng theo mặt đất ở chân tháp
    for (let i = Math.floor((x - r * 1.4) / cell); i <= (x + r * 1.4) / cell; i++) for (let j = Math.floor((z - r * 1.4) / cell); j <= (z + r * 1.4) / cell; j++) { const q = i * 65536 + j; (grid.get(q) || grid.set(q, []).get(q)).push(o); }
  }
  // Độ cao mặt tháp ở một điểm, -1e9 là ngoài tháp
  const hAt = (o, X, Z) => {
    const u = X - o.x, w = Z - o.z, { a, sx, sz, h } = map(o.k), i = ((u * o.co - w * o.si) / o.sx - a.x) * sx, j = ((u * o.si + w * o.co) / o.sz - a.z) * sz, p = Math.floor(i), q = Math.floor(j); if (p < 0 || q < 0 || p > 254 || q > 254) return -1e9;
    const e = i - p, f = j - q, n = q * 256 + p, v = (h[n] * (1 - e) + h[n + 1] * e) * (1 - f) + (h[n + 256] * (1 - e) + h[n + 257] * e) * f; return v < -1e3 ? -1e9 : o.y + o.sy * v + o.gx * u + o.gz * w;
  };
  const at = (x, z) => grid.get(Math.floor(x / cell) * 65536 + Math.floor(z / cell)) || [], top = (x, z) => { let y = -1e9; for (const o of at(x, z)) y = Math.max(y, hAt(o, x, z)); return y; };
  /* ----- băng vỡ rơi quanh chân tháp ----- */
  const list = [], r = rnd(57), UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), Qy = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), M = new THREE.Matrix4();
  if (rock) for (const o of L) {
    if (Math.hypot(o.x, o.z) > 5600) continue; const a0 = r() * 6.283, n = Math.round((5 + 9 * r()) * Math.min(1.3, o.sy + .3));      // dồn về vài phía, như vừa lở xuống
    for (let i = 0; i < n; i++) { const a = a0 + (i % 3) * 2.1 + (r() + r() - 1) * .8, q = o.r * (.62 + .75 * r() ** 1.4), x = o.x + Math.cos(a) * q, z = o.z + Math.sin(a) * q, w = Math.min(10, 1.7 * r() ** -.62) * (.6 + .4 * o.sy), h = w * (.5 + .3 * r()); if (Math.hypot(x, z) < w * 1.6 + 9) continue; const y = Math.max(H(x, z), top(x, z)) + h * .12;
      Q.setFromUnitVectors(UP, P.set((r() - .5) * .7, 1, (r() - .5) * .7).normalize()).multiply(Qy.setFromAxisAngle(UP, r() * 6.283)); const e = w / 1.86, f = h / 1.3; list.push({ k: 1 + Math.floor(r() * 8), x, z, y, a: e * .92, b: f, m: M.compose(P.set(x, y, z), Q, S.set(e, f, e * (.8 + .25 * r()))).toArray() }); }
  }
  const B = list.length ? scatter(THREE, rock, stoneMat(THREE, rock, airU, NOISE, { ...c.da, hz: CALR, gt: tex.grit, lo: 1 }, 1e-12, 1), list, [45, 170, 1300], 1) : null; if (B) { g.add(B.g); for (const m of B.g.children) m.renderOrder = 1; }
  /* ----- các lô tháp: mỗi mẫu, mỗi mức chi tiết một lô ----- */
  const cnt = kit.geos.map((_, k) => L.reduce((s, o) => s + (o.k === k), 0));
  const batch = (mat, lv) => { const G = new THREE.Group(), I = kit.geos.map((v, k) => v.map((q, l) => { if (!lv.includes(l) || !cnt[k]) return null; const m = new THREE.InstancedMesh(q, mat, Math.min(cnt[k], [40, 180, 600, 1e9, 1e9][l])); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.renderOrder = 1; G.add(m); return m; }));
    return { G, clear() { for (const v of I) for (const m of v) if (m) m.count = 0; }, put(o, l) { while (l < 4 && I[o.k][l].count >= I[o.k][l].instanceMatrix.count) l++; const m = I[o.k][l]; m.instanceMatrix.array.set(o.m, m.count++ * 16); }, done() { for (const v of I) for (const m of v) if (m) { m.visible = m.count > 0; if (m.visible) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, m.count * 16); m.instanceMatrix.needsUpdate = true; } } }, dispose() { for (const m of G.children) m.dispose(); mat.dispose(); } }; };
  const A = batch(towerMat(THREE, kit, c, airU, tex, d), [0, 1, 2, 3, 4]); g.add(A.G); let px = 0, pz = 0;
  // Chỉ giữ tháp nằm trong khung hình. Quay quá 5 độ hoặc đi quá 12 m mới lọc lại
  const f0 = new THREE.Vector3(9, 9, 9), f1 = new THREE.Vector3(); let vx = NaN, vz = NaN, vf = 0, warm = 2;
  const view = () => {
    const e = cam.matrixWorld.elements; f1.set(-e[8], -e[9], -e[10]); if (f1.dot(f0) > .9962 && Math.hypot(px - vx, pz - vz) < 12 && Math.abs(cam.fov / vf - 1) < .04 && warm < 0) return; f0.copy(f1); vx = px; vz = pz; vf = cam.fov;
    const lim = Math.cos(Math.min(3, Math.atan(Math.tan(cam.fov * Math.PI / 360) * Math.hypot(1, cam.aspect)) + .16)), zo = Math.max(1, 60 / cam.fov); A.clear();      // zo: đang zoom thì tháp xa cũng cần nhiều chi tiết hơn
    for (const o of L) { const x = o.x - px, z = o.z - pz, q = Math.hypot(x, z); if (warm < 1 && q > 420 && (x * f1.x + z * f1.z) / q < lim - o.r / q) continue; const t = q / zo / (c.val ? clamp(o.sy ** .8, .35, 2) : 1); let l = 0; while (t > LOD[l]) l++; A.put(o, l); } A.done(); if (warm >= 0) warm--;      // hai khung đầu vẽ hết để nạp sẵn vào card, lúc quay khỏi khựng; khung thứ ba mới lọc
  };
  /* ----- vẽ ảnh bóng ----- */
  const RES = lite ? 1024 : 2048, sc = new THREE.OrthographicCamera(), dm = () => new THREE.MeshBasicMaterial({ side: THREE.BackSide, colorWrite: false }), Rv = new THREE.Vector3(), Uv = new THREE.Vector3(), Sv = new THREE.Vector3(), Ce = new THREE.Vector3(), cc = new THREE.Color();
  const casc = (c.val ? SPANV : SPAN).map((X, i) => {
    const t = new THREE.WebGLRenderTarget(RES, RES, { format: THREE.RedFormat, generateMipmaps: false }), z = t.depthTexture = new THREE.DepthTexture(RES, RES, THREE.UnsignedIntType); z.compareFunction = THREE.LessEqualCompare; z.minFilter = z.magFilter = THREE.LinearFilter; CU['cs' + i].value = z;
    const s = new THREE.Scene(), b = batch(dm(), [[1, 2], [2, 3], [3, 4]][i]); s.add(b.G); s.matrixWorldAutoUpdate = false; return { X, t, s, b, m: new THREE.Matrix4(), u: new THREE.Vector3(9, 9, 9), x: NaN, z: NaN };
  }); CU.csM.value = casc.map(q => q.m); CU.csV.value = 0;
  // Mặt đất đổ bóng: cùng đỉnh với lưới đất nhưng bỏ bớt (cách một tia, từ 2,5 km trở ra thì cách cả một vòng), hạ thấp vài mét để không tự che mình
  const soil = []; let sg = null; if (land) {
    const [A, Rn] = d.luoi, J = [], ix = [], mt = dm(); for (let j = 0; j < Rn; j += j < 100 ? 1 : 2) J.push(j); if (J.at(-1) !== Rn - 1) J.push(Rn - 1);
    for (let i = 0; i < A; i += 2) { const n = (i + 2) % A; ix.push(0, 1 + n, 1 + i); for (let q = 0; q < J.length - 1; q++) { const a = 1 + J[q] * A, b = 1 + J[q + 1] * A; ix.push(a + i, a + n, b + i, a + n, b + n, b + i); } }
    sg = new THREE.BufferGeometry(); sg.setAttribute('position', land.geometry.attributes.position); sg.setIndex(ix); casc.forEach((q, i) => { const m = new THREE.Mesh(sg, mt); m.frustumCulled = false; m.low = [3, 5, 14][i]; q.s.add(m); soil.push(m); });
  }
  let rk = null; if (B) { rk = list.map(o => o); const mt = dm(), by = kit => { const v = new Map(); for (const o of rk) (v.get(o.k) || v.set(o.k, []).get(o.k)).push(o); return v; }; for (const [k, v] of by()) { const m = new THREE.InstancedMesh(rock.geos[k][2], mt, 0); m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(v.flatMap(o => o.m)), 16); m.count = v.length; m.frustumCulled = false; casc[0].s.add(m); } }      // băng vỡ chỉ đổ bóng trong ảnh gần
  function shoot(q, i) {
    const X = q.X, sy = Math.max(Sv.y, .021), ch = Math.sqrt(1 - sy * sy), far = land ? Math.min(24000, 1700 / sy) : Math.min(4200, 135 / sy); Sv.y = sy; Sv.normalize(); if (sy > .9995) Uv.set(0, 0, -1); else Uv.set(0, 1, 0); Uv.addScaledVector(Sv, -Uv.dot(Sv)).normalize(); Rv.crossVectors(Uv, Sv); Ce.set(px, H(px, pz) + 30, pz);
    const Y = X * sy + (land ? [160, 700, 2200][i] : 170) * ch + (i === 2 ? 60 : 0), Zt = X * ch + 200 + far, Zb = X * ch + (land ? 600 : 200), x0 = Ce.dot(Rv), y0 = Ce.dot(Uv), z0 = Ce.dot(Sv) + Zt, Z = Zt + Zb, bias = (land ? [.8, 3.5, 16] : [.5, 2, 6])[i] / Z; for (const m of soil) { m.position.copy(land.position); m.position.y -= m.low; m.updateMatrixWorld(); }
    q.b.clear(); const R = X * 1.42 + far + 150, lm = [[700, 1], [2400, 2], [6500, 3]][i]; for (const o of L) { const u = Math.hypot(o.x - px, o.z - pz); if (u > R || (land && i === 2 && u > 3000 && o.h < 45)) continue; const w = (o.x - px) * Rv.x + (o.z - pz) * Rv.z; if (Math.abs(w) > X + o.r * 1.4) continue; q.b.put(o, u < lm[0] ? lm[1] : lm[1] + 1); } q.b.done();
    Object.assign(sc, { left: -X, right: X, top: Y, bottom: -Y, near: 0, far: Z }); sc.updateProjectionMatrix(); sc.position.copy(Ce).addScaledVector(Sv, Zt); sc.quaternion.setFromRotationMatrix(M.makeBasis(Rv, Uv, Sv)); sc.updateMatrixWorld();
    const old = gl.getRenderTarget(); gl.setRenderTarget(q.t); gl.clear(); gl.render(q.s, sc); gl.setRenderTarget(old);
    q.m.set(Rv.x / (2 * X), Rv.y / (2 * X), Rv.z / (2 * X), .5 - x0 / (2 * X), Uv.x / (2 * Y), Uv.y / (2 * Y), Uv.z / (2 * Y), .5 - y0 / (2 * Y), -Sv.x / Z, -Sv.y / Z, -Sv.z / Z, z0 / Z - bias, 0, 0, 0, 1);
  }
  const big = []; let lx = NaN, lz = NaN, bx = NaN, bz = NaN, mid = [], turn = 0;
  return {
    g, n: L.length, casc,
    // Gọi mỗi khung hình. u: hướng Mặt Trời
    sun(u, main = true) {
      if (!main) return; view(); CU.csH.value = sm(-.006, .006, u[1]); if (u[1] < -.03) return; const all = !CU.csV.value;
      for (let e = 0; e < 3; e++) { const i = (turn + e) % 3, q = casc[i]; Sv.set(...u); if (!all && q.u.distanceTo(Sv) < TURN[i] && Math.hypot(px - q.x, pz - q.z) < q.X * .16) continue; q.u.copy(Sv); q.x = px; q.z = pz; shoot(q, i); if (!all) { turn = i + 1; break; } } CU.csV.value = 1;      // mỗi khung hình vẽ nhiều nhất một ảnh, trừ lúc vừa đáp
    },
    // Tháp che tới góc nào (tang) theo hướng [dx, dz], nhìn từ điểm x, y, z
    sky(dx, dz, x, y, z) {
      if (!(Math.hypot(x - bx, z - bz) < 120)) { bx = x; bz = z; mid = L.filter(o => Math.hypot(o.x - x, o.z - z) < 4200); }
      let m = -1; for (const o of mid) { const u = o.x - x, w = o.z - z, t = u * dx + w * dz, s = Math.abs(u * dz - w * dx), R = o.r * 1.35; if (t < -R || s > R || (o.y + o.h * 1.03 + 12 - y) / Math.max(1, t - R) < m) continue; for (let i = 0; i < 26; i++) { const e = t - R + R * i / 12.5; if (e < 1.5) continue; m = Math.max(m, (hAt(o, x + dx * e, z + dz * e) - y) / e); } } return m;
    },
    top(x, z) { let y = top(x, z); for (const o of big) { const u = x - o.x, w = z - o.z, q = (u * u + w * w) / (o.a * o.a); if (q < 1) y = Math.max(y, o.y + o.b * .9 * Math.sqrt(1 - q)); } return y; },
    follow(x, z) { px = x; pz = z; if (Math.hypot(x - lx, z - lz) < 3) return; lx = x; lz = z; B?.move(x, z); big.length = 0; for (const o of list) if (Math.hypot(o.x - x, o.z - z) < o.a + 14) big.push(o); },
    dispose() { A.dispose(); B?.dispose(); for (const q of casc) { q.b.dispose(); q.t.depthTexture.dispose(); q.t.dispose(); for (const m of q.s.children) if (m.isInstancedMesh) { m.dispose(); m.material.dispose(); } } if (sg) { sg.deleteAttribute('position'); sg.dispose(); soil[0].material.dispose(); } noTower(THREE); }
  };
}
// Gần tháp thì nhiều băng vụn, giữa đồng thì ít: 0..1, dùng cho mật độ đá nhỏ
export function nearTower(list) {
  const g = new Map(), C = 260; for (const [x, z, , sx, sz] of list) { const r = 95 * Math.max(sx, sz), q = Math.floor(x / C) * 65536 + Math.floor(z / C); (g.get(q) || g.set(q, []).get(q)).push([x, z, r]); }
  return (x, z) => { let m = 0; const a = Math.floor(x / C), b = Math.floor(z / C); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const [u, w, r] of g.get(i * 65536 + j) || []) m = Math.max(m, 1 - sm(.9, 1.9, Math.hypot(x - u, z - w) / r)); return m; };
}
