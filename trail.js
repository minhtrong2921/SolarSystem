// Vệt chuyển động trên Bản đồ hệ: đoạn đường mỗi hành tinh vừa đi trong DAYS ngày qua, sáng ở đầu rồi mờ dần về đuôi.
// Mọi hành tinh dùng chung số ngày, nên vệt càng dài thì hành tinh đi càng nhanh.
const DAYS = 80, DAY = 864e5;
const VERT = `attribute vec3 way;attribute vec2 s;uniform vec2 res;uniform float w;varying vec2 v;
void main(){v=s;mat4 m=projectionMatrix*viewMatrix;vec4 c=m*vec4(position,1.),d=m*vec4(way,0.);
vec2 q=(d.xy*c.w-c.xy*d.w)*res;q/=max(length(q),1e-9);
c.xy+=vec2(-q.y,q.x)*s.x*w*mix(1.,.35,s.y)/res*c.w;gl_Position=c;}`;
const FRAG = `uniform vec3 col;uniform float k;varying vec2 v;
void main(){float f=max(0.,1.-v.y),e=1.-smoothstep(.45,1.,abs(v.x));gl_FragColor=vec4(mix(col,vec3(1.),.3*f*f),k*e*f*sqrt(f));}`;

// at(id, ms): vị trí trên bản đồ của hành tinh id lúc ms
export function makeTrail(THREE, scene, id, color, at, n) {
  const step = DAYS * DAY / n, N = n + 2, pos = new Float32Array(N * 6), tan = new Float32Array(N * 6), s = new Float32Array(N * 4), ix = [];
  for (let i = 0; i < N - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const g = new THREE.BufferGeometry(), attr = (k, d, c) => { const a = new THREE.BufferAttribute(d, c); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
  const all = [attr('position', pos, 3), attr('way', tan, 3), attr('s', s, 2)]; g.setIndex(ix);
  const u = { res: { value: new THREE.Vector2(1, 1) }, w: { value: 5 }, k: { value: 1 }, col: { value: new THREE.Color(color).convertLinearToSRGB() } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false; mesh.renderOrder = 1; scene.add(mesh);
  // Điểm trên vệt nằm ở các mốc giờ cố định và được nhớ lại, nên khi thời gian chạy chỉ phải tính thêm vài điểm mới
  const memo = new Map(), get = j => { let p = memo.get(j); if (!p) memo.set(j, p = at(id, j * step)); return p; };
  let last = NaN;
  return (head, time, on, k) => {
    mesh.visible = on; if (!on) return;
    u.k.value = k; u.res.value.set(innerWidth, innerHeight); if (time === last) return; last = time;
    if (memo.size > 6 * N) memo.clear();
    const j0 = Math.ceil(time / step) - 1, P = [head], T = [0];
    for (let i = 0; i <= n; i++) { P.push(get(j0 - i)); T.push((time - (j0 - i) * step) / (DAYS * DAY)); }
    for (let i = 0; i < N; i++) {
      const p = P[i], a = P[i < 2 ? 0 : i - 1], b = P[i < 1 ? 2 : Math.min(N - 1, i + 1)];      // đầu vệt lấy hướng từ hai điểm sau, vì điểm mốc gần nhất có thể trùng với hành tinh
      const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
      for (let e = 0; e < 2; e++) { const o = i * 6 + e * 3, q = i * 4 + e * 2; pos[o] = p.x; pos[o + 1] = p.y; pos[o + 2] = p.z; tan[o] = dx; tan[o + 1] = dy; tan[o + 2] = dz; s[q] = e ? 1 : -1; s[q + 1] = T[i]; }
    }
    for (const a of all) a.needsUpdate = true;
  };
}
