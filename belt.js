// Xem gần vành đai trên Bản đồ hệ: mỗi tảng đá là một tiểu hành tinh thật, vị trí theo quỹ đạo JPL. Hình đá, cỡ và cách quay là mô phỏng
const R = Math.PI / 180;
// Khoảng cách trên bản đồ đúng tỉ lệ: 1 AU = 1,5 đơn vị
export const MAU = 1.5;
// vị trí trên bản đồ của vật thứ i, t: số ngày kể từ 2461396.5. Cùng công thức với chương trình vẽ chấm trong app.js
export function beltAt(d, i, t, v) {
  const o = i * 6, a = d[o], e = d[o + 1], c = d[o + 2] * R, O = d[o + 3] * R, w = d[o + 4] * R, M = (d[o + 5] + .9856076686 / (a * Math.sqrt(a)) * t) % 360 * R; let E = M + e * Math.sin(M); for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E), r = Math.hypot(x, y), u = Math.atan2(y, x) + w, k = r * MAU, cu = Math.cos(u), su = Math.sin(u), cO = Math.cos(O), sO = Math.sin(O), ci = Math.cos(c);
  return v.set((cO * cu - sO * su * ci) * k, su * Math.sin(c) * k, -(sO * cu + cO * su * ci) * k);
}
export const rockSize = (i, z) => { const h = Math.abs(Math.sin(i * 127.1 + 3.7) * 43758.5453) % 1; return z * (.0016 + .0095 * h ** 5); };
const VS = `attribute vec3 c;attribute vec2 q;uniform float rt,sz,lim;varying vec2 u;varying vec3 n,w,s;varying float h;
vec3 rot(vec3 p,vec3 a,float g){return p*cos(g)+cross(a,p)*sin(g)+a*dot(a,p)*(1.-cos(g));}
void main(){vec3 a=normalize(vec3(sin(q.y*61.),cos(q.y*37.)+.3,sin(q.y*23.+1.))),z=vec3(1.,.72+.3*fract(q.y*13.),.8+.3*fract(q.y*29.));float g=q.y*40.+rt*(.05+.22*fract(q.y*7.3));
u=uv;h=q.y;s=-c;n=rot(normalize(normal/z),a,g);w=rot(position*z,a,g);gl_Position=projectionMatrix*viewMatrix*vec4(c+w*q.x*sz*(lim>0.?min(1.,distance(c,cameraPosition)/lim):1.),1.);}`;
const FS = `uniform sampler2D map,nm;uniform vec3 tint;varying vec2 u;varying vec3 n,w,s;varying float h;void main(){vec3 N=normalize(n),a=dFdx(w),b=dFdy(w),t=cross(b,N),e=cross(N,a);vec2 p=dFdx(u),q=dFdy(u);vec3 T=t*p.x+e*q.x,B=t*p.y+e*q.y;float k=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));vec3 m=texture2D(nm,u).xyz*2.-1.;N=normalize(T*k*m.x-B*k*m.y+N*m.z);
float d=max(dot(N,normalize(s)),0.),g=dot(texture2D(map,u).rgb,vec3(.33)),f=fract(h*3.7);vec3 col=(f<.45?vec3(.62,.6,.58):f<.75?vec3(.86,.78,.7):vec3(1.06,.82,.64))*tint;col*=(.22+1.*g)*(.04+1.15*pow(d,.85));gl_FragColor=vec4(col/(1.+.35*col),1.);}`;
const N = 420, NH = 28, NF = 1300;                      // số tảng đá được vẽ, và số tảng ở gần nhất dùng mẫu chi tiết. NF: số tảng khi nhìn từ một hành tinh gần đó
export function makeBeltRocks(THREE, data, z, tint, pk) {
  const g = new THREE.Group(), mat = new THREE.ShaderMaterial({ uniforms: { rt: { value: 0 }, sz: { value: 1 }, lim: { value: 0 }, map: { value: pk.map }, nm: { value: pk.nor }, tint: { value: new THREE.Vector3(...tint) } }, vertexShader: VS, fragmentShader: FS }), n = data.length / 6, P = new Float32Array(n * 3), D = new Float32Array(n), v = new THREE.Vector3(), L = [];
  for (let s = 0; s < 4; s++) for (const lod of [0, 2]) {
    const src = pk.geos[s * 2][lod], b = new THREE.InstancedBufferGeometry(), at = k => new THREE.InstancedBufferAttribute(new Float32Array(NF * k), k).setUsage(THREE.DynamicDrawUsage); b.index = src.index; for (const k of ['position', 'normal', 'uv']) b.setAttribute(k, src.attributes[k]);
    if (!src.boundingSphere) src.computeBoundingSphere(); const o = { b, c: at(3), q: at(2), k: 1 / src.boundingSphere.radius, ids: [] }; b.setAttribute('c', o.c); b.setAttribute('q', o.q); b.instanceCount = 0; const m = new THREE.Mesh(b, mat); m.frustumCulled = false; g.add(m); L.push(o);
  }
  let last = -1e9, cur = 0, near = [];
  // at: tảng đang xem, eye: máy quay. Mỗi khung hình chỉ tính lại một phần danh sách để không bị giật
  function update(t, now, at, eye, main, force, size = 1, far = 0, F = 1) {
    mat.uniforms.sz.value = size; mat.uniforms.lim.value = far ? 1.2 : 0;      // nhìn từ hành tinh: tảng nào ở ngay cạnh máy quay thì không phóng to
    mat.uniforms.rt.value = now / 1000 % 36000; for (let j = force ? n : 500; j--; cur = (cur + 1) % n) beltAt(data, cur, t, v).toArray(P, cur * 3);
    if (force || now - last > 400) {
      last = now; const l = []; for (let i = 0; i < n; i++) { v.fromArray(P, i * 3); if (i === main || v.distanceToSquared(at) < (far ? 4 : 1.2) * F * F) { D[i] = i === main ? 0 : v.distanceToSquared(eye); l.push(i); } } near = l.sort((a, b) => D[a] - D[b]).slice(0, far || N);
      for (const o of L) o.ids.length = 0; near.forEach((i, j) => { const o = L[i % 4 * 2 + (!far && j < NH ? 0 : 1)], k = o.ids.push(i) - 1; o.q.array[k * 2] = (i === main ? .013 * z : rockSize(i, z)) * o.k; o.q.array[k * 2 + 1] = Math.abs(Math.sin(i * 12.9898) * 437.585) % 1; });
      for (const o of L) { o.b.instanceCount = o.ids.length; o.q.needsUpdate = true; }
    }
    for (const o of L) { o.ids.forEach((i, k) => beltAt(data, i, t, v).toArray(o.c.array, k * 3)); o.c.needsUpdate = true; }
  }
  return { g, update, get near() { return near; } };
}
// Vật thứ mấy đang ở gần điểm p nhất
export function beltNear(d, t, p, v) { let b = 0, bd = Infinity; for (let i = 0; i < d.length / 6; i++) { const q = beltAt(d, i, t, v).distanceToSquared(p); if (q < bd) { bd = q; b = i; } } return b; }
