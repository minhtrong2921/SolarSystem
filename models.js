// Mẫu 3D có sẵn của NASA (github.com/nasa/NASA-3D-Resources). Không tải được thì nơi gọi giữ mẫu dựng bằng khối
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/', URL3 = { astronaut: 'models/astronaut.glb', voyager: 'models/voyager.glb', lm: 'models/apollo-lm.glb', curiosity: 'models/curiosity.glb', perseverance: 'models/perseverance.glb', vesta: 'models/vesta.glb', eros: 'models/eros.glb', bennu: 'models/bennu.glb', itokawa: 'models/itokawa.glb', car: 'models/xe-apollo.glb', venera: 'models/venera.glb', huygens: 'models/huygens.glb', baelo: 'models/baelo.glb', bien: 'models/bien.glb', lang: 'models/lang.glb', lang2: 'models/lang2.glb', dua: 'models/dua.glb', nguoi: 'models/nguoi.glb' };
let loader = null; const got = {};
export function loadModel(name) {
  return got[name] ||= (async () => {
    loader ||= Promise.all([import(CDN + 'loaders/GLTFLoader.js'), import(CDN + 'loaders/DRACOLoader.js')]).then(([g, d]) => new g.GLTFLoader().setDRACOLoader(new d.DRACOLoader().setDecoderPath(CDN + 'libs/draco/gltf/')));
    return (await (await loader).loadAsync(URL3[name])).scene;
  })().catch(e => { console.warn('Không tải được mẫu 3D', name, e.message || e); return null; });
}
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// Bộ đồ chi tiết (models/suit.*): dáng của NASA, thêm nếp vải, găng, giày, dây ống bằng Blender
async function loadSuit(THREE) {
  const tex = (f, srgb) => new THREE.TextureLoader().loadAsync('models/' + f).then(t => Object.assign(t, { flipY: true, anisotropy: 8, colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace }));
  const [bin, map, nor, orm] = await Promise.all([fetch('models/suit.bin').then(async r => { if (!r.ok) throw Error('suit ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }), tex('suit.webp', true), tex('suit-n.webp'), tex('suit-o.webp')]);
  const [n, a, b] = new Uint32Array(bin, 0, 3), f = new Float32Array(bin, 12, n * 6), i8 = new Int8Array(bin, 12, n * 24), pos = new Float32Array(n * 3), nr = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = new Uint16Array(bin, 12 + n * 24, a + b);
  for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = f[i * 6 + k]; nr[i * 3 + k] = i8[i * 24 + 12 + k] / 127; } uv[i * 2] = f[i * 6 + 4]; uv[i * 2 + 1] = f[i * 6 + 5]; }
  return [[0, a], [a, b]].map(([o, c], v) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nr, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(ix.slice(o, o + c), 1)); g.setAttribute('uv1', g.attributes.uv);
    return { g, visor: !!v, m: v ? new THREE.MeshStandardMaterial({ color: '#6b4a17', roughness: .12, metalness: .2 }) : new THREE.MeshStandardMaterial({ map, normalMap: nor, aoMap: orm, roughnessMap: orm, metalnessMap: orm, metalness: .55, roughness: 1, normalScale: new THREE.Vector2(1.15, 1.15) }) }; });
}
// Vải áo: nếp nhăn ngang ở tay chân, gợn nhẹ ở ba lô; bụi xám bám từ giày lên. Tính theo chỗ trên mẫu nên nếp đi theo người
const NEP = `float nh(vec3 p){p=fract(p*.3183099+.1)*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 e=vec2(1.,0.);return mix(mix(mix(nh(i),nh(i+e.xyy),f.x),mix(nh(i+e.yxy),nh(i+e.xxy),f.x),f.y),mix(mix(nh(i+e.yyx),nh(i+e.xyx),f.x),mix(nh(i+e.yxx),nh(i+e.xxx),f.x),f.y),f.z);}
void nep(inout vec3 n,vec3 q){float d=length(q),k=1.-smoothstep(14.,40.,d);if(k<=0.)return;bool bag=vo.z>.06&&vo.y>.68;
float h=bag?.0065*nn(vo*vec3(13.,17.,13.))+.0022*nn(vo*37.):.0085*(1.-abs(nn(vo*vec3(11.,24.,11.))*2.-1.))+.0022*nn(vo*vec3(34.,58.,34.));h*=k;
vec3 X=dFdx(-q),Y=dFdy(-q),a=cross(Y,n),b=cross(n,X);float t=dot(X,a);n=normalize(abs(t)*n-sign(t)*(dFdx(h)*a+dFdy(h)*b));}
`;
// Kính mũ mạ vàng: soi trời, chân trời và mặt đất theo màu lúc đó (vis.Z, H, G)
const mirror = (s, vis) => { Object.assign(s.uniforms, { vZ: vis.Z, vH: vis.H, vG: vis.G }); s.fragmentShader = 'uniform vec3 vZ,vH,vG;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(abs(ct)<.001){vec3 v=normalize(-vViewPosition),r=inverseTransformDirection(reflect(v,normal),viewMatrix);float f=.62+.38*pow(1.-abs(dot(v,normal)),3.);vec3 sk=mix(vH,vZ,smoothstep(0.,.55,r.y));totalEmissiveRadiance+=mix(vG*(.55+.45*smoothstep(-.9,0.,r.y)),sk,smoothstep(-.025,.025,r.y))*vec3(1.,.7,.3)*f*.85;}'); };
// Gắn khớp cho bộ đồ của NASA (mẫu gốc đứng yên, hai tay dang ngang): chia mỗi điểm về khớp gần nó theo vị trí, rồi cho đi theo tư thế của mẫu khối
export async function dressAstronaut(THREE, man) {
  const suit = await loadSuit(THREE).catch(e => (console.warn('Không tải được bộ đồ chi tiết:', e.message || e), null)), src = suit ? null : await loadModel('astronaut'); if (!suit && !src) return; const J = man.joints, Z = -.1;
  const piv = { hip: [0, .9, Z], chest: [0, 1, Z], armL: [-.25, 1.44, Z], armR: [.25, 1.44, Z], foreL: [-.5, 1.44, Z], foreR: [.5, 1.44, Z], legL: [-.12, .86, Z], legR: [.12, .86, Z], shinL: [-.14, .52, Z], shinR: [.14, .52, Z] };
  const par = { chest: 'hip', armL: 'chest', armR: 'chest', foreL: 'armL', foreR: 'armR', legL: 'hip', legR: 'hip', shinL: 'legL', shinR: 'legR' }, names = Object.keys(piv), B = {};
  for (const n of names) { const b = B[n] = new THREE.Bone(), p = piv[n], q = par[n] ? piv[par[n]] : [0, 0, 0]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (par[n]) B[par[n]].add(b); }
  const rig = new THREE.Group(); rig.add(B.hip); rig.updateMatrixWorld(true); const skel = new THREE.Skeleton(names.map(n => B[n]));
  const dress = (g, mt, visor) => {
    const P = new THREE.Vector3();
    const pos = g.attributes.position, n = pos.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      P.fromBufferAttribute(pos, i); const { x, y, z } = P, s = x < 0 ? 'L' : 'R', ax = Math.abs(x), w = {}, put = (b, v) => { if (v > .001) w[b] = (w[b] || 0) + v; };
      if (z > .06 && y > .68 && !(ax > .36)) put('chest', 1);      // ba lô cứng, đi theo ngực
      else if (y > 1.12 && ax > .2 && (z < .1 || ax > .36)) { const a = sm(.2, .32, ax), f = sm(.44, .56, ax); put('chest', 1 - a); put('arm' + s, a * (1 - f)); put('fore' + s, a * f); }
      else if (y < .95) { const l = 1 - sm(.74, .94, y), h = 1 - sm(.45, .59, y), r = sm(-.035, .035, x); put('hip', 1 - l); for (const [q, v] of [['L', 1 - r], ['R', r]]) { put('leg' + q, l * v * (1 - h)); put('shin' + q, l * v * h); } }
      else { const t = sm(.92, 1.1, y); put('hip', 1 - t); put('chest', t); }
      const e = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4), S = e.reduce((t, a) => t + a[1], 0); e.forEach(([b, v], j) => { si[i * 4 + j] = names.indexOf(b); sw[i * 4 + j] = v / S; });
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const m = mt;
    // Nhìn từ mắt (eye = 1): ép mũ và hộp trước ngực dẹp xuống để cúi nhìn thấy chân. Bóng đổ dùng vật liệu riêng nên vẫn đủ hình
    m.onBeforeCompile = s => { if (visor) mirror(s, man.vis); s.uniforms.eye = man.eye; s.uniforms.fade = man.fade; s.uniforms.nen = man.nen; s.uniforms.dim = visor ? { value: 1 } : man.dim; s.vertexShader = 'uniform float eye;varying float ct;varying vec3 vo;\n' + s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nbool mid=eye>.5&&abs(position.x)<.26,cut=mid&&position.y>1.45,box=eye>.5&&position.y>.84&&(mid||position.y<1.34)&&position.z<-.24;if(cut)objectNormal=vec3(0.,1.,0.);else if(box)objectNormal=vec3(0.,.3,-.95);').replace('#include <begin_vertex>', '#include <begin_vertex>\nvo=position;ct=cut?1.:box?-1.:0.;if(cut)transformed.y=1.45;if(box)transformed.z=-.24;'); s.fragmentShader = 'uniform float fade,dim,nen;varying float ct;varying vec3 vo;\n' + (visor ? '' : NEP) + s.fragmentShader.replace('#include <opaque_fragment>', visor ? '#include <opaque_fragment>' : 'float lu=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));if(lu>.32)outgoingLight*=mix(1.,(.32+.36*(1.-exp(-(lu-.32)/1.)))/lu,nen);\n#include <opaque_fragment>').replace('#include <color_fragment>', '#include <color_fragment>\nif(fade<.999&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=fade)discard;' + (visor ? '' : '{float q=nn(vo*9.)*.6+nn(vo*31.)*.4;diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.78,.75),clamp(smoothstep(.55,.0,vo.y+.25*q)*1.1+.35*smoothstep(.5,.75,q),0.,1.));}') + 'if(ct>.001)diffuseColor.rgb=vec3(.16,.158,.15);else if(ct<-.5)diffuseColor.rgb=vec3(.62,.61,.58);diffuseColor.rgb*=dim;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(abs(ct)>.001){normal=normalize(vNormal);metalnessFactor=0.;roughnessFactor=.9;}' + (visor ? '' : '\nelse nep(normal,vViewPosition);')); };
    const q = new THREE.SkinnedMesh(g, m); q.bind(skel, new THREE.Matrix4()); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; rig.add(q);
  };
  if (suit) for (const o of suit) dress(o.g, o.m, o.visor);
  else {
  src.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(src), k = 1.95 / (box.max.y - box.min.y), c = box.getCenter(new THREE.Vector3()), fix = new THREE.Matrix4().makeRotationY(Math.PI).multiply(new THREE.Matrix4().makeScale(k, k, k)).multiply(new THREE.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z));
    src.traverse(o => { if (!o.isMesh) return; const g = o.geometry.clone();
    for (const a of ['position', 'normal']) { const s = g.attributes[a], f = new Float32Array(s.count * 3); for (let i = 0; i < s.count; i++) { f[i * 3] = s.getX(i); f[i * 3 + 1] = s.getY(i); f[i * 3 + 2] = s.getZ(i); } g.setAttribute(a, new THREE.BufferAttribute(f, 3)); }
    g.applyMatrix4(fix.clone().multiply(o.matrixWorld));
      const m = o.material.clone(); m.color.set('#a3a29e'); m.roughness = .8; m.metalness = 0; dress(g, m, false); });
  }
  const X = new THREE.Vector3(1, 0, 0), Zv = new THREE.Vector3(0, 0, 1), a = new THREE.Quaternion(), b = new THREE.Quaternion(), old = man.pose, y0 = .93;
  man.pose = (...v) => {
    old(...v); B.hip.position.y = .9 + J.hip.position.y - y0; B.chest.rotation.set(J.chest.rotation.x, J.chest.rotation.y, 0);
    for (const [q, s] of [[J.L, 'L'], [J.R, 'R']]) {
      B['leg' + s].rotation.x = q.leg.rotation.x; B['shin' + s].rotation.x = q.shin.rotation.x;
      const down = -q.s * Math.PI / 2; B['arm' + s].quaternion.setFromAxisAngle(X, q.arm.rotation.x).multiply(a.setFromAxisAngle(Zv, down + q.arm.rotation.z + q.s * .16));      // tay dang ngang hạ xuống, rồi vung trước sau
      B['fore' + s].quaternion.setFromAxisAngle(Zv, -down).multiply(b.setFromAxisAngle(X, q.fore.rotation.x)).multiply(a.setFromAxisAngle(Zv, down));
    }
  };
  man.pose(0, 0, 0, false); J.hip.visible = false; man.root.add(rig);
}
// Tầng đáp Apollo: mẫu gốc có cả tầng trên, ở Mặt Trăng chỉ còn phần dưới
export async function dressLander(THREE, lm) {
  const src = await loadModel('lm'); if (!src) return; src.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(src), c = box.getCenter(new THREE.Vector3()), k = 9.4 / (box.max.x - box.min.x), g = new THREE.Group(), b = new THREE.Box3();
  src.traverse(o => { if (!o.isMesh) return; b.setFromObject(o); if (b.max.y - box.min.y > 2.72 || (b.max.y + b.min.y) / 2 - box.min.y > 2.5) return; const m = o.material.clone(), C = m.color; if (!m.map && C.r > .3 && C.b < C.r * .5) { C.set('#8f6224'); m.roughness = .42; m.metalness = .35; m.emissive.set('#1c1002'); } else C.multiplyScalar(.7); const q = new THREE.Mesh(o.geometry, m); q.applyMatrix4(o.matrixWorld); q.castShadow = q.receiveShadow = true; g.add(q); });
  g.position.set(-c.x, -box.min.y, -c.z); const h = new THREE.Group(); h.add(g); h.scale.setScalar(k); h.rotation.y = -Math.PI / 2; for (const o of [...lm.children]) o.visible = false; lm.add(h);
}
// Nút gốc của mẫu là một khối hộp không thuộc con tàu nhưng chứa cả tàu, nên chỉ làm trong suốt chứ không tắt
export async function dressVoyager(THREE, g) {
  const src = await loadModel('voyager'); if (!src) return; const o = src.clone(true); o.traverse(m => { if (m.isMesh && !m.material.map) m.material = new THREE.MeshBasicMaterial({ visible: false }); });
  o.rotation.x = Math.PI / 2; o.scale.setScalar(.54); for (const q of [...g.children]) q.visible = false; g.add(o);
}
// Xe tự hành Apollo 17, Venera 13, Huygens dựng bằng Blender, gốc ở mặt đất. Tải được thì giấu mẫu khối đi
export async function dressRelic(THREE, g, name) {
  const src = await loadModel(name); if (!src) return;
  src.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material; if (m.map) { m.metalness = .45; m.map.anisotropy = 8; m.normalScale?.setScalar(1.2); } else { Object.assign(m, { side: THREE.DoubleSide, transparent: true, opacity: .82, depthWrite: true, metalness: .15 }); } });      // tấm không có ảnh là vải lưới của ăng ten dù
  for (const o of g.children) o.visible = false; g.add(src);
}
// Xe Curiosity: mẫu gốc đúng kích thước thật (dài khoảng 3 m), đầu xe quay về +z. Không tải được thì trả về false
export async function dressRover(THREE, g) {
  const src = await loadModel('curiosity'); if (!src) return false;
  src.traverse(o => { if (!o.isMesh) return; o.castShadow = o.receiveShadow = true; const m = o.material; m.metalness = Math.min(m.metalness, .25); m.roughness = Math.max(m.roughness, .65); m.color.multiplyScalar(.8); }); g.add(src); return true;
}
// Tiểu hành tinh: thay quả cầu trên Bản đồ hệ bằng hình dạng thật, bán kính trung bình bằng 1
export async function dressAsteroid(THREE, b, id) {
  const src = await loadModel(id); if (!src) return; let q = null; src.updateMatrixWorld(true); src.traverse(o => { if (o.isMesh) q ||= o; }); const g = q.geometry.clone(), P = g.attributes.position, N = g.attributes.normal, f = a => { const o = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { o[i * 3] = a.getX(i); o[i * 3 + 1] = a.getY(i); o[i * 3 + 2] = a.getZ(i); } return new THREE.BufferAttribute(o, 3); };
  g.setAttribute('position', f(P)); g.setAttribute('normal', f(N)); g.applyMatrix4(q.matrixWorld); if (id === 'eros') g.rotateX(-Math.PI / 2);      // mẫu Eros nằm nghiêng: trục tự quay là chiều ngắn nhất
  g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()), c = g.boundingBox.getCenter(new THREE.Vector3()); g.translate(-c.x, -c.y, -c.z); g.scale(...Array(3).fill(2 / Math.cbrt(s.x * s.y * s.z)));
  const map = q.material.map, nm = q.material.normalMap; map.colorSpace = THREE.NoColorSpace; map.anisotropy = 8; map.needsUpdate = true; const u = b.material.uniforms;
  b.geometry = g; b.material = new THREE.ShaderMaterial({ uniforms: { map: { value: map }, nm: { value: nm }, L: u.L, amb: u.amb, gain: { value: { vesta: 1.5, eros: 1.45, bennu: 1.6, itokawa: 2.3 }[id] } }, defines: nm ? { NM: 1 } : {},
    vertexShader: 'varying vec2 u;varying vec3 n,w;void main(){u=uv;n=mat3(modelMatrix)*normal;vec4 p=modelMatrix*vec4(position,1.);w=mat3(modelMatrix)*position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map,nm;uniform vec3 L;uniform float amb,gain;varying vec2 u;varying vec3 n,w;
    void main(){vec3 N=normalize(n);
    #ifdef NM
    vec3 a=dFdx(w),b=dFdy(w),t=cross(b,N),s=cross(N,a);vec2 p=dFdx(u),q=dFdy(u);vec3 T=t*p.x+s*q.x,B=t*p.y+s*q.y;float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec3 m=texture2D(nm,u).xyz*2.-1.;N=normalize(T*k*m.x-B*k*m.y+N*m.z);
    #endif
    gl_FragColor=vec4(texture2D(map,u).rgb*(amb+gain*pow(max(dot(N,L),0.),.72)),1.);}` }); b.real = true;
}
// Nhân sao chổi 67P: hình đo từ ảnh tàu Rosetta (ESA), rút từ 4 triệu mặt còn 62 nghìn. Mỗi đỉnh: vị trí, pháp tuyến của mẫu gốc, độ thoáng (khe giữa hai khối ít sáng hơn)
export async function dressComet(THREE, b) {
  const a = await fetch('models/cg67p.bin').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).catch(e => { console.warn('Không tải được hình sao chổi 67P', e); return null; }); if (!a) return;
  const [n, t] = new Uint32Array(a, 0, 2), v = new THREE.InterleavedBuffer(new Int16Array(a, 8, n * 6), 6), w = new THREE.InterleavedBuffer(new Int8Array(a, 8, n * 12), 12), g = new THREE.BufferGeometry(), u = b.material.uniforms;
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(v, 3, 0)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(w, 3, 8, true)); g.setAttribute('ho', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Uint8Array(a, 8, n * 12), 12), 1, 11, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(a, 8 + n * 12, t * 3), 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 32000);
  b.geometry = g; b.material = new THREE.ShaderMaterial({ uniforms: { L: u.L, amb: { value: .015 } },
    vertexShader: 'attribute float ho;varying float h;varying vec3 n,o;void main(){h=ho;o=position/16000.;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(o,1.);}',
    fragmentShader: `uniform vec3 L;uniform float amb;varying float h;varying vec3 n,o;float q3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float s3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(q3(i),q3(i+vec3(1,0,0)),f.x),mix(q3(i+vec3(0,1,0)),q3(i+vec3(1,1,0)),f.x),f.y),mix(mix(q3(i+vec3(0,0,1)),q3(i+vec3(1,0,1)),f.x),mix(q3(i+vec3(0,1,1)),q3(i+vec3(1,1,1)),f.x),f.y),f.z);}
    void main(){float f=.5*s3(o*7.)+.3*s3(o*19.)+.2*s3(o*47.);vec3 c=vec3(.47,.445,.41)*(.84+.32*f);gl_FragColor=vec4(c*(amb+max(dot(normalize(n),L),0.))*(.2+.8*h*h*h),1.);}` }); b.real = true;
}
// Mẫu đá có sẵn (Poly Haven, CC0): 8 viên, mỗi viên 3 mức chi tiết. rocks.bin: bảng [số đỉnh, số chỉ số] rồi tới vị trí, pháp tuyến, uv, chỉ số
let rockP = null, bouldP = null;
export const loadRocks = THREE => rockP ||= loadStones(THREE, 'rocks', 'jpg'), loadBoulders = THREE => bouldP ||= loadStones(THREE, 'boulders', 'webp');
function loadStones(THREE, name, ext) {      // 8 mẫu đá, mỗi mẫu 3 mức chi tiết, dùng chung một ảnh
  return (async () => {
    const tx = new THREE.TextureLoader(), [b, map, nor] = await Promise.all([fetch('models/' + name + '.bin').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }), tx.loadAsync('models/' + name + '-map.' + ext), tx.loadAsync('models/' + name + '-nor.' + ext)]);
    for (const q of [map, nor]) { q.flipY = false; q.anisotropy = 4; }
    const n = 24, head = new Uint32Array(b, 0, n * 2), geos = []; let o = n * 8; const at = (K, len) => { const a = new K(b, o, len); o += len * 2; return a; };
    for (let i = 0; i < n; i++) {
      const v = head[i * 2], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(at(Int16Array, v * 3), x => x / 12000), 3)); g.setAttribute('normal', new THREE.BufferAttribute(at(Int16Array, v * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(at(Uint16Array, v * 2), 2, true));
      g.setIndex(new THREE.BufferAttribute(at(Uint16Array, head[i * 2 + 1]), 1)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(v * 3).fill(1), 3)); (geos[i / 3 | 0] ||= []).push(g);
    } return { geos, map, nor };
  })().catch(e => { console.warn('Không tải được mẫu đá, dùng đá tự dựng', e.message || e); return null; });
}
