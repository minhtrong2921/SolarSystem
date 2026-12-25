// Cây và cỏ ở ba nơi trên Trái Đất. Cây gần là lưới 3D (textures/veg.bin), cây xa là ảnh chụp sẵn từ 8 hướng của chính cây đó kèm hướng mặt lá để bắt nắng.
// Mẫu gốc: Poly Haven (CC0); thông tán dù, phi lao và dừa tự dựng bằng Blender.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const LITE = matchMedia('(pointer:coarse)').matches, got = {};
const once = (k, f) => got[k] ||= f().catch(e => { delete got[k]; throw e; });
const pic = f => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(Error(f)); i.src = 'textures/' + f; });
// Ảnh lưu nửa trên là màu, nửa dưới là độ đục (tránh mép lá bị viền). Ghép lại thành ảnh có độ trong suốt
async function cut(f) {
  const im = await pic(f), k = LITE ? 2 : 1, w = im.width / k, h = im.height / k, c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(im, 0, 0, w, h);
  const d = q.getImageData(0, 0, w, h).data, n = h / 2, o = new Uint8Array(w * n * 4), s = w * n * 4; for (let y = 0; y < n; y++) { const a = y * w * 4, b = (n - 1 - y) * w * 4; for (let i = 0; i < w * 4; i += 4) { o[b + i] = d[a + i]; o[b + i + 1] = d[a + i + 1]; o[b + i + 2] = d[a + i + 2]; o[b + i + 3] = d[s + a + i + 1]; } }
  return Object.assign(new THREE.DataTexture(o, w, n), { colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true });
}
const flat = async (f, rep) => Object.assign(new THREE.Texture(await pic(f)), { minFilter: THREE.LinearMipmapLinearFilter, wrapS: rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, wrapT: rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, needsUpdate: true });
export async function loadVeg(site) {
  const [m, bin, leaf, bark, far, nor] = await Promise.all([once('m', () => fetch('textures/veg.json').then(r => r.json())), once('b', () => fetch('textures/veg.bin').then(r => r.arrayBuffer())), once('l', () => cut('veg.webp')), once('k', () => flat('bark.webp', true)), once(site, () => cut(`veg-${site}.webp`)), once(site + 'n', () => flat(`veg-${site}-n.webp`))]);
  const geo = m.sites[site].map(s => { const [o, n, i] = m.sp[s], b = new THREE.InterleavedBuffer(new Int16Array(bin, o, n * 8), 8), g = new THREE.BufferGeometry(), b8 = new THREE.InterleavedBuffer(new Int8Array(bin, o, n * 16), 16), u8 = new THREE.InterleavedBuffer(new Uint8Array(bin, o, n * 16), 16), u16 = new THREE.InterleavedBuffer(new Uint16Array(bin, o, n * 8), 8), A = THREE.InterleavedBufferAttribute;
    g.setAttribute('position', new A(b, 3, 0)); g.setAttribute('kd', new A(b, 1, 3)); g.setAttribute('normal', new A(b8, 3, 8, true)); g.setAttribute('ao', new A(u8, 1, 11, true)); g.setAttribute('uv', new A(u16, 2, 6, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, o + n * 16, i), 1)); return g; });
  return { kinds: m.sites[site], S: m.sites[site].map(s => m.sp[s][3]), geo, leaf, bark, far, nor };
}
/* V: loadVeg. list: [{x, z, h, k (loại), c: [màu]}]. H: độ cao đất. o.head/o.sun: đoạn GLSL thêm (bóng nhà); o.uni: uniform kèm theo; o.curve: đất cong; o.near: số cây 3D, o.R: tầm cây 3D (m); o.tint: chỉnh màu từng loại; o.bark: màu vỏ; o.grass: cỏ */
export function makeVeg(V, list, H, airU, hsh, o) {
  const g = new THREE.Group(), all = [], U = { vc: { value: new THREE.Vector3(0, 0, -1) }, vt: airU.tm, bk: { value: V.bark }, vn: { value: V.nor } }, NN = (LITE ? .5 : 1) * (o.near || 26) | 0;
  const add = m => { m.frustumCulled = false; g.add(m); all.push(m); return m; };
  const HEAD = `varying vec3 wp;uniform vec3 fc,pc,vc;uniform float fk,vt;\n${o.head || ''}\n`, CURVE = o.curve ? 'vec2 oc=wp.xz-pc.xz;wp.y-=dot(oc,oc)/12742000.;' : '';
  const FOG = 'gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,1.-exp(-length(wp-pc)*fk));', PROJ = 'vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;';
  // Nắng xuyên qua lá: mặt khuất nắng vẫn sáng lên một phần
  const THRU = `#include <lights_fragment_end>
    #if NUM_DIR_LIGHTS>0
    reflectedLight.directDiffuse+=directionalLights[0].color*BRDF_Lambert(diffuseColor.rgb*vec3(1.25,1.3,.6))*(.16+.5*max(dot(-normal,directionalLights[0].direction),0.))*thru;
    #endif
    ${o.sun ? 'reflectedLight.directDiffuse*=' + o.sun + ';' : ''}${o.lamp ? 'reflectedLight.indirectDiffuse+=diffuseColor.rgb*' + o.lamp + ';' : ''}`;
  const patch = (m, key, vert, col, nrm, vary) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, airU, U, o.uni || {});
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD + vary).replace('#include <project_vertex>', vert);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + vary.replace(/attribute[^;]+;/g, '') + 'uniform sampler2D bk,vn;').replace('#include <map_fragment>', col).replace('#include <alphatest_fragment>', '').replace('#include <normal_fragment_begin>', nrm).replace('#include <lights_fragment_end>', THRU).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + FOG); };
    m.customProgramCacheKey = () => key + (o.head ? 1 : 0) + (o.curve ? 1 : 0); return m; };
  /* ----- cây gần ----- */
  const nearMat = i => { const nm = patch(new THREE.MeshLambertMaterial({ map: V.leaf, side: THREE.DoubleSide }), 'vegN', `transformed/=16000.;vec4 q=vec4(transformed,1.);lp=q.xyz;vk=kd;va=ao;
      wp=(modelMatrix*instanceMatrix*q).xyz;float sw=vt*1.3+wp.x*.35+wp.z*.28;wp.xz+=(vec2(sin(sw),cos(sw*.8))*.018+vec2(sin(sw*3.1+lp.y*9.),0.)*.007*(1.-kd))*lp.y*lp.y*length(instanceMatrix[1].xyz)*.6;ln=normal;` + CURVE + PROJ,
    `float thru=0.;if(vk>.5){vec3 n1=normalize(ln);vec2 tb=vec2(dot(lp.xz,normalize(vec2(-n1.z,n1.x)+1e-4)),lp.y)*hs;diffuseColor.rgb=wc*(.25+1.5*texture2D(bk,tb*.8).rgb)*va;}
     else{vec4 t=texture2D(map,vMapUv);if(t.a*(1.+.22*max(0.,log2(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*2048.)))<.45)discard;vec3 fn=cross(dFdx(vViewPosition),dFdy(vViewPosition));if(abs(dot(normalize(fn),normalize(vViewPosition)))<.2)discard;diffuseColor.rgb*=t.rgb*(.25+.75*va)*1.5;thru=va;}`,
    'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;', 'attribute float kd,ao;varying vec3 lp,ln;varying float vk,va,hs;');
  const f = nm.onBeforeCompile, T = o.tint?.[i] || [1, 0], w = o.bark?.[i] || [.36, .29, .23]; nm.onBeforeCompile = s => { f(s); s.uniforms.wc = { value: new THREE.Vector3(w[0] / T[0] / (1 + T[1]), w[1] / T[0], w[2] / T[0] / (1 - T[1])) }; s.fragmentShader = s.fragmentShader.replace('uniform sampler2D bk,vn;', 'uniform sampler2D bk,vn;uniform vec3 wc;'); s.vertexShader = s.vertexShader.replace('lp=q.xyz;', 'lp=q.xyz;hs=length(instanceMatrix[1].xyz);'); }; return nm; };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: V.leaf, alphaTest: .4, side: THREE.DoubleSide });
  depth.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float kd;varying float vk;').replace('#include <begin_vertex>', 'vec3 transformed=position/16000.;vk=kd;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vk;').replace('#include <map_fragment>', '#include <map_fragment>\nif(vk>.5)diffuseColor.a=1.;'); };
  const near = V.geo.map((q, i) => { const m = add(new THREE.InstancedMesh(q, nearMat(i), NN)); m.setColorAt(0, new THREE.Color()); m.count = 0; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = depth; m.shared = true; return m; });
  /* ----- cây xa: tấm ảnh luôn quay về phía mắt, trộn hai hướng chụp gần nhất. fa = (x, y gốc, z, cao), fb = (góc xoay, loại, sáng, ấm) ----- */
  const fm = patch(new THREE.MeshLambertMaterial({ map: V.far }), 'vegF', `vec3 c0=fa.xyz;vec2 dv=cameraPosition.xz-c0.xz;float dl=length(c0.xz-vc.xy);dv=normalize(dv+1e-4);vec2 rt=vec2(dv.y,-dv.x);float S=SZ[int(fb.y)]*fa.w;
      wp=c0+vec3(rt.x,0.,rt.y)*position.x*S+vec3(0.,(position.y-.012)*S,0.);wp.xz+=vec2(sin(vt*1.3+c0.x*.35+c0.z*.28),cos(vt+c0.z))*.018*position.y*position.y*fa.w*.6;
      float an=mod((atan(-dv.y,dv.x)-fb.x)/6.2831853*8.+16.,8.);float i0=floor(an);fw=smoothstep(.3,.7,an-i0);vec2 e=vec2(.5+position.x*.985,.004+position.y*.99);u0=vec2((i0+e.x)/8.,1.-(fb.y+1.-e.y)/4.);u1=vec2((mod(i0+1.,8.)+e.x)/8.,u0.y);
      br=vec3(rt.x,0.,rt.y);bd=vec3(dv.x,0.,dv.y);tn=fb.zw;` + CURVE + PROJ + 'if(dl<vc.z)gl_Position=vec4(2.,2.,2.,1.);',
    `float thru=.8;vec4 a0=texture2D(map,u0),a1=texture2D(map,u1);float ml=max(0.,log2(max(length(dFdx(u0)*vec2(2048.,1024.)),length(dFdy(u0)*vec2(2048.,1024.)))));vec4 t=mix(a0,a1,fw);if(t.a*(1.+.3*ml)<.42)discard;diffuseColor.rgb*=mix(a0.rgb*a0.a,a1.rgb*a1.a,fw)/max(t.a,.05)*tn.x*vec3(1.+tn.y,1.,1.-tn.y);`,
    'vec3 e0=texture2D(vn,u0).xyz*2.-1.,e1=texture2D(vn,u1).xyz*2.-1.,e=mix(e0,e1,fw);vec3 wn=normalize(br*e.x+vec3(0.,1.,0.)*(e.y+.12)+bd*max(e.z,.15));vec3 normal=normalize((viewMatrix*vec4(wn,0.)).xyz);vec3 nonPerturbedNormal=normal;', 'attribute vec4 fa,fb;varying vec2 u0,u1,tn;varying float fw;varying vec3 br,bd;');
  { const f = fm.onBeforeCompile; fm.onBeforeCompile = s => { f(s); s.vertexShader = s.vertexShader.replace('varying vec3 wp;', `const float SZ[4]=float[4](${V.S.map(x => x.toFixed(4)).join()});varying vec3 wp;`); }; fm.customProgramCacheKey = () => 'vegF' + V.kinds.join() + (o.head ? 1 : 0); }
  for (const t of list) { t.y = H(t.x, t.z) - .12; const i = Math.round(t.x * 7), j = Math.round(t.z * 7); t.a = hsh(i, j, 301) * 6.2832; t.l = .82 + .36 * hsh(i, j, 302); t.w = .16 * (hsh(i, j, 303) - .5); t.v = .85 + .3 * hsh(i, j, 304); }
  // Chia theo hướng nhìn từ chỗ xuất phát để bỏ qua phần sau lưng, trong mỗi phần thì gần vẽ trước
  const quad = (() => { const q = new THREE.PlaneGeometry(1, 1); q.translate(0, .5, 0); return q; })(), sec = {}, NS = list.length > 5000 ? 12 : 1, box = [];
  for (const t of list) { const d = Math.hypot(t.x, t.z); (sec[NS === 1 || d < 60 ? 'c' : Math.floor((Math.atan2(t.z, t.x) / Math.PI + 1) * NS / 2) + (d > 900 ? 'x' : '')] ||= []).push(t); }
  for (const k in sec) { const l = sec[k].sort((a, b) => a.x * a.x + a.z * a.z - b.x * b.x - b.z * b.z), q = new THREE.InstancedBufferGeometry(), A = new Float32Array(l.length * 4), B = new Float32Array(l.length * 4), bx = new THREE.Box3(); q.setIndex(quad.index); q.setAttribute('position', quad.attributes.position); q.setAttribute('normal', quad.attributes.normal); q.setAttribute('uv', quad.attributes.uv);
    l.forEach((t, i) => { const T = o.tint?.[t.k] || [1, 0]; A.set([t.x, t.y, t.z, t.h], i * 4); B.set([t.a, t.k, t.l * T[0], t.w + T[1]], i * 4); bx.expandByPoint(new THREE.Vector3(t.x, t.y, t.z)); }); q.setAttribute('fa', new THREE.InstancedBufferAttribute(A, 4)); q.setAttribute('fb', new THREE.InstancedBufferAttribute(B, 4)); q.instanceCount = l.length; bx.expandByScalar(20); if (o.curve) bx.min.y -= 80; q.boundingBox = bx; q.boundingSphere = bx.getBoundingSphere(new THREE.Sphere());
    const m = add(new THREE.Mesh(q, fm)); m.frustumCulled = NS > 1; }
  /* ----- cỏ: cụm cỏ chụp từ mẫu thật, chỉ mọc quanh chỗ đứng ----- */
  let grass = null, lawn = null, lx = NaN, lz = NaN, meadow = () => {}; const GR = o.grass;
  if (GR) {
    const gg = new THREE.BufferGeometry(), p = [], n = [], u = [], ix = []; for (const s of [0, 1]) { const a = s * 1.45 + .2, c = Math.cos(a), d = Math.sin(a), b = p.length / 3; for (const [x, y] of [[-.5, 0], [.5, 0], [.5, .5], [-.5, .5]]) { p.push(x * c, y, x * d); n.push(0, 1, 0); u.push(x + .5, y * 2); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    gg.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); gg.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); gg.setIndex(ix);
    // fr: tầm nhìn thấy của lớp cỏ này: cao dần từ fr.x tới fr.y, thấp dần từ fr.z tới fr.w (m)
    const mk = fr => { const m = patch(new THREE.MeshLambertMaterial({ map: V.leaf, side: THREE.DoubleSide }), 'vegG', `vec4 gc=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float gd=length(gc.xz-pc.xz),gk=smoothstep(fr.x,fr.y,gd)*(1.-smoothstep(fr.z,fr.w,gd));wp=(modelMatrix*instanceMatrix*vec4(position.x,position.y*gk,position.z,1.)).xyz;float hv=uv.y;gh=hv;wp.xz+=vec2(sin(vt*1.9+wp.x*.7+wp.z*.5),cos(vt*1.6+wp.z*.8))*.045*hv*hv*length(instanceMatrix[1].xyz);if(distance(cameraPosition.xz,pc.xz)<1.5)wp.xz+=(gc.xz-pc.xz)/max(gd,.4)*hv*(1.-smoothstep(1.5,7.,gd))*length(instanceMatrix[1].xyz)*.55;float sl=floor(fract(instanceMatrix[3].x*7.31+instanceMatrix[3].z*3.7)*2.),kk=floor(instanceColor.b*4.);float ux=kk==1.?(floor(fract(instanceMatrix[3].x*5.17+instanceMatrix[3].z*2.3)*3.)+uv.x)/3.:uv.x;gu=vec2((2.+kk+.01+ux*.98)/8.,(sl*.5+.004+uv.y*.49)/3.);vColor=vec3(instanceColor.rg,fract(instanceColor.b*4.)*2.);` + CURVE + PROJ + 'if(gk<.02)gl_Position=vec4(2.,2.,2.,1.);',
      'float thru=.5+.5*gh;vec4 t=texture2D(map,gu);if(t.a*(1.+.3*max(0.,log2(max(length(dFdx(gu)),length(dFdy(gu)))*2048.)))<.33)discard;diffuseColor.rgb*=t.rgb*(.45+.75*gh)*GT;'.replace('GT', `vec3(${(GR.gain || [1.3, 1.3, 1.3]).map(x => x.toFixed(3)).join()})`), 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;', 'varying vec2 gu;varying float gh;'), f = m.onBeforeCompile; m.onBeforeCompile = s => { f(s); s.uniforms.fr = { value: new THREE.Vector4(...fr) }; s.vertexShader = 'uniform vec4 fr;\n' + s.vertexShader; }; return m; };
    const mt = mk([-2, -1, 9e3, 9e4]);
    const N = LITE ? GR.n / 2 | 0 : GR.n; mt.fr = mk; grass = add(new THREE.InstancedMesh(gg, mt, N)); grass.setColorAt(0, new THREE.Color()); grass.receiveShadow = true; grass.count = 0; grass.N = N;
    if (GR.near) { const [st, R] = GR.near, n = Math.ceil(Math.PI * (R + 1) ** 2 / st / st) * (LITE ? .4 : 1) | 0; lawn = add(new THREE.InstancedMesh(gg, mk([-2, -1, R * .62, R]), n)); lawn.setColorAt(0, new THREE.Color()); lawn.receiveShadow = true; lawn.count = 0; lawn.N = n; }      // near: [cách nhau, bán kính, bề ngang, độ cao] của lớp cỏ ngắn dày sát chân
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(), Z = new THREE.Vector3(), C = new THREE.Color(), cell = {}, W = 40; let tx = NaN, tz = NaN, gx = NaN, gz = NaN;
  for (const t of list) (cell[Math.floor(t.x / W) + ',' + Math.floor(t.z / W)] ||= []).push(t);
  /* Đồng cỏ phía xa, từ chỗ cỏ dày trở ra: chia ô vuông, ô nào sau lưng thì không vẽ, đi tới đâu trồng thêm tới đó.
     GR.far: các lớp [cách nhau, bề ngang bụi, cạnh ô, tầm [bắt đầu, đủ cao, bắt đầu thấp, hết]] (m) */
  if (GR?.far) {
    const lay = GR.far.map(([c, w, W, fr]) => ({ c: LITE ? c * 1.35 : c, w: LITE ? w * 1.2 : w, W, fr, m: grass.material.fr(fr), got: new Map() })), I = new THREE.Matrix4(); let q = [], qx = NaN, qz = NaN, first = true;
    const plant = (L, a, b) => {
      const n = Math.ceil(L.W / L.c), x0 = a * L.W, z0 = b * L.W, mt = [], cl = []; let lo = 1e9, hi = -1e9;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = a * n + i, r = b * n + j, u = x0 + (i + hsh(p, r, 67)) * L.W / n, v = z0 + (j + hsh(p, r, 68)) * L.W / n, w = GR.at(u, v, Math.floor(u / GR.step), Math.floor(v / GR.step)); if (!w) continue; const s = w.s * (.7 + .6 * hsh(p, r, 69)), thin = w.k === 1, y = H(u, v) - .02, l = (.8 + .4 * hsh(p, r, 71)) * (w.l || 1), t = .12 * (hsh(p, r, 72) - .5) + (w.t || 0), g = thin ? w.w * .36 * L.w : L.w * (.8 + .4 * hsh(p, r, 73)); lo = Math.min(lo, y); hi = Math.max(hi, y + 2);
        M.compose(X.set(u, y, v), Q.setFromAxisAngle(Y, hsh(p, r, 70) * 6.2832), Z.set(g, s * w.w * (thin ? Math.sqrt(L.w) : 1), g)); mt.push(...M.elements); cl.push(l * (1 + t), l, (w.k + Math.min(.49, l * (1 - t) * .5)) / 4); }
      if (!mt.length) return null; const m = new THREE.InstancedMesh(grass.geometry, L.m, mt.length / 16); m.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(mt), 16); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(cl), 3);
      m.boundingSphere = new THREE.Sphere(new THREE.Vector3(x0 + L.W / 2, (lo + hi) / 2 - (o.curve ? 2 : 0), z0 + L.W / 2), Math.hypot(L.W * .72, (hi - lo) / 2) + 4); m.far = true; g.add(m); return m; };
    meadow = (x, z) => {
      if (!(Math.hypot(x - qx, z - qz) < 5)) { qx = x; qz = z; q = []; for (const L of lay) { const R = L.fr[3], n = Math.ceil(R / L.W) + 1, a0 = Math.floor(x / L.W), b0 = Math.floor(z / L.W), D = (a, b) => Math.hypot((a + .5) * L.W - x, (b + .5) * L.W - z);
          for (let a = a0 - n; a <= a0 + n; a++) for (let b = b0 - n; b <= b0 + n; b++) { const d = D(a, b); if (d < R + L.W * .71 + 5 && d > L.fr[0] - L.W * .71 - 6 && !L.got.has(a + ',' + b)) q.push([d, L, a, b]); }
          for (const [k, m] of L.got) { const [a, b] = k.split(',').map(Number); if (D(a, b) > R + L.W * 2.5) { if (m) { g.remove(m); m.dispose(); } L.got.delete(k); } } } q.sort((a, b) => b[0] - a[0]); }
      const t = performance.now(); while (q.length && (first || performance.now() - t < 2.5)) { const [, L, a, b] = q.pop(); L.got.set(a + ',' + b, plant(L, a, b)); } first = false;
    };
    meadow.end = () => { for (const L of lay) { for (const m of L.got.values()) m?.dispose(); L.m.dispose(); } }; meadow.lay = lay;
  }
  function follow(x, z) {
    meadow(x, z);
    if (!(Math.hypot(x - tx, z - tz) < 3)) {      // vài chục cây gần nhất thành cây 3D, bán kính vc.z chia đôi hai loại nên không cây nào bị vẽ hai lần
      tx = x; tz = z; const R = o.R || 45, l = [], n = Math.ceil(R / W), a = Math.floor(x / W), b = Math.floor(z / W); for (let i = a - n; i <= a + n; i++) for (let j = b - n; j <= b + n; j++) for (const t of cell[i + ',' + j] || []) { t.d = Math.hypot(t.x - x, t.z - z); if (t.d < R) l.push(t); }
      l.sort((p, q) => p.d - q.d); const r = l.length > NN ? l[NN].d : R; for (const m of near) m.count = 0;
      for (const t of l) { if (t.d >= r) break; const m = near[t.k], T = o.tint?.[t.k] || [1, 0], s = t.l * T[0], w = t.w + T[1]; m.setMatrixAt(m.count, M.compose(X.set(t.x, t.y, t.z), Q.setFromAxisAngle(Y, t.a), Z.set(t.h, t.h, t.h))); m.setColorAt(m.count++, C.setRGB(s * (1 + w), s, s * (1 - w))); }
      for (const m of near) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } U.vc.value.set(x, z, r);
    }
    if (GR && !(Math.hypot(x - gx, z - gz) < 1.5)) {
      gx = x; gz = z; const c = GR.step, R = LITE ? GR.R * .75 : GR.R, a = Math.floor(x / c), b = Math.floor(z / c), n = Math.ceil(R / c); let k = 0;
      for (let i = a - n; i <= a + n && k < grass.N; i++) for (let j = b - n; j <= b + n && k < grass.N; j++) { const u = (i + hsh(i, j, 67)) * c, v = (j + hsh(i, j, 68)) * c, d = Math.hypot(u - x, v - z); if (d > R) continue; const w = GR.at(u, v, i, j); if (!w) continue; const s = w.s * (.7 + .6 * hsh(i, j, 69)) * (1 - THREE.MathUtils.smoothstep(d, R * .6, R)); if (s < .12) continue;
        grass.setMatrixAt(k, M.compose(X.set(u, H(u, v) - .02, v), Q.setFromAxisAngle(Y, hsh(i, j, 70) * 6.2832), Z.set(w.w * (.8 + .4 * hsh(i, j, 73)) * (w.k === 1 ? .36 : 1), s * w.w, w.w * (w.k === 1 ? .36 : 1)))); const l = (.8 + .4 * hsh(i, j, 71)) * (w.l || 1), q = .12 * (hsh(i, j, 72) - .5) + (w.t || 0); grass.setColorAt(k++, C.setRGB(l * (1 + q), l, (w.k + Math.min(.49, l * (1 - q) * .5) ) / 4)); }
      grass.count = k; grass.instanceMatrix.needsUpdate = grass.instanceColor.needsUpdate = true;
    }
    if (lawn && !(Math.hypot(x - lx, z - lz) < .8)) {
      lx = x; lz = z; const [st, R, w0, h0] = GR.near, c = LITE ? st * 1.5 : st, a = Math.floor(x / c), b = Math.floor(z / c), n = Math.ceil((R + .8) / c); let k = 0;
      for (let i = a - n; i <= a + n && k < lawn.N; i++) for (let j = b - n; j <= b + n && k < lawn.N; j++) { const u = (i + hsh(i, j, 87)) * c, v = (j + hsh(i, j, 88)) * c; if (Math.hypot(u - x, v - z) > R + .8) continue; const w = GR.at(u, v, Math.floor(u / GR.step), Math.floor(v / GR.step)); if (!w) continue; const q = hsh(i, j, 89), p = w0 * (.75 + .5 * q), l = (.62 + .4 * hsh(i, j, 91)) * (w.l || 1);
        lawn.setMatrixAt(k, M.compose(X.set(u, H(u, v) - .02, v), Q.setFromAxisAngle(Y, hsh(i, j, 90) * 6.2832), Z.set(p, h0 * w.s * (.6 + .6 * q), p))); lawn.setColorAt(k++, C.setRGB(l * 1.03, l, Math.min(.49, l * .47) / 4)); }
      lawn.count = k; lawn.instanceMatrix.needsUpdate = lawn.instanceColor.needsUpdate = true;
    }
  }
  return { g, all, U, follow, meadow, dispose() { meadow.end?.(); for (const m of all) { if (!m.shared) m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } depth.dispose(); quad.dispose(); } };
}
