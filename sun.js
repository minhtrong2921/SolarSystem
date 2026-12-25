// Mặt Trời: mặt sáng trắng có ô khí sôi, vết đen, vùng sáng; lưỡi lửa ở rìa và nhật hoa.
// Vết đen ghép từ ảnh của vệ tinh SDO (NASA) suốt một vòng quay, 6/5 – 2/6/2024; vùng sáng và nơi mọc lưỡi lửa theo bản đồ từ trường cùng vòng đó (textures/sun-vung.jpg: đỏ = vết đen, lục = vùng sáng, lam = mức hoạt động).
// Màu: rìa tối dần theo số đo ở 550 nm (Allen's Astrophysical Quantities), chỗ nguội mất xanh lam trước nên ngả vàng (định luật Planck; sắc vàng nhấn đậm hơn thật chừng hai lần cho dễ thấy).
// Mô phỏng: ô khí to hơn thật chừng 7 lần, sôi nhanh hơn thật nhiều; lưỡi lửa và luồng nhật hoa mọc theo nhiễu.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

let vung = null, fine = false; const tm = { value: 0 }, load = () => vung ||= Object.assign(new THREE.TextureLoader().load('textures/sun-vung.jpg'), { wrapS: THREE.RepeatWrapping, anisotropy: 8 });
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Bùng nổ: cứ vài giây một vùng hoạt động lóe sáng rồi phun plasma ra ngoài. Nơi nổ là các vùng hoạt động thật trên bản đồ, lúc nổ là ngẫu nhiên và nhanh hơn thật nhiều (thật: vài phút tới vài giờ)
const boom = { value: new THREE.Vector4(0, 1, 0, 9) }, REG = [[349.5, -20.2], [41.7, 24.4], [147.8, -13.7], [218.5, -12.1], [305.2, 26.9], [204.4, -7.7], [282.3, 22.5], [25.1, 25.3], [2.1, 21.6]].map(([lon, lat]) => { const p = (lon / 360 + .5) % 1 * 2 * Math.PI, l = lat * Math.PI / 180; return new THREE.Vector3(-Math.cos(p) * Math.cos(l), Math.sin(l), Math.sin(p) * Math.cos(l)); }), DUR = 11; let b0 = -99, wait = 3;
const burst = eye => {
  const t = performance.now() / 1000; if (still || t - b0 < DUR + wait) return; const near = REG.filter(r => Math.abs(r.dot(eye)) < .25), r = boom.value; let a = REG[Math.floor(Math.random() * REG.length)];
  if (near.length) a = near[Math.floor(Math.random() * near.length)]; else if (Math.random() < .75) { const m = Math.hypot(eye.x, eye.z), l = Math.asin(a.y), c = Math.acos(Math.max(-1, Math.min(1, -Math.tan(l) * eye.y / Math.max(m, .01)))), p = Math.atan2(eye.z, eye.x) + (Math.random() < .5 ? c : -c); a = { x: Math.cos(l) * Math.cos(p), y: a.y, z: Math.cos(l) * Math.sin(p) }; }      // không vùng nào đang ở rìa thì thường nổ ở rìa, trên cùng vĩ độ với một vùng thật
  r.set(a.x, a.y, a.z, 0); b0 = t; wait = 2 + Math.random() * 4;
};
export const sunTick = near => { if (!still) tm.value = performance.now() / 1000 % 7200; boom.value.w = still ? 9 : (performance.now() / 1000 - b0) / DUR; if (near && !fine) { fine = true; new THREE.ImageLoader().load('textures/sun-vung-4k.jpg', i => { vung.dispose(); vung.image = i; vung.needsUpdate = true; }); } };      // near: đang nhìn gần, cần bản nét

/* Mặt cầu. det = 0: đĩa trắng trơn (nhìn từ Trái Đất), 1: đủ chi tiết. tone: màu nắng sau khi qua khí quyển */
export function sunMat(NOISE, lite, det) {
  return new THREE.ShaderMaterial({
    defines: lite ? { LITE: 1 } : {}, uniforms: { vung: { value: load() }, tm, boom, det: { value: det }, tone: { value: new THREE.Vector4(1, 1, 1, 1) } },
    vertexShader: 'varying vec2 u;varying vec3 o,n,w;void main(){u=uv;o=position;n=normalize(mat3(modelMatrix)*normal);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: NOISE + `varying vec2 u;varying vec3 o,n,w;uniform sampler2D vung;uniform float tm,det;uniform vec4 tone,boom;
    vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
    // Ô khí sôi: x sáng ở giữa ô và tối ở khe, y sáng tối riêng của từng ô. Chỉ xét 8 ô gần nhất cho nhẹ. Tâm ô trôi quanh nên ô phình ra rồi bị ép mất
    vec2 cell(vec3 p,float t){vec3 i=floor(p-.5),f=p-i;float a=9.,b=9.,k=0.;for(int x=0;x<=1;x++)for(int y=0;y<=1;y++)for(int z=0;z<=1;z++){vec3 g=vec3(x,y,z),h=h33(i+g),r=g+.5+.3*sin(t*(.6+.8*h.zxy)+6.283*h)-f;float d=dot(r,r);if(d<a){b=a;a=d;k=h.x;}else if(d<b)b=d;}
      float s=sqrt(b)-sqrt(a);return vec2(.62*smoothstep(0.,.62,s)+.38*smoothstep(1.,.1,sqrt(a)),k);}
    void main(){
      vec3 flat0=vec3(1.,.98,.93);if(det<.99)flat0-=.05*fb(o*14.);if(det<.01){gl_FragColor=vec4(flat0*tone.rgb,1.);return;}
      vec3 d=normalize(o),e=fwidth(d);float px=max(e.x,max(e.y,e.z)),mu=clamp(dot(normalize(n),normalize(cameraPosition-w)),0.,1.);
      vec3 wp=vec3(ns(d*9.+tm*.05),ns(d*9.+7.3-tm*.04),ns(d*9.+15.1+tm*.045))-.5;float big=fb(d*7.+wp*.8+tm*.015)*1.05-.5;
      vec2 B=vec2(.55,.5),G=B;float kb=smoothstep(.75,.28,px*92.),kc=smoothstep(.75,.28,px*290.);
      #ifndef LITE
      if(kb>0.)B=cell(d*92.+wp*3.5,tm*.42);
      if(kc>0.)G=cell(d*290.+wp*7.,tm*.6);
      #endif
      vec2 q=u+vec2(ns(d*60.+tm*.1)-.5,ns(d*60.+9.-tm*.1)-.5)*.0012;vec3 m=texture2D(vung,q).rgb;float sp=m.r;
      float I=1.+.12*big+.16*(ns(d*38.+wp*2.+tm*.12)-.5)+kb*(.27*(B.x-.55)+.14*(B.y-.5))+kc*.2*(G.x-.55);
      I+=m.g*(.03+.34*(1.-mu)*(1.-sp));                       // vùng sáng nổi rõ nhất ở gần rìa
      I*=mix(1.,.76,smoothstep(.03,.25,sp))*mix(1.,.11,smoothstep(.3,.9,sp));I=max(I,.03);      // viền vết đen còn chừng 3/4 độ sáng; lõi 3700 K so với 5700 K còn chừng 1/12 ở 550 nm
      float fl=0.;if(boom.w<1.){float a=length(d-boom.xyz),z=1.-abs(2.*ns(d*34.+vec3(boom.w*3.))-1.);fl=smoothstep(0.,.03,boom.w)*exp(-boom.w*6.5)*(smoothstep(.13,.0,a)*smoothstep(.72,.95,z)*3.+exp(-a*a*260.)*.9);}      // hai dải sáng quanh vết đen lúc bùng nổ
      float li=(.3+.93*mu-.23*mu*mu)*I;vec3 c=vec3(1.24,1.17,1.08)*pow(vec3(li),vec3(.8,1.2,1.95))+fl*vec3(1.,.97,.95);
      gl_FragColor=vec4(mix(flat0,pow(max(c,0.),vec3(.4545)),det)*tone.rgb,1.);}` });
}

/* Tấm phẳng quay về máy quay: nhật hoa và lưỡi lửa. Mỗi điểm tính theo tia nhìn lướt qua Mặt Trời ở đâu nên hình dạng gắn với quả cầu, xoay quanh thì nó xoay theo */
export function sunCorona(NOISE) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending,
    uniforms: { vung: { value: load() }, tm, boom, k: { value: 1 }, C: { value: new THREE.Vector3() }, R: { value: 1 }, E: { value: 5 }, Q: { value: new THREE.Matrix3() } },
    vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: NOISE + `varying vec3 w;uniform sampler2D vung;uniform float tm,k,R,E;uniform vec4 boom;uniform vec3 C;uniform mat3 Q;
    vec2 ll(vec3 q){return vec2(atan(-q.z,q.x)/6.28318+.5,asin(clamp(q.y,-1.,1.))/3.14159+.5);}
    float act(vec3 q){return textureLod(vung,ll(normalize(q)),2.).b;}
    void main(){
      vec3 v=normalize(w-cameraPosition),p=cameraPosition-C;p-=v*dot(p,v);float b=length(p)/R,h=max(b-1.,0.);if(b<.97)discard;
      vec3 q=Q*normalize(p),z=Q*v;float a=max(act(q),max(.8*act(q+z*.22),.8*act(q-z*.22))),lat=q.y*q.y;
      // nhật hoa: sáng sát rìa rồi tắt nhanh, luồng dài ở quanh xích đạo và trên vùng hoạt động
      vec3 ax=Q*normalize(cameraPosition-C),s=normalize(q-ax*dot(q,ax));s+=.03*h*vec3(ns(s*3.+tm*.02),ns(s*3.+5.),ns(s*3.+9.-tm*.02));float n=.5*ns(s*4.5+tm*.012)+.32*ns(s*12.-tm*.016)+.18*ns(s*34.),st=smoothstep(.3+.09*min(h,2.),.78,n);
      float g=.36*exp(-h*6.5)*(.6+.6*st+.4*a)+(.19*exp(-h*1.7)+.045*exp(-h*.55))*(.35+1.5*st)*(1.1-.25*lat)*(.8+.6*a);g*=smoothstep(E*.96,E*.35,b);
      vec3 c=vec3(1.,.95,.87)*g;
      // lưỡi lửa: ngưỡng tăng dần theo độ cao nên chỗ càng cao càng nhọn; thêm vòng cung ở vùng hoạt động
      vec3 fl0=vec3(0.);float f=fb(q*13.+vec3(h*9.-tm*.11,-tm*.14,h*5.)+.9*ns(q*31.+tm*.2)),t=.016+.19*smoothstep(.12,.75,a)*smoothstep(.3,.75,ns(q*7.+tm*.04)),x=h/t,y=smoothstep(.0,.2,f-.2-.42*x)*smoothstep(1.15,.7,x);
      // luồng phun lúc bùng nổ: vòng plasma phồng lên rồi rời ra, phía trước là vỏ nhật hoa sáng nở rộng
      if(boom.w<1.){float w=boom.w,rise=.62*(1.-exp(-w*3.2)),e=smoothstep(0.,.05,w)*smoothstep(1.,.45,w);vec3 X=q-boom.xyz*dot(q,boom.xyz);float g0=dot(q,boom.xyz),ang=acos(clamp(g0,-1.,1.)),wd=.09+.2*rise,aa=ang/wd,hh=h/max(rise,.01);
        float rr=length(vec2(aa,hh*1.05)),nn=fb(q*24.+vec3(h*22.-w*5.,w*3.,0.)),loop=smoothstep(.34,.0,abs(rr-.86+.5*(nn-.45)))*(.35+1.5*nn),leg=smoothstep(.55,.0,abs(aa-.8+.4*(nn-.45)))*smoothstep(1.,.2,hh)*nn;
        fl0+=mix(vec3(1.,.27,.16),vec3(1.,.72,.5),smoothstep(.4,.0,w))*(loop+leg*.7)*e*1.5;float sh=smoothstep(.5,.0,abs(rr*.62-1.)*2.2)*smoothstep(1.7,.4,aa*.6);c+=vec3(1.,.95,.88)*(sh*.3*e+.5*exp(-w*9.)*smoothstep(0.,.03,w)*exp(-(ang*ang*30.+h*h*20.)));}
      float r=ns(q*19.+vec3(0.,h*26.,tm*.05)),arc=smoothstep(.1,.0,abs(r-.5))*smoothstep(1.,.35,x);
      vec3 fl=mix(vec3(1.,.27,.16),vec3(1.,.7,.5),exp(-h*38.))*(y*(.45+1.1*ns(q*46.+vec3(h*60.,-tm*.12,0.)))+arc*.4*smoothstep(.2,.6,a));c*=1.-.75*clamp(y+arc*.5,0.,1.);
      fl+=vec3(1.,.36,.26)*exp(-h*85.)*(.45+.6*ns(q*85.+tm*.35));
      fl+=fl0;c+=fl*smoothstep(.985,1.002,b);gl_FragColor=vec4(c*k,1.);}` }));
  m.renderOrder = 1; const M = new THREE.Matrix4();
  const eye = new THREE.Vector3(); m.aim = (sun, cam) => { const u = m.material.uniforms; m.position.copy(sun.position); m.quaternion.copy(cam.quaternion); u.C.value.copy(sun.position); u.R.value = sun.scale.x; u.E.value = m.scale.x / sun.scale.x; u.Q.value.setFromMatrix4(M.makeRotationFromQuaternion(sun.quaternion)).transpose(); burst(eye.copy(cam.position).sub(sun.position).normalize().applyMatrix3(u.Q.value)); };
  return m;
}
