// Bóng địa hình và vân đất, dùng chung cho mọi nơi có mặt đất.
// 1. makeRelief: nắng thấp thì bóng đồi kéo dài hàng cây số, vượt xa tấm bóng quanh người của three.js. Chụp độ cao mặt đất từ trên xuống ở 6 cỡ lồng nhau, rồi từ mỗi điểm dò về phía Mặt Trời xem bị che tới góc nào.
//    Cỡ nào chỉ làm lại khi người đi đủ xa hoặc nắng đổi hướng, mỗi khung hình tối đa một cỡ
// 2. loadSoil: vân đất lặp lại nhiều cỡ (đá vụn, hố nhỏ, gợn). Bóng của từng hạt cũng được dò sẵn theo hướng nắng, lúc vẽ chỉ còn tra ảnh
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const E = [24, 96, 400, 2000, 11000, 66000], K = E.length;      // nửa cạnh mỗi cỡ (m)

// Dùng trong vật liệu. rS: R tan góc bị địa hình che, G 1/khoảng cách tới chỗ che, B phần trời thấy được, A như R nhưng tính cả đá. rH: độ cao mặt đất so với rY
// rC: tâm và 1/cạnh từng cỡ, rL: tan độ cao Mặt Trời, bán kính góc của nó, 0 là tắt, 1 là nơi không có không khí, 2 là có; rD: hướng ngang về phía Mặt Trời; rN: tâm, nửa cạnh của tấm bóng gần và sin độ cao Mặt Trời
export const RELIEF = `uniform sampler2DArray rS,rH;uniform vec3 rC[${K}];uniform vec3 rL;uniform vec2 rD;uniform vec4 rN;uniform float rY;
vec4 relS(vec2 p){vec4 a=vec4(-9.,0.,1.,-9.);if(rL.z>.5)for(int i=0;i<${K};i++){vec2 q=(p-rC[i].xy)*rC[i].z;float m=max(abs(q.x),abs(q.y));if(m<.488){a=textureLod(rS,vec3(q+.5,float(i)),0.);float b=smoothstep(.36,.48,m);if(b>0.&&i<${K - 1}){q=(p-rC[i+1].xy)*rC[i+1].z;a=mix(a,textureLod(rS,vec3(q+.5,float(i+1)),0.),b);}break;}}return a;}
float relH(vec2 p){float h=-1e4;for(int i=0;i<${K};i++){vec2 q=(p-rC[i].xy)*rC[i].z;if(max(abs(q.x),abs(q.y))<.488){h=textureLod(rH,vec3(q+.5,float(i)),0.).r+rY;break;}}return h;}
float relSun(float t){float w=max(rL.y,min(fwidth(t),.3)*.7);return smoothstep(-w,w,rL.x-t);}
`;
// Đèn đầu tiên là Mặt Trời: nhân thêm relK. Phần sáng của trời nhân relA
export const LIGHTS = THREE.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#if UNROLLED_LOOP_INDEX == 0\ndirectLight.color*=relK;\n#endif') + '\n#if defined( RE_IndirectDiffuse )\nirradiance*=relA;\n#endif\n';
// Đất đá khô không bóng: bỏ hẳn phần tính ánh phản chiếu cho nhẹ. MATTE đặt sau khai báo vật liệu, DULL đặt ngay trước LIGHTS
export const MATTE = `\n#if defined(REL)&&!defined(IO)&&!defined(FLO)&&!defined(ORT)\nvoid RE_Matte(const in IncidentLight l,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 c,const in PhysicalMaterial m,inout ReflectedLight r){r.directDiffuse+=saturate(dot(n,l.direction))*l.color*BRDF_Lambert(m.diffuseColor);}\n#endif\n`;
export const DULL = `\n#if defined(REL)&&!defined(IO)&&!defined(FLO)&&!defined(ORT)\n#undef RE_Direct\n#undef RE_IndirectSpecular\n#define RE_Direct RE_Matte\n#endif\n`;
// Cộng dồn từng cỡ vân từ to tới nhỏ. sg: độ dốc của đất, sl: phần được nắng, sm: sáng tối của đất, so: chỗ trũng khuất ánh trời. T là góc bị che (trung bình, bình phương): ở xa nhiều hạt chung một điểm ảnh thì lấy tỉ lệ hạt còn được nắng
export const SOIL = `uniform sampler2D s0,s1,h0,h1;uniform vec4 sz,sa;vec2 sg=vec2(0.);float sl=1.,sm=1.,so=1.;
void lay(sampler2D t,sampler2D h,vec2 p,float L,float a,float w,vec2 dx,vec2 dy){if(w*a<=.002)return;vec2 q=p/L,x=dx/L,y=dy/L;vec4 c=textureGrad(t,q,x,y);vec2 T=textureGrad(h,q,x,y).rg*vec2(a,a*a);
float e=rL.x-dot(sg,rD),d=sqrt(max(T.y-T.x*T.x,0.)+.0009+rL.y*rL.y);sl*=mix(1.,smoothstep(-1.5,1.5,(e-T.x)/d),w*step(.5,rL.z));vec3 n=vec3((c.xy-.50196)*2.,0.);n.z=sqrt(max(.06,1.-dot(n.xy,n.xy)));sg-=n.xy/n.z*a*w;sm*=mix(1.,c.w*2.,w);so*=mix(1.,clamp(.45+1.1*c.z,.4,1.25),min(a,1.)*w);}
`;

const QUAD = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const COMMON = `varying vec2 u;uniform sampler2DArray H,R;uniform vec3 C[${K}];uniform int k;uniform float tx[${K}];
float rock(vec2 q,int l){return l<3?textureLod(R,vec3(q,float(l)),0.).r:-1e4;}
`;
const once = { depthTest: false, depthWrite: false, blending: THREE.NoBlending }, flat = new THREE.Scene(), cam = new THREE.Camera(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; flat.add(quad);

/* ---------- Vân đất ---------- */
const AMP = { 'soil-regolith': .0337, 'soil-mars': .0213, 'soil-ice': .0177, 'far-crater': .0267, 'far-rock': .0283, 'far-frost': .0163 };      // biên độ cao so với bề rộng ô
const soils = {};
const load = name => soils[name] ||= (async () => {      // ảnh xám 2048: bốn góc là dốc x, dốc z, độ cao, sáng tối. Gộp thành một ảnh 4 kênh để mỗi lần tra chỉ đọc một lần
  const im = await new THREE.ImageLoader().loadAsync('textures/' + name + '.webp'), n = im.width / 2, v = document.createElement('canvas'); v.width = v.height = 2 * n; const g = v.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, 2 * n, 2 * n).data, out = new Uint8Array(n * n * 4), w = 2 * n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const o = (y * n + x) * 4, a = y * w + x; out[o] = d[a * 4]; out[o + 1] = d[(a + n) * 4]; out[o + 2] = d[(a + n * w) * 4]; out[o + 3] = d[(a + n * w + n) * 4]; }
  const t = new THREE.DataTexture(out, n, n, THREE.RGBAFormat); Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 6, needsUpdate: true });
  return { t, n, amp: AMP[name], L: new THREE.Vector2(), rt: new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4 }) };
})().catch(e => { delete soils[name]; throw e; });
export const loadSoil = (a, b, weak) => Promise.all([load('soil-' + a), load('far-' + b)]).then(v => { for (const s of v) { s.t.anisotropy = weak ? 2 : 6; s.rt.texture.anisotropy = weak ? 1 : 4; } return v; });
const comb = new THREE.ShaderMaterial({ ...once, vertexShader: QUAD, uniforms: { t: { value: null }, L: { value: new THREE.Vector2() }, a: { value: 0 }, n: { value: 1024 } }, fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 L;uniform float a,n;
  void main(){float h=textureLod(t,u,0.).z,T=-.05,d=1.8;for(int i=0;i<36;i++){T=max(T,(textureLod(t,u+L*d/n,clamp(log2(d*.12),0.,3.)).z-h)*a*n/d);d*=1.15;}gl_FragColor=vec4(T,T*T,0.,1.);}` });
export function sunSoil(gl, list, x, z) {     // dò lại bóng của hạt khi nắng xoay quá 0,4°, mỗi lần gọi một ảnh
  for (const s of list) {
    if (s.L.x * x + s.L.y * z > .99998) continue;
    s.L.set(x, z); const u = comb.uniforms, keep = gl.getRenderTarget(); u.t.value = s.t; u.L.value.set(x, z); u.a.value = s.amp; u.n.value = s.n; quad.material = comb; gl.setRenderTarget(s.rt); gl.render(flat, cam); gl.setRenderTarget(keep); return;
  }
}

/* ---------- Bóng địa hình ---------- */
export function makeRelief(gl, lite) {
  const N = lite ? 256 : 512, fl = gl.extensions.has('EXT_color_buffer_float') && gl.extensions.has('OES_texture_float_linear');
  const arr = (n, type, format, depth) => { const t = new THREE.WebGLArrayRenderTarget(N, N, n, { depthBuffer: depth }); Object.assign(t.texture, { type, format, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); return t; };
  const num = fl ? THREE.FloatType : THREE.HalfFloatType, H = arr(K, num, THREE.RedFormat, true), R = arr(3, num, THREE.RedFormat, true), A = arr(K, THREE.UnsignedByteType, THREE.RGBAFormat, false), S = arr(K, THREE.HalfFloatType, THREE.RGBAFormat, false);
  const C = E.map(e => new THREE.Vector3(1e9, 0, 1 / (2 * e))), tx = E.map(e => 2 * e / N);
  const u = { rS: { value: S.texture }, rH: { value: H.texture }, rC: { value: C }, rL: { value: new THREE.Vector3(0, .005, 0) }, rD: { value: new THREE.Vector2(1, 0) }, rN: { value: new THREE.Vector4(0, 0, 0, 1) }, rY: { value: 0 } };
  // Chụp độ cao: dùng lại lưới đang vẽ, cong theo mặt hành tinh và hạ phần nằm dưới mảng chi tiết y như vật liệu đất
  const box = { value: new THREE.Vector4() };
  const tall = (air, cv, low) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.NoBlending, uniforms: { box, rY: u.rY, pc: air.pc, hq: air.hq, cv: { value: cv }, low: { value: low } },
    vertexShader: 'uniform vec4 box;uniform vec3 pc;uniform vec2 hq;uniform float cv,low,rY;varying float y;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec3 w=(modelMatrix*p).xyz;if(cv>0.){vec2 q=w.xz-pc.xz;float d=dot(q,q)*cv;if(low>0.){vec2 m=abs(w.xz-hq);d+=3.*(1.-smoothstep(145.,160.,max(m.x,m.y)));}w.y-=d;}y=w.y-rY;gl_Position=vec4((w.xz-box.xy)*box.z,clamp(-y*box.w,-.999,.999),1.);}',
    fragmentShader: 'varying float y;void main(){gl_FragColor=vec4(y,0.,0.,1.);}' });
  const floor = () => { const m = new THREE.Mesh(quad.geometry, new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, blending: THREE.NoBlending, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(-1e4,0.,0.,1.);}' })); m.frustumCulled = false; m.renderOrder = -9; return m; };
  const land = new THREE.Scene(), rocks = new THREE.Scene(); for (const s of [land, rocks]) { s.matrixWorldAutoUpdate = false; s.add(floor()); }
  let cur = null, src = [];
  const twin = (o, m, to) => { const p = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, m, 0) : new THREE.Mesh(o.geometry, m); if (o.isInstancedMesh) p.instanceMatrix = o.instanceMatrix; p.matrixAutoUpdate = false; p.matrixWorld = o.matrixWorld; p.frustumCulled = false; to.add(p); src.push([o, p]); };
  const pass = (f, more) => new THREE.ShaderMaterial({ ...once, vertexShader: QUAD, uniforms: { H: { value: H.texture }, R: { value: R.texture }, C: { value: C }, k: { value: 0 }, tx: { value: tx }, ...more }, fragmentShader: COMMON + f });
  // Phần trời thấy được từ mỗi điểm: chân đá, lòng hố tối hơn chỗ trống
  const open = pass('void main(){float y=textureLod(H,vec3(u,float(k)),0.).r,a=0.;for(int i=0;i<8;i++){float f=(float(i)+.5)*.7853982,T=0.,e=1.2;vec2 d=vec2(cos(f),sin(f));for(int j=0;j<6;j++){vec2 q=u+d*e*' + (1 / N).toFixed(8) + ';T=max(T,(max(textureLod(H,vec3(q,float(k)),0.).r,rock(q,k))-y)/(e*tx[k]));e*=1.75;}a+=1./(1.+T*T);}gl_FragColor=vec4(a*.125);}');
  // Dò về phía Mặt Trời, bước dài dần, ra khỏi cỡ này thì sang cỡ thô hơn
  const seek = pass(`uniform sampler2DArray A;uniform vec2 L;
    void main(){int l=k;vec2 p=C[k].xy+(u-.5)/C[k].z;float y=textureLod(H,vec3(u,float(k)),0.).r+.02*tx[k],T=-9.,B=-9.,D=0.,d=1.4*tx[k];
    for(int i=0;i<${lite ? 70 : 100};i++){vec2 w=p+L*d,q=(w-C[l].xy)*C[l].z;if(max(abs(q.x),abs(q.y))>.497){l++;if(l>=${K})break;q=(w-C[l].xy)*C[l].z;}
      q+=.5;float t=(textureLod(H,vec3(q,float(l)),0.).r-y)/d;if(t>T){T=t;D=1./d;}if(l<3)B=max(B,(rock(q,l)-y)/d);d+=max(d*${lite ? '.22' : '.15'},tx[l]*.9);}
    float a=textureLod(A,vec3(u,float(k)),0.).r;if(k<${K - 1}){vec2 q=(p-C[k+1].xy)*C[k+1].z+.5;a*=mix(1.,textureLod(A,vec3(q,float(k+1)),0.).r,.8);}
    gl_FragColor=vec4(T,D,a,max(T,B));}`, { A: { value: A.texture }, L: { value: new THREE.Vector2(1, 0) } });
  const draw = (m, to, k) => { m.uniforms.k.value = k; quad.material = m; gl.setRenderTarget(to, k); gl.render(flat, cam); };
  const old = Array(K).fill(true), sun = E.map(() => new THREE.Vector2()); let turn = 0;
  function shoot(k, x, z) {
    const q = 8 * tx[k]; C[k].x = Math.round(x / q) * q; C[k].y = Math.round(z / q) * q; box.value.set(C[k].x, C[k].y, 1 / E[k], 1 / (E[k] * .5 + 400));
    for (const [o, p] of src) { o.updateWorldMatrix(true, false); if (o.isInstancedMesh) { p.count = o.count; p.visible = o.count > 0; } }
    gl.setRenderTarget(H, k); gl.clearDepth(); gl.render(land, cam); if (k < 3) { gl.setRenderTarget(R, k); gl.clearDepth(); gl.render(rocks, cam); }
    draw(open, A, k); old[k] = false;
  }
  return {
    u, off() { u.rL.value.z = 0; cur = null; },
    // Báo mặt đất đã đổi: từ cỡ a tới cỡ b
    stale(a = 0, b = K - 1) { for (let k = a; k <= b; k++) old[k] = true; },
    // T: mặt đất đang dùng, me: chỗ đứng, s: hướng nắng, ang: bán kính góc của Mặt Trời (radian), sky: trời có khí quyển, nên phía gần Mặt Trời sáng hơn
    update(T, me, s, ang, cv, air, sky) {
      const l = Math.hypot(s[0], s[2]) || 1e-6, dx = s[0] / l, dz = s[2] / l; let all = false;
      if (T !== cur) {
        cur = T; src = []; for (const g of [land, rocks]) for (const o of g.children.slice(1)) g.remove(o); const a = tall(air, cv, 1), b = tall(air, cv, 0), c = tall(air, 0, 0);
        T.far.mesh.traverse(o => o.isMesh && twin(o, a, land)); for (const p of T.near) twin(p.mesh, b, land); T.rock.mesh.traverse(o => o.isInstancedMesh && twin(o, c, rocks)); old.fill(true); all = true; u.rY.value = me.y;
      }
      u.rL.value.set(s[1] / l, Math.max(ang, .002), sky ? 2 : 1); u.rD.value.set(dx, dz); const keep = gl.getRenderTarget(), auto = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false;
      const moved = k => old[k] || Math.hypot(me.x - C[k].x, me.z - C[k].y) > E[k] * .15, bent = k => sun[k].x * dx + sun[k].y * dz < .999997, look = k => { sun[k].set(dx, dz); seek.uniforms.L.value.set(dx, dz); draw(seek, S, k); };      // nắng xoay quá 0,14° thì dò lại
      if (all) { for (let k = K - 1; k >= 0; k--) shoot(k, me.x, me.z); for (let k = K - 1; k >= 0; k--) look(k); }      // lần đầu: chụp đủ các cỡ rồi mới dò
      else for (let i = 0; i < K; i++) { const k = (turn + i) % K, m = moved(k); if (!m && !bent(k)) continue; if (m) shoot(k, me.x, me.z); look(k); turn = k + 1; break; }
      gl.setRenderTarget(keep); gl.shadowMap.autoUpdate = auto;
    }
  };
}
