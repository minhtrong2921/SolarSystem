// Đá ở xa: chia mặt đất thành ô, đi tới đâu rải thêm tới đó, ô ở lại quá xa thì bỏ. Vị trí, cỡ và hướng từng viên giống hệt đá ở gần (cùng hàm spawn) nên lúc đi tới không thấy đổi chỗ.
// Viên càng to thì thấy càng xa, tới khi nó chỉ còn cỡ một điểm ảnh.
const CURVE = 'uniform float cv;uniform vec3 pc;', EDGE = 'float edge(vec4 c,float d,float e){return d<=c.z?0.:c.w<0.?step(d,-c.w):1.-smoothstep(c.w*.8,c.w,e);}\n';
/* Bóng đá đổ trên mặt đất, chiếu phẳng theo hướng nắng: bản đồ bóng chỉ phủ quanh người 70 m. Màu của từng viên mang [độ dốc x, độ dốc z, tâm đá cao hơn đất bao nhiêu].
   cut: [x, z, bán kính trong, bán kính ngoài], ngoài khoảng đó thì không vẽ; bán kính ngoài âm: cắt hẳn thay vì nhỏ dần, vì đã có lớp khác vẽ tiếp.
   flat: thay vì làm tối đi dark lần thì hạ xuống đúng độ sáng của đất khuất nắng (airU.shA, shP, shD), nên chỗ vốn đã khuất nắng không bị tối thêm */
export function shadowMat(THREE, airU, cv, dark, sun, cut, flat) {
  return new THREE.ShaderMaterial({ ...(flat ? { blending: THREE.CustomBlending, blendEquation: THREE.MinEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, defines: { FLAT: 1 } } : { blending: THREE.MultiplyBlending }), transparent: false, depthWrite: false, side: THREE.FrontSide,
    uniforms: { ...airU, cv: { value: cv }, dark: { value: dark }, sd: sun, cut: cut || { value: new THREE.Vector4(0, 0, -1, 1e9) } },
    vertexShader: CURVE + EDGE + `uniform vec3 sd;uniform vec4 cut;uniform float sv,fk;varying float a;
#ifdef FLAT
uniform vec3 shA,shP,shD;varying vec3 dk;
#endif
void main(){vec3 c=instanceMatrix[3].xyz,p=(instanceMatrix*vec4(position,1.)).xyz,g=instanceColor;float d=distance(c.xz,cut.xy),e=length(c.xz-pc.xz);
float k=edge(cut,d,e);p=c+(p-c)*k;float gy=c.y-g.z,h=max(p.y-gy-dot(g.xy,p.xz-c.xz),0.),q=max(sd.y-dot(g.xy,sd.xz),.09);p-=sd*h/q;p.y=gy+dot(g.xy,p.xz-c.xz)+.012;
vec2 w=p.xz-pc.xz;p.y-=dot(w,w)*cv;vec3 n=normalize(vec3(-g.x,1.,-g.y));a=smoothstep(.0,.08,dot(n,sd))*mix(sv,1.,smoothstep(70.,350.,e))*exp(-e*fk);
#ifdef FLAT
dk=shA+shP*max(dot(n,shD),0.);
#endif
vec4 v=viewMatrix*vec4(p,1.);v.xyz*=.995;gl_Position=projectionMatrix*v;if(k<=0.||a<.02)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: flat ? 'varying float a;varying vec3 dk;void main(){vec3 k=dk;\n#ifdef TONE_MAPPING\nk=toneMapping(k);\n#endif\ngl_FragColor=vec4(mix(vec3(1.),pow(max(k,0.),vec3(.4167))*1.055-.055,a),1.);}' : 'uniform float dark;varying float a;void main(){gl_FragColor=vec4(vec3(mix(1.,dark,a)),1.);}' });
}
// mat: vật liệu của đá ở gần; thêm phần ẩn viên đang được lớp gần vẽ, thu nhỏ dần ở rìa, và mặt đất cong
export function farMat(THREE, mat, cv, cut) {
  const f = mat.onBeforeCompile; mat.onBeforeCompile = s => {
    f(s); s.uniforms.cut = cut; s.uniforms.fv = { value: cv }; s.vertexShader = 'uniform vec4 cut;uniform float fv;\n' + EDGE + s.vertexShader.replace('#include <project_vertex>', `vec3 rc=instanceMatrix[3].xyz;float re=length(rc.xz-pc.xz),rk=edge(cut,distance(rc.xz,cut.xy),re);vec4 mvPosition=instanceMatrix*vec4(transformed,1.);mvPosition.xyz=rc+(mvPosition.xyz-rc)*rk;mvPosition.y-=re*re*fv;wp=mvPosition.xyz;
mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;if(rk<=0.)gl_Position=vec4(2.,2.,2.,1.);`);
  }; mat.customProgramCacheKey = () => 'rockfar'; return mat;
}
/* bands: [{ o: cỡ đá, u: khoảng cỡ, r0, reach: vẽ từ đâu tới đâu (m), W: cạnh ô, geos: khối theo mẫu, low: khối đơn giản để đổ bóng, mat, sh: vật liệu bóng, bx: xa hơn chừng này thì bỏ bóng, tint }]; spawn(o, i, j, u): viên đá ở ô i, j */
export function makeFar(THREE, root, bands, spawn, cv) {
  const S = new THREE.Vector3(), all = []; let q = [], qx = NaN, qz = NaN, job = null, first = true;
  for (const b of bands) { b.n = Math.max(1, Math.round(b.W / b.o.cell)); b.W = b.n * b.o.cell; b.got = new Map(); }
  const far = (b, i, j, x, z) => { const u = Math.abs((i + .5) * b.W - x), v = Math.abs((j + .5) * b.W - z), h = b.W / 2; return [Math.hypot(Math.max(0, u - h), Math.max(0, v - h)), Math.hypot(u + h, v + h)]; };      // từ người tới điểm gần nhất và xa nhất của ô
  function* plant(b, a, c) {
    const { o, n, geos } = b, G = geos.map(() => [[], []]), sm = [], sl = []; let lo = 1e9, hi = -1e9, k = 0;
    for (let i = a * n; i < a * n + n; i++) for (let j = c * n; j < c * n + n; j++) {
      if ((++k & 63) === 0) yield; const v = spawn(o, i, j, b.u); if (!v) continue; const g = G[(v.k || 0) % geos.length]; for (let e = 0; e < 16; e++) g[0].push(v.m[e]); g[1].push(v.c[0] * b.tint[0], v.c[1] * b.tint[1], v.c[2] * b.tint[2]); if (b.sh) { for (let e = 0; e < 16; e++) sm.push(v.m[e]); sl.push(...v.g); } lo = Math.min(lo, v.y); hi = Math.max(hi, v.y);
    }
    const out = [], drop = b.reach * b.reach * cv, ctr = new THREE.Vector3((a + .5) * b.W, (lo + hi - drop) / 2, (c + .5) * b.W), sph = new THREE.Sphere(ctr, Math.hypot(b.W * .71, (hi - lo + drop) / 2) + 4);
    const mk = (geo, mat, m, col, ro) => { const e = new THREE.InstancedMesh(geo, mat, 0); e.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(m), 16); e.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(col), 3); e.count = m.length / 16; e.boundingSphere = sph; e.renderOrder = ro; root.add(e); out.push(e); };
    G.forEach(([m, col], t) => { if (m.length) mk(geos[t], b.mat, m, col, 1); }); if (sm.length) { mk(b.low, b.sh, sm, sl, .5); if (far(b, a, c, qx, qz)[0] > b.bx) out.at(-1).visible = false; }
    b.got.set(a + ',' + c, out);
  }
  function follow(x, z) {
    if (!(Math.hypot(x - qx, z - qz) < 5)) {
      qx = x; qz = z; q = []; for (const b of bands) { const n = Math.ceil(b.reach / b.W) + 1, pad = b.o.step + 6, a0 = Math.floor(x / b.W), c0 = Math.floor(z / b.W), seen = ([p, r]) => p < b.reach + pad && r > b.r0 - pad;
        for (let a = a0 - n; a <= a0 + n; a++) for (let c = c0 - n; c <= c0 + n; c++) { const d = far(b, a, c, x, z); if (seen(d) && !b.got.has(a + ',' + c)) q.push([Math.max(d[0], b.r0) / b.reach, b, a, c]); }
        for (const [k, m] of b.got) { const [a, c] = k.split(',').map(Number), d = far(b, a, c, x, z), on = seen(d); for (const e of m) e.visible = on && !(e.material === b.sh && d[0] > b.bx); if (d[0] > b.reach * 1.2 + b.W) { for (const e of m) { root.remove(e); e.dispose(); } b.got.delete(k); } } }
      q.sort((a, b) => b[0] - a[0]);
    }
    const t = performance.now(), lim = first ? 350 : 2.5;      // lúc vừa hạ cánh thì rải nhiều một lượt, sau đó mỗi khung hình một ít
    while (performance.now() - t < lim) { if (!job) { let e = q.pop(); while (e && e[1].got.has(e[2] + ',' + e[3])) e = q.pop(); if (!e) break; job = plant(...e.slice(1)); } if (job.next().done) job = null; } first = false;
  }
  return { follow, bands, get left() { return q.length + (job ? 1 : 0); }, dispose() { for (const b of bands) { b.mat.dispose(); b.sh?.dispose(); b.low.dispose(); for (const g of b.geos) g.dispose(); for (const m of b.got.values()) for (const e of m) e.dispose(); } } };
}
