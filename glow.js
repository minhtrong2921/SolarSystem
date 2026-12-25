// Quầng sáng quanh Mặt Trời và đèn: chép khung hình đã vẽ, giữ lại chỗ chói ở cỡ 1/4, làm nhòe qua nhiều cỡ nhỏ dần rồi cộng lại lên màn hình.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
export function makeGlow(gl) {
  const N = 6, rt = [], size = new THREE.Vector2(), cam = new THREE.Camera(), scene = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); let shot = null; quad.frustumCulled = false; scene.add(quad);
  const mat = (f, uniforms, o) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, blending: THREE.NoBlending, ...o, uniforms, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D a;uniform vec2 px;\n' + f });
  // sp: chỗ Mặt Trời trên màn hình (0..1), sr: bán kính đĩa (phần chiều cao), sk: độ mạnh, tint: màu nắng, lk: độ mạnh của đèn đêm
  const pick = mat(`uniform vec2 sp;uniform vec3 tint;uniform float sr,sk,lk,asp,th;
    void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 q=texture2D(a,u+px*(vec2(float(i&1),float(i>>1))*2.-1.)).rgb;float m=max(q.r,max(q.g,q.b)),d=length((u-sp)*vec2(asp,1.));
      float s=sk*(13.*exp(-pow(d/sr,4.))*smoothstep(th,th+.12,m)+.3*exp(-d*d*9.)*smoothstep(.82,1.,m)),l=lk*smoothstep(.62,1.,m);c+=q*q*(tint*s+l);}gl_FragColor=vec4(c*.25,1.);}`,
    { a: { value: null }, px: { value: new THREE.Vector2() }, sp: { value: new THREE.Vector2() }, tint: { value: new THREE.Vector3(1, 1, 1) }, sr: { value: .02 }, sk: { value: 0 }, lk: { value: 0 }, asp: { value: 1 }, th: { value: .85 } });
  const down = mat('void main(){vec3 c=texture2D(a,u).rgb*4.;c+=texture2D(a,u+px).rgb+texture2D(a,u-px).rgb+texture2D(a,u+vec2(px.x,-px.y)).rgb+texture2D(a,u+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c*.125,1.);}', { a: { value: null }, px: { value: new THREE.Vector2() } });
  const up = mat('uniform float k;void main(){vec3 c=(texture2D(a,u+px).rgb+texture2D(a,u-px).rgb+texture2D(a,u+vec2(px.x,-px.y)).rgb+texture2D(a,u+vec2(-px.x,px.y)).rgb)*2.;vec2 e=px*2.;c+=texture2D(a,u+vec2(e.x,0.)).rgb+texture2D(a,u-vec2(e.x,0.)).rgb+texture2D(a,u+vec2(0.,e.y)).rgb+texture2D(a,u-vec2(0.,e.y)).rgb;gl_FragColor=vec4(c/12.*k,1.);}',
    { a: { value: null }, px: { value: new THREE.Vector2() }, k: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  // cộng kiểu "screen" để không bị cháy trắng, thêm chút nhiễu để dải màu tối khỏi bị vân
  const put = mat('void main(){vec3 c=texture2D(a,u).rgb;c=1.-exp(-c);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*step(.002,c.r+c.g+c.b);gl_FragColor=vec4(max(c,0.),0.);}', { a: { value: null }, px: { value: new THREE.Vector2() } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  // quầng nắng hắt vào ống kính từ mép ảnh khi Mặt Trời ở ngoài khung hình: sáng dần về phía nắng, có vài tia mờ
  const fog = mat(`uniform vec2 sp;uniform vec3 tint;uniform float sk,asp,r0;
    void main(){vec2 p=(sp-u)*vec2(asp,1.),q=normalize((sp-.5)*vec2(asp,1.));float r=max(length(p)-r0,0.),t=atan(p.x*q.y-p.y*q.x,dot(p,q)),s=smoothstep(.1,1.,.5+.3*sin(t*13.+.6)+.2*sin(t*29.+2.1));vec3 c=mix(vec3(1.),tint,.6)*sk*(exp(-r*3.4)*(.3+.34*s*exp(-t*t*3.))+.09*exp(-r*1.3));
    c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(max(c,0.),0.);}`,
    { a: { value: null }, px: { value: new THREE.Vector2() }, sp: { value: new THREE.Vector2() }, tint: { value: new THREE.Vector3(1, 1, 1) }, sk: { value: 0 }, asp: { value: 1 }, r0: { value: 0 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneMinusDstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
  const pass = (m, src, w, h, to) => { m.uniforms.a.value = src; m.uniforms.px.value.set(1 / w, 1 / h); quad.material = m; gl.setRenderTarget(to); gl.render(scene, cam); };
  function fit() {
    gl.getDrawingBufferSize(size); if (shot && shot.image.width === size.x && shot.image.height === size.y) return; shot?.dispose(); for (const r of rt) r.dispose(); rt.length = 0;
    shot = new THREE.FramebufferTexture(size.x, size.y); shot.minFilter = shot.magFilter = THREE.LinearFilter; for (let i = 0; i < N; i++) rt.push(new THREE.WebGLRenderTarget(Math.max(2, size.x >> i + 2), Math.max(2, size.y >> i + 2), { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false }));
  }
  // o: { x, y, r, k, tint, lamp, th }
  const draw = o => {
    const seen = o.k > .01 && Math.abs(o.x - .5) < .5 + o.r * 2 + .15 && Math.abs(o.y - .5) < .65 + o.r * 2; if (!seen && !(o.lamp > .01)) return;
    fit(); gl.setRenderTarget(null); gl.copyFramebufferToTexture(shot); const u = pick.uniforms; u.sp.value.set(o.x, o.y); u.sr.value = o.r; u.sk.value = seen ? o.k : 0; u.lk.value = o.lamp || 0; u.asp.value = size.x / size.y; u.th.value = o.th ?? .85; if (o.tint) u.tint.value.copy(o.tint); else u.tint.value.set(1, 1, 1);
    pass(pick, shot, size.x, size.y, rt[0]); for (let i = 1; i < N; i++) pass(down, rt[i - 1].texture, rt[i - 1].width, rt[i - 1].height, rt[i]);
    for (let i = N - 1; i; i--) { up.uniforms.k.value = i === N - 1 ? 1.3 : 1.1; pass(up, rt[i].texture, rt[i].width * 2, rt[i].height * 2, rt[i - 1]); }
    pass(put, rt[0].texture, 1, 1, null);
  };
  draw.veil = (x, y, k, tint, r0) => { if (k < .01) return; const u = fog.uniforms; gl.getDrawingBufferSize(size); u.sp.value.set(x, y); u.sk.value = k; u.r0.value = r0; u.asp.value = size.x / size.y; u.tint.value.copy(tint); pass(fog, null, 1, 1, null); };
  return draw;
}
