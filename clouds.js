// Biển mây của hành tinh khí: dò tia (raymarching) qua một lớp mây 3D, vẽ ở độ phân giải thấp rồi phóng lên màn hình.
// Đơn vị trong shader là km, mắt người xem ở gốc toạ độ, y hướng lên.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const N = 64;
// Nhiễu 3D lặp được. R: khối mây lớn, G: cụm bông tròn (Worley đảo)
export function noiseTexture() {
  const hash = (x, y, z, s) => { let h = (x * 374761393 + y * 668265263 + z * 1440662683 + s * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const lattice = (p, s) => { const a = new Float32Array(p ** 3); for (let i = 0; i < a.length; i++) a[i] = hash(i % p, (i / p | 0) % p, i / p / p | 0, s); return a; };
  const value = [[4, .55], [8, .29], [16, .16]].map(([p, w]) => [p, w, lattice(p, p)]);
  const cells = [[6, .65], [13, .35]].map(([p, w]) => [p, w, lattice(p, 101), lattice(p, 102), lattice(p, 103)]);
  const data = new Uint8Array(N ** 3 * 2), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, o += 2) {
    let r = 0, g = 0;
    for (const [p, w, a] of value) {
      const X = x / N * p, Y = y / N * p, Z = z / N * p, i = X | 0, j = Y | 0, k = Z | 0, u = ease(X - i), v = ease(Y - j), t = ease(Z - k);
      const at = (l, m, n) => a[l % p + (m % p) * p + (n % p) * p * p], row = (m, n) => mix(at(i, m, n), at(i + 1, m, n), u);
      r += w * mix(mix(row(j, k), row(j + 1, k), v), mix(row(j, k + 1), row(j + 1, k + 1), v), t);
    }
    for (const [p, w, a, b, c] of cells) {
      const X = x / N * p, Y = y / N * p, Z = z / N * p, i = X | 0, j = Y | 0, k = Z | 0; let best = 9;
      for (let n = k - 1; n < k + 2; n++) for (let m = j - 1; m < j + 2; m++) for (let l = i - 1; l < i + 2; l++) {
        const q = (l + p) % p + ((m + p) % p) * p + ((n + p) % p) * p * p, dx = l + a[q] - X, dy = m + b[q] - Y, dz = n + c[q] - Z, d = dx * dx + dy * dy + dz * dz;
        if (d < best) best = d;
      }
      g += w * (1 - Math.min(1, Math.sqrt(best)));
    }
    data[o] = r * 255; data[o + 1] = g * 255;
  }
  const t = new THREE.Data3DTexture(data, N, N, N);
  t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}

const VERT = `varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const MARCH = `precision highp sampler3D;
uniform sampler3D noise;uniform vec3 fwd,right,up,L,lo,hi,top,sunC,ambC,fog;uniform vec2 wind;uniform float band;varying vec2 u;
const float TOP=1.3,BOT=-3.6;
float shape(vec3 p){vec3 q=p+vec3(wind.x,0.,wind.y);q.x*=.62;
  return (textureLod(noise,q*.034,0.).r-.5)*3.3+(textureLod(noise,q*.0093+.37,0.).r-.5)*2.6-(p.y+1.5)*.8-1.3*smoothstep(3.4,.6,length(p));}
float dens(vec3 p){float d=shape(p);if(d<-.75)return d;vec3 q=p+vec3(wind.x*1.12,0.,wind.y);
  return d+(textureLod(noise,q*.13,0.).g-.42)*1.15+(textureLod(noise,q*.41,0.).g-.42)*.42;}
void main(){
  vec2 s=u*2.-1.;vec3 v=normalize(fwd+right*s.x+up*s.y);
  float far=v.y>.0001?min(TOP/v.y,130.):v.y<-.0001?min(BOT/v.y,130.):130.;
  float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float t=.3,st=.13;t+=st*dither;vec3 col=vec3(0.);float T=1.,c=dot(v,L);
  float glow=.8+.9*pow(max(c,0.),8.);
  for(int i=0;i<84;i++){
    if(t>far||T<.015)break;
    vec3 p=v*t;float d=dens(p);
    if(d>0.){
      float a=1.-exp(-min(d*2.6,3.)*st*1.7);
      float s1=max(dens(p+L*.35),0.),s2=max(shape(p+L*1.2),0.),sh=exp(-(s1*1.1+s2*1.2));
      vec3 q=p+vec3(wind.x,0.,wind.y);
      float b=.5+.5*sin(q.z*.17+5.*(textureLod(noise,vec3(q.x*.004,.3,q.z*.011),0.).r-.5)*2.);
      float h=clamp((p.y+2.6)/2.9,0.,1.);
      vec3 alb=mix(mix(hi,lo,b*band),top,h*h*.65);
      vec3 k=alb*(sunC*sh*glow+ambC*(.35+.65*h)*(1.-.45*min(d,1.)));
      k=mix(k,fog,1.-exp(-t*.021));
      col+=T*a*k;T*=1.-a;
    }
    st=.13+t*.042;if(d<-.75)st*=1.5;t+=st;
  }
  float under=smoothstep(.004,-.025,v.y);col+=T*under*fog;T*=1.-under;
  gl_FragColor=vec4(col,1.-T);
}`;
const COPY = `uniform sampler2D map;uniform vec2 px;varying vec2 u;void main(){
  vec4 c=texture2D(map,u)*.25;for(int i=-1;i<2;i+=2){c+=(texture2D(map,u+vec2(i,0)*px)+texture2D(map,u+vec2(0,i)*px))*.125;for(int j=-1;j<2;j+=2)c+=texture2D(map,u+vec2(i,j)*px)*.0625;}
  c.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.*c.a;gl_FragColor=c;}`;

export function cloudDeck() {
  const V3 = () => ({ value: new THREE.Vector3() }), Col = () => ({ value: new THREE.Color() });
  const rt = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false }), eye = new THREE.Camera();
  const march = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: VERT, fragmentShader: MARCH,
    uniforms: { noise: { value: noiseTexture() }, fwd: V3(), right: V3(), up: V3(), L: V3(), lo: Col(), hi: Col(), top: Col(), sunC: Col(), ambC: Col(), fog: Col(), wind: { value: new THREE.Vector2() }, band: { value: 1 } }
  });
  const copy = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: VERT, fragmentShader: COPY, uniforms: { map: { value: rt.texture }, px: { value: new THREE.Vector2() } }
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), march), scene = new THREE.Scene(), size = new THREE.Vector2();
  quad.frustumCulled = false; scene.add(quad);
  return {
    u: march.uniforms,
    draw(gl, cam) {
      gl.getDrawingBufferSize(size); const k = Math.min(.5, 900 / Math.max(size.x, size.y)), w = Math.max(2, Math.round(size.x * k)), h = Math.max(2, Math.round(size.y * k));
      if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); copy.uniforms.px.value.set(1 / w, 1 / h); }
      const u = march.uniforms, t = Math.tan(cam.fov * Math.PI / 360);
      cam.matrixWorld.extractBasis(u.right.value, u.up.value, u.fwd.value); u.fwd.value.negate(); u.right.value.multiplyScalar(t * cam.aspect); u.up.value.multiplyScalar(t);
      quad.material = march; gl.setRenderTarget(rt); gl.render(scene, eye);
      quad.material = copy; gl.setRenderTarget(null); gl.render(scene, eye);
    }
  };
}
