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
// Màu sương ở xa: nơi có bảng tán xạ thì lấy đúng màu chân trời ở hướng đó, để mây hòa vào trời
const FAR = `/*TROI*/uniform vec3 fogC,Ls;uniform float fs;vec3 fog;void far0(vec3 v){fog=fogC;if(fs>.5)fog=filmA(airT(normalize(vec3(v.x,.0015,v.z)),Ls,1.));}
`;
const MARCH = `precision highp sampler3D;
` + FAR + `uniform sampler3D noise;uniform vec3 fwd,right,up,L,lo,hi,top,sunC,ambC;uniform vec2 wind;uniform float band;varying vec2 u;
const float TOP=1.3,BOT=-3.6;
float shape(vec3 p){vec3 q=p+vec3(wind.x,0.,wind.y);q.x*=.62;
  return (textureLod(noise,q*.034,0.).r-.5)*3.3+(textureLod(noise,q*.0093+.37,0.).r-.5)*2.6-(p.y+1.5)*.8-1.3*smoothstep(3.4,.6,length(p));}
float dens(vec3 p){float d=shape(p);if(d<-.75)return d;vec3 q=p+vec3(wind.x*1.12,0.,wind.y);
  return d+(textureLod(noise,q*.13,0.).g-.42)*1.15+(textureLod(noise,q*.41,0.).g-.42)*.42;}
void main(){
  vec2 s=u*2.-1.;vec3 v=normalize(fwd+right*s.x+up*s.y);far0(v);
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
// Mây hành tinh khí: hình mây từ ảnh tàu Juno, Cassini và Voyager 2, màu theo ảnh chụp, các cụm mây phồng dựng bằng Blender (dt: chiều cao cụm mây, st: ánh sáng trời lọt vào khe, do Cycles tính)
// amp: chênh cao của khối mây lớn (km), dk: màu chỗ sẫm, tint: chỉnh màu chung, haze: độ dày sương mù
const LOOK = {
  jupiter: { amp: 7, dk: [.46, .33, .22], tint: [1.05, .99, .92], haze: .0058 },
  saturn: { amp: 5, dk: [.46, .36, .24], tint: [.8, .78, .8], haze: .0085 },
  uranus: { amp: 3, dk: [.22, .44, .5], tint: [.86, .9, .92], haze: .012 },
  neptune: { amp: 4, dk: [.13, .26, .56], tint: [1.4, 1.22, 1.08], haze: .008 }
};
const DECK = `uniform sampler2D fm,dt;uniform float amp;const float TOP=-6.,BOT=-19.,P=150.;
float surf(vec2 q,float l){float s=clamp((textureLod(fm,q,max(l,3.5)).a+.1)/1.15,0.,1.);return -11.6-amp+amp*s*s*(3.-2.*s)+textureLod(dt,q,l+1.).r*DR;}`;
// Bóng nắng trên mặt mây: dò từ mỗi điểm về phía Mặt Trời. Mỗi khung hình chỉ tính một dải của ảnh
const SUN = DECK + `uniform vec3 L;varying vec2 u;void main(){
  float z=surf(u,0.)+.06,l=max(length(L.xz),.05);vec2 d=L.xz/l;float k=L.y/l,o=1.,b=0.,r=.16;
  for(int i=0;i<26;i++){float h=surf(u+d*r/P,log2(1.+r*2.)),e=h-z-r*k;o=min(o,.5-e/(.12+r*.11));b=max(b,e);r*=1.22;if(r>34.)break;}
  gl_FragColor=vec4(smoothstep(0.,1.,o),exp(-max(b,0.)*.55),0.,1.);}`;
const PHOTO = `precision highp sampler3D;
uniform sampler3D noise;` + DECK + FAR + `uniform sampler2D st,lm;uniform vec3 fwd,right,up,L,sunC,ambC,dk,tint;uniform vec2 wind;uniform float pix,haze;varying vec2 u;
vec2 uvw(vec3 p){return (p.xz+wind)/P+vec2(.31,.12);}
void main(){
  vec2 s=u*2.-1.;vec3 v=normalize(fwd+right*s.x+up*s.y),col=vec3(0.);far0(v);float T=1.;
  float t=v.y<-.0004?TOP/v.y:1e5,far=min(v.y<-.0004?BOT/v.y:0.,520.),c=dot(v,L);
  float dither=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),pt=t,d=0.,fz=0.;bool hit=false;
  for(int i=0;i<90;i++){if(t>far)break;vec3 p=v*t;d=p.y-surf(uvw(p),log2(max(1.,t*pix*2048./P)));if(d<0.){hit=true;break;}pt=t;float dt1=max(d*.62,.03+t*.0035);fz+=max(0.,1.-d/(.3+t*.004))*dt1;t+=dt1;}
  if(hit){
    for(int k=0;k<5;k++){float m=.5*(pt+t);vec3 p=v*m;if(p.y<surf(uvw(p),log2(max(1.,m*pix*2048./P))))t=m;else pt=m;}
    vec3 p=v*t;vec2 q=uvw(p);float l=log2(max(1.,t*pix*2048./P)),e=max(.075,t*pix*1.2),h0=surf(q,l);
    vec2 g=vec2(surf(q+vec2(e/P,0.),l)-surf(q-vec2(e/P,0.),l),surf(q+vec2(0.,e/P),l)-surf(q-vec2(0.,e/P),l))/(2.*e);float e2=.42+e;
    vec2 g2=vec2(surf(q+vec2(e2/P,0.),l+1.5)-surf(q-vec2(e2/P,0.),l+1.5),surf(q+vec2(0.,e2/P),l+1.5)-surf(q-vec2(0.,e2/P),l+1.5))/(2.*e2);g=mix(g2,g,.42);vec3 n=normalize(vec3(-g.x,1.,-g.y));
    vec3 w=p+vec3(wind.x*1.04,0.,wind.y);float f=(textureLod(noise,w*.31,0.).g-.42)*smoothstep(90.,20.,t)+(textureLod(noise,w*.9,0.).g-.42)*.7*smoothstep(35.,9.,t);
    vec2 z=textureLod(lm,q,max(0.,l-1.)).rg;float sky=textureLod(st,q,max(0.,l-1.)).r,nl=dot(n,L);
    vec3 alb=mix(textureLod(fm,q,max(l,1.)).rgb,textureLod(fm,q,max(l,4.5)).rgb,.45);alb*=alb;alb=mix(alb,dk,.38*smoothstep(.34,.1,alb.g));float y=dot(alb,vec3(.3,.59,.11)),h=clamp((h0+11.6+amp)/(amp+2.),0.,1.);alb=max(mix(vec3(y),alb,.82),0.)*tint*mix(1.45,1.2,h)+.035;
    alb*=mix(.58,1.08,smoothstep(-1.1,1.,textureLod(dt,q,l+1.).r*DR-2.1))*mix(1.,.74,smoothstep(.25,.9,L.y));float wrap=clamp((nl+.6)/1.6,0.,1.),edge=pow(1.-max(dot(n,-v),0.),3.);
    vec3 lit=sunC*(z.x*wrap*1.05*mix(.5,1.,smoothstep(.45,.8,sky))+z.y*.3+edge*z.x*(.12+.5*pow(max(c,0.),5.)));
    vec3 k=alb*(lit*(1.+f*.35)+ambC*(.25+1.05*sky*sky)*(.7+.3*n.y));
    k+=alb*alb*sunC*z.y*(1.-sky)*.35;                       // nắng tán qua lại trong khe, ngả theo màu mây
    vec3 mist=fog*.62+sunC*(.03+.05*z.y);k=mix(k,mist,.55*pow(1.-h,2.)*(1.-exp(-t*.06)));k=mix(k,mix(k,fog,.4)+sunC*.05*z.x,1.-exp(-fz*.55));
    float a=1.-exp(-t*haze);col=mix(k,fog,a);T=0.;
  }
  float under=smoothstep(.002,-.014,v.y);col+=T*under*fog;T*=1.-under;
  gl_FragColor=vec4(col,1.-T);
}`;
// Mây chảy theo xoáy: hướng gió chạy dọc theo sườn mây (vuông góc với độ dốc). Hai bản lệch pha thay nhau hiện, nên chảy mãi mà ảnh không bị kéo nát. Ra một ảnh: màu + độ cao
const FLOW = `uniform sampler2D cm,hm;uniform float t;varying vec2 u;
vec4 at(vec2 q){return vec4(texture2D(cm,q).rgb,texture2D(hm,q).r);}
float h(vec2 q){return textureLod(hm,q,5.).r;}
void main(){float e=.022;vec2 g=vec2(h(u+vec2(e,0.))-h(u-vec2(e,0.)),h(u+vec2(0.,e))-h(u-vec2(0.,e))),v=vec2(g.y,-g.x);v*=.034/max(length(v),.16);
  float a=fract(t),b=fract(t+.5);gl_FragColor=mix(at(u-v*(a-.5)),at(u-v*(b-.5)),abs(1.-2.*a));}`;
const DETAIL = 6;                             // km: chiều cao ứng với điểm trắng nhất trong ảnh *-may-cum.webp
const COPY = `uniform sampler2D map;uniform vec2 px;varying vec2 u;void main(){
  vec4 c=texture2D(map,u)*.25;for(int i=-1;i<2;i+=2){c+=(texture2D(map,u+vec2(i,0)*px)+texture2D(map,u+vec2(0,i)*px))*.125;for(int j=-1;j<2;j+=2)c+=texture2D(map,u+vec2(i,j)*px)*.0625;}
  c.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.*c.a;gl_FragColor=c;}`;

export function cloudDeck(skyf, sk) {
  const V3 = () => ({ value: new THREE.Vector3() }), Col = () => ({ value: new THREE.Color() });
  const rt = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false }), eye = new THREE.Camera();
  const march = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: VERT, fragmentShader: MARCH.replace('/*TROI*/', skyf),
    uniforms: { noise: { value: noiseTexture() }, fwd: V3(), right: V3(), up: V3(), L: V3(), lo: Col(), hi: Col(), top: Col(), sunC: Col(), ambC: Col(), fogC: Col(), Ls: V3(), fs: { value: 0 }, ...sk, wind: { value: new THREE.Vector2() }, band: { value: 1 }, pix: { value: .001 }, amp: { value: 7 }, haze: { value: .006 }, dk: V3(), tint: V3(), cm: { value: null }, hm: { value: null }, fm: { value: null }, dt: { value: null }, st: { value: null }, lm: { value: null }, t: { value: 0 } }
  });
  const defines = { DR: DETAIL.toFixed(3) }, sun = new THREE.ShaderMaterial({ defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: VERT, fragmentShader: SUN, uniforms: march.uniforms }); let lrt = null, strip = 0;
  const photo = new THREE.ShaderMaterial({ defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: VERT, fragmentShader: PHOTO.replace('/*TROI*/', skyf), uniforms: march.uniforms });      // chung thông số với mây thường
  const flow = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: VERT, fragmentShader: FLOW, uniforms: march.uniforms }); let frt = null;
  const copy = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: VERT, fragmentShader: COPY, uniforms: { map: { value: rt.texture }, px: { value: new THREE.Vector2() } }
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), march), scene = new THREE.Scene(), size = new THREE.Vector2();
  quad.frustumCulled = false; scene.add(quad);
  const sets = {}; let cur = null; const lastL = new THREE.Vector3(9, 9, 9);
  return {
    u: march.uniforms,
    // Tải ảnh mây một lần, chỉ khi tới hành tinh đó (id trong LOOK). Tải hỏng thì vẫn vẽ mây mô phỏng
    load(id) {
      const u = march.uniforms, use = m => { const k = LOOK[id]; cur = id; [u.cm.value, u.hm.value, u.dt.value, u.st.value] = m; u.amp.value = k.amp; u.haze.value = k.haze; u.dk.value.set(...k.dk); u.tint.value.set(...k.tint); lastL.set(9, 9, 9); };
      const tx = new THREE.TextureLoader(), get = f => tx.loadAsync('textures/' + f).then(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; });
      return (sets[id] ||= Promise.all(['.jpg', '-cao.jpg', '-cum.webp', '-troi.jpg'].map(f => get(id + '-may' + f)))).then(use).catch(e => { delete sets[id]; console.warn('Không tải được ảnh mây, dùng mây mô phỏng', e.message || e); });
    },
    // at: đang ở hành tinh nào, sec: số giây mây đã chảy
    draw(gl, cam, at, sec = 0) {
      const real = cur === at;
      gl.getDrawingBufferSize(size); const hq = real && march.uniforms.cm.value, k = Math.min(hq ? 1 : .5, (hq ? 1430 : 900) / Math.max(size.x, size.y)), w = Math.max(2, Math.round(size.x * k)), h = Math.max(2, Math.round(size.y * k));
      if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); copy.uniforms.px.value.set(1 / w, 1 / h); }
      const u = march.uniforms, t = Math.tan(cam.fov * Math.PI / 360);
      cam.matrixWorld.extractBasis(u.right.value, u.up.value, u.fwd.value); u.fwd.value.negate(); u.right.value.multiplyScalar(t * cam.aspect); u.up.value.multiplyScalar(t);
      u.pix.value = 2 * t / h; const ok = real && u.cm.value;
      if (ok) { frt ||= new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); u.t.value = sec / 80; u.fm.value = null; quad.material = flow; gl.setRenderTarget(frt); gl.render(scene, eye); u.fm.value = frt.texture;
        const first = !lrt; lrt ||= new THREE.WebGLRenderTarget(1024, 1024, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
        const all = first || lastL.distanceToSquared(u.L.value) > 4e-5; if (all) lastL.copy(u.L.value); u.lm.value = null; lrt.scissorTest = !all; if (!all) { lrt.scissor.set(0, strip * 64, 1024, 64); strip = (strip + 1) % 16; }
        const ac = gl.autoClear; gl.autoClear = false; quad.material = sun; gl.setRenderTarget(lrt); gl.render(scene, eye); gl.autoClear = ac; u.lm.value = lrt.texture; }
      quad.material = ok ? photo : march; gl.setRenderTarget(rt); gl.render(scene, eye);
      quad.material = copy; gl.setRenderTarget(null); gl.render(scene, eye);
    }
  };
}
