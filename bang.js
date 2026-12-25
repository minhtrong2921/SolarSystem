// Bộ băng (models/bang.*), miệng khe phun của Enceladus (models/khe.*) bờ hồ dung nham Loki trên Io (models/loki.*) và miệng cột phun Mahilani trên Triton (models/triton.*); phiến đá Sao Kim (kim), đá cuội Titan (cuoi), vách hốc trũng Sao Thủy (thuy), vách phân lớp Valles Marineris (hem), vách băng hẻm Messina trên Titania (nut), vách Verona trên Miranda (verona), tảng Monolith và đá văng trên Phobos (phobos), tảng băng lở trên Charon (charon), chồng phiến băng nứt trên Ganymede (gany), khối băng gãy khúc trên Dione (dion), tảng băng nứt đôi trên Rhea (rhea), tảng băng bị đập lõm trên Tethys (tethys), khối băng thót chân trên Iapetus (iapetus), khối băng ba ngọn trên Mimas (mimas), tảng đá lấp nửa trong bụi trên Deimos (deimos), khối vách trượt gãy bậc trên Ariel (ariel), chồng đá trên Umbriel (umbriel), nêm đá lớp nghiêng trên Oberon (oberon), khối đá dăm kết trên Proteus (proteus), tảng đá ở bãi Hapi của sao chổi 67P (cg67), đá dăm góc cạnh trên Bennu (bennu), vỏ muối gãy ở gò cạnh vòm Cerealia trên Ceres (ceres), gờ đá phân lớp ở mép châu thổ Jezero trên Sao Hỏa (jezero), tháp băng Callisto (thap, xem callisto.js). Tất cả dựng bằng Blender.
// Mỗi bộ: .bin có bảng [số đỉnh, số chỉ số] cho từng mẫu x 3 mức chi tiết, rồi vị trí, pháp tuyến, uv, chỉ số. -map: R bóng khe, G gờ lồi, B vết nứt (băng) hoặc chỗ nóng (dung nham)
import { HAZE } from './air.js';
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const KIT = { bang: [8, 1], khe: [6, 9], loki: [9, 7.5], triton: [7, 9], kim: [8, 1], cuoi: [8, 1], thuy: [7, 9], hem: [7, 9], nut: [7, 9], verona: [7, 9], phobos: [9, 9], charon: [9, 10], thap: [9, 100, 5], gany: [9, 10], dion: [9, 10], rhea: [9, 10], tethys: [9, 10], iapetus: [9, 10], mimas: [9, 10], deimos: [9, 10], ariel: [9, 10], umbriel: [9, 10], oberon: [9, 10], proteus: [9, 10], cg67: [9, 10], bennu: [9, 10], ceres: [9, 10], jezero: [9, 10] }, got = {};      // [số mẫu, tỉ lệ, số mức chi tiết nếu khác 3]
export function loadKit(THREE, name) {
  return got[name] ||= (async () => {
    const [n, sc, lv = 3] = KIT[name], tx = new THREE.TextureLoader(), [b, map, nor] = await Promise.all([fetch(`models/${name}.bin`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }), tx.loadAsync(`models/${name}-map.webp`), tx.loadAsync(`models/${name}-nor.webp`)]);
    map.anisotropy = nor.anisotropy = 8; const head = new Uint32Array(b, 0, n * lv * 2), geos = []; let o = n * lv * 8; const at = (K, len) => { const a = new K(b, o, len); o += len * 2; return a; };
    for (let i = 0; i < n * lv; i++) {
      const v = head[i * 2], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(at(Int16Array, v * 3), x => x / 12000 * sc), 3)); g.setAttribute('normal', new THREE.BufferAttribute(at(Int16Array, v * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(at(Uint16Array, v * 2), 2, true));
      g.setIndex(new THREE.BufferAttribute(at(Uint16Array, head[i * 2 + 1]), 1)); (geos[i / lv | 0] ||= []).push(g); if (KIT[name][0] === 9 && name !== 'loki' && name !== 'thap') g.computeTangents();      // có sẵn hướng vân thì đá nhìn sát không lộ từng mảnh tam giác
    } return { geos, map, nor, name };
  })().catch(e => { console.warn('Không tải được mẫu', name, e.message || e); return null; });
}
// Vân hạt của mặt đất, chiếu theo ba hướng lên tảng khi nhìn gần: gG là độ dốc, gA là đậm nhạt. gX, gY: độ co giãn tự tính sẵn, để cỡ vân nào không dùng thì card đồ họa bỏ qua được
const GRI = `uniform sampler2D gx;vec3 gX,gY;void gri(vec3 p,vec3 N,float s,float k){vec3 w=N*N,X=gX/s,Y=gY/s;w*=w;w/=max(w.x+w.y+w.z,1e-6);p/=s;vec4 z=vec4(.50196,.50196,0.,.5),a=texture2DGradEXT(gx,p.zy,X.zy,Y.zy)-z,b=texture2DGradEXT(gx,p.xz+.31,X.xz,Y.xz)-z,c=texture2DGradEXT(gx,p.xy+.67,X.xy,Y.xy)-z;
gG+=k*(w.x*vec3(0.,a.g,a.r)+w.y*vec3(b.r,0.,b.g)+w.z*vec3(c.r,c.g,0.));gA+=k*(w.x*a.a+w.y*b.a+w.z*c.a);}
`;
// Ánh sáng từ hành tinh mẹ không bị núi che theo hướng nắng, nên tách ra trước rồi cộng lại sau
export const HPAR = '\n#if NUM_DIR_LIGHTS>1\nhpl=directionalLights[1].color*RECIPROCAL_PI*max(dot(normal,directionalLights[1].direction),0.)*diffuseColor.rgb;reflectedLight.directDiffuse-=hpl;\n#endif\n';
// op: 1 là đất sẫm và xốp, sáng đều tới mép; 1.x là mặt băng trắng, phần lẻ là tỉ lệ sáng theo góc nắng như vật thường
// Phần chung của các vật liệu: mặt đất cong, sương mù, ánh sáng hắt ngược của băng hạt mịn
const base = (THREE, kit, airU, NOISE, cv, op, o) => {
  const m = new THREE.MeshStandardMaterial({ map: kit.map, normalMap: kit.nor, roughness: 1, metalness: 0, side: o.side || THREE.FrontSide }); m.normalScale.setScalar(o.ns || 1); m.userData.stone = 1;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, airU, { cv: { value: cv }, op: { value: op } }, o.uni, o.gt && { gx: { value: o.gt } });
    // o.sn: màu tuyết quanh đó. ip: [cao độ mặt đất ở tâm mẫu, độ dốc theo x, theo z, 1 nếu mẫu có phần vách nằm dưới mặt đất]. gh: điểm này cao hơn mặt đất bao nhiêu
    const V0 = o.sn ? 'attribute vec4 ip;varying vec4 sp;varying float gh;' : '', V1 = o.sn ? 'sp=ip;gh=mvPosition.y-ip.x-dot(ip.yz,mvPosition.xz-instanceMatrix[3].xz);' : '';
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp,lp;uniform vec3 pc;uniform float cv;' + V0).replace('#include <project_vertex>', `vec4 mvPosition=vec4(transformed,1.);lp=transformed;
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;lp*=length(instanceMatrix[0].xyz);
#endif
mvPosition=modelMatrix*mvPosition;${V1}vec2 qd=mvPosition.xz-pc.xz;mvPosition.y-=dot(qd,qd)*cv;wp=mvPosition.xyz;mvPosition=viewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + HAZE + `varying vec3 wp,lp;uniform vec3 fc,pc;uniform float fk,sv,op,tm,LV;vec4 kq;float fr=0.,ro=1.;vec3 gl=vec3(0.),gG=vec3(0.)${o.hz ? ',hpl=vec3(0.)' : ''};float gA=0.;\n${o.sn ? 'varying vec4 sp;varying float gh;float sq=1.;\n' : ''}${o.hz || ''}${o.gt ? GRI : ''}${o.head}`)
      .replace('#include <map_fragment>', `kq=texture2D(map,vMapUv);{vec3 Nw=inverseTransformDirection(normalize(vNormal),viewMatrix);float ed=kq.g-.5;${o.gt ? 'gX=dFdx(wp);gY=dFdy(wp);float dg=length(wp-pc);vec3 Ng=cross(dFdx(vViewPosition),dFdy(vViewPosition));Ng=inverseTransformDirection(Ng/max(length(Ng),1e-9),viewMatrix);if(dg<140.)gri(wp,Ng,9.,1.-smoothstep(50.,140.,dg));' + `if(dg<${o.gn || 32}.)gri(wp,Ng,2.3,.75*(1.-smoothstep(${o.gn ? 30 : 12}.,${o.gn || 32}.,dg)));${o.gn ? 'if(dg<14.)gri(wp,Ng,.62,.7*(1.-smoothstep(5.,14.,dg)));' : ''}` : ''}${o.color}${o.gt ? 'diffuseColor.rgb*=clamp(1.+1.5*gA,.4,1.7);' : ''}${o.sn ? `sq=max(smoothstep(.0,.7,gh+.35*gA),sp.w*smoothstep(-1.7,-.5,lp.z));diffuseColor.rgb=mix(vec3(${o.sn})*(1.+.5*gA),diffuseColor.rgb,sq);fr=mix(1.,fr,sq);ro=mix(.96,ro,sq);kq.r=mix(1.,kq.r,sq);` : ''}}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.gt ? 'if(dot(gG,gG)>0.){vec3 N=inverseTransformDirection(normal,viewMatrix);normal=normalize(normal-1.5*(viewMatrix*vec4(gG-N*dot(gG,N),0.)).xyz);}' : ''}${o.sh4 ? '\n#if NUM_DIR_LIGHTS>0\n{vec3 l=directionalLights[0].direction;float q=.3*max(dot(nonPerturbedNormal,l),0.),w=dot(normal,l);if(w<q)normal=normalize(normal+l*(q-w));}\n#endif\n' : ''}${o.sn ? 'if(sq<1.)normal=normalize(mix(normalize((viewMatrix*vec4(-sp.y,1.,-sp.z,0.)).xyz),normal,sq));' : ''}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=ro;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gl;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=kq.r;\n#if NUM_DIR_LIGHTS>0\n{vec3 l=directionalLights[0].direction,v=geometryViewDir,lc=directionalLights[0].color*RECIPROCAL_PI;float nl=dot(normal,l);${o.hz ? HPAR + '#ifdef HBN\nhpl+=directionalLights[0].color*RECIPROCAL_PI*HBN*diffuseColor.rgb;\n#endif\n' : ''}${o.light || ''}
if(op>.5){float a=max(nl,0.),b=max(dot(normal,v),.1),g=acos(clamp(dot(l,v),-1.,1.));reflectedLight.directDiffuse*=mix(1.,mix(.62/(a+b),.713,max(op-1.,0.))*(.45+1.1*exp(-g*1.1)),fr)${o.hz ? '' : '*mix(sv,1.,smoothstep(70.,350.,length(wp-pc)))'};}${o.after || ''}}\n${o.hz ? '{float h=hzS(wp.xz,pc.xz,sv);reflectedLight.directDiffuse=reflectedLight.directDiffuse*h+hpl;reflectedLight.directSpecular*=h;}' : ''}\n#endif`)
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb=hazy(gl_FragColor.rgb,wp-pc,fc,fk);');
    if (o.sh4) s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + SH4).replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap', 'sh4( directionalShadowMap'));
  }; m.customProgramCacheKey = () => o.key + (o.sn ? 's' : '') + (o.gt ? 'g' : '') + (o.hz ? 'h' + o.hz.length : ''); return m;
};
// Băng: phần sạch thì trong và xanh, thấy vết nứt nằm sâu bên trong, nắng ngược chiếu xuyên mép mỏng; mặt ngửa và cạnh thì phủ sương đục. c: { frost, deep, dirt, dk (độ bẩn), hoar (độ phủ sương), dw (bụi đọng thành lớp ở phần vách dưới mép, chỉ dùng cho Triton), tone (màu ngả của băng trong) }
export function iceMat(THREE, kit, airU, NOISE, c, cv, op) {
  const C = x => ({ value: new THREE.Color(x) });
  return base(THREE, kit, airU, NOISE, cv, op, { key: 'bang', gt: c.gt, sn: c.sn, hz: c.hz, ns: 1.15, uni: { Fr: C(c.frost), De: C(c.deep), Di: C(c.dirt), dk: { value: c.dk }, ho: { value: c.hoar }, dw: { value: c.dw || 0 }, Tn: { value: new THREE.Vector3(...(c.tone || [1, 1, 1])) } }, head: 'uniform vec3 Fr,De,Di,Tn;uniform float dk,ho,dw;float thin=0.;vec3 Bl;',
    color: `float dd=length(wp-pc),n=ns(wp*2.3)*.6+ns(wp*9.)*.4+gA*.9,big=ns(wp*.7+5.);
      fr=clamp(smoothstep(.95-ho,1.45-ho,Nw.y+(n-.5)*1.1+(big-.5)*.7+ed*1.3),0.,1.);
      float sh=0.;if(dd<60.){vec3 r=refract(normalize(wp-cameraPosition),Nw,.76);for(int i=1;i<4;i++){vec3 p=lp+r*.07*float(i*i);float a=1.-abs(ns(p*vec3(2.6,3.4,2.6)+float(i)*3.)-.5)*2.;sh+=pow(a,16.)/float(i);}sh*=.6*(1.-smoothstep(35.,60.,dd));}      // mặt nứt bên trong, lệch theo hướng nhìn
      thin=clamp(.35+ed*2.4+.5*(ns(lp*1.7+9.)-.3),0.,1.);Bl=mix(De,vec3(.84,.9,.92)*Tn,.3+.5*thin);
      vec3 b=mix(Bl,vec3(.88,.94,.96)*Tn,clamp(kq.b*.55+sh*.7,0.,.85));b*=.72+.5*n;
      b=mix(b,Fr*(.86+.22*n),fr);float dm=dk*smoothstep(.45,.75,big*.55+ns(wp*1.7)*.3+(.5-ed*2.)*.15+.12*Nw.y);
      if(dw>0.){float ly=ns(vec3(wp.x*.05,lp.y*1.5,wp.z*.05))*.6+ns(vec3(wp.x*.3,lp.y*4.,wp.z*.3))*.4;dm=max(dm,dw*smoothstep(-.1,-1.2,lp.y)*mix(.35,1.,max(smoothstep(.42,.56,ly),smoothstep(-6.,-15.,lp.y))));dm=max(dm,dw*.75*smoothstep(.5,.95,Nw.y)*smoothstep(.35,.62,n*.5+big*.5+.1-ed*.8));}
      b=mix(b,Di*(.7+.6*n)*(dd<45.?mix(.66+.68*(ns(wp*26.)*.6+ns(wp*61.)*.4),1.,smoothstep(20.,45.,dd)):1.),dm);
      diffuseColor.rgb*=b*mix(.38,1.,kq.r);ro=mix(.2+.35*kq.b,.96,max(fr,dm));fr=max(fr,dm);`,
    light: `float ic=(1.-.8*fr)*kq.r;float wr=max(0.,(nl+.7)/1.7)-max(0.,nl),tb=pow(clamp(dot(v,-normalize(l+normal*.3)),0.,1.),2.5);
      vec3 tr=lc*Bl*sv*ic*(wr*.34+tb*(.35+1.3*thin));reflectedLight.directSpecular*=.55*(1.-fr);`, after: 'reflectedLight.directDiffuse+=tr;' });
}
// Đá: hai màu loang, vân lớp nằm ngang, vết nứt sẫm, bụi đọng ở mặt ngửa. c: { a, b (màu đá), dust (màu bụi), du (lượng bụi), lay (độ rõ của vân lớp), fs (số vân mỗi mét), lo: 1 là bản nhẹ, lấy vân từ ảnh gt thay cho nhiễu tính từng điểm ảnh; bản nhẹ thì fs là số lần lặp ảnh vân lớp mỗi mét }
export function stoneMat(THREE, kit, airU, NOISE, c, cv, op) {
  const C = x => ({ value: new THREE.Color(x) });
  return base(THREE, kit, airU, NOISE, cv, op, { key: c.sau ? 'dasau' : c.lo ? 'dalo' : 'da', sh4: c.sau, gn: c.sau ? 48 : c.lo && 95, gt: c.gt, hz: c.hz, ns: c.ns || 1.15, uni: { Ca: C(c.a), Cb: C(c.b), Du: C(c.dust), du: { value: c.du }, la: { value: c.lay || 0 }, fs: { value: c.fs || 1 }, sau: { value: c.sau || 0 } }, head: 'uniform vec3 Ca,Cb,Du;uniform float du,la,fs,sau;',
    color: c.lo ? `float n=.5+gA,big=texture2D(gx,wp.xz/23.+wp.y*vec2(.031,.043)).a;vec3 b=mix(Ca,Cb,smoothstep(.3,.7,n*.45+big*.55));if(la>0.){vec4 z=vec4(.50196,.50196,0.,.5),y=texture2D(gx,vec2((lp.x+lp.z)/41.,lp.y*fs))-z,w=texture2D(gx,vec2((lp.x-lp.z)/23.+.3,lp.y*fs*.29+.1))-z;float q=la*(1.-Nw.y*Nw.y);gG.y+=q*(y.g+1.3*w.g);b*=1.+q*(.8*y.a+1.1*w.a);}
      b*=(1.+.9*ed)*(1.-.4*clamp(kq.b,0.,1.));float d=du*smoothstep(.5,.92,Nw.y+(n-.5)*.7-ed*.9);b=mix(b,Du*(.8+.4*n),d);diffuseColor.rgb*=b*mix(.35,1.,kq.r)*mix(1.,clamp(.55+.62*kq.r*(1.+2.2*ed),.3,1.35)*(1.+.55*smoothstep(1800.,5500.,distance(wp,cameraPosition))),sau);ro=.95;fr=1.;` : `float n=ns(wp*2.3)*.6+ns(wp*9.)*.4,big=ns(wp*.37+5.),fi=ns(wp*31.);vec3 b=mix(Ca,Cb,smoothstep(.3,.7,n*.45+big*.55));
      if(la>0.){float s=ns(vec3(wp.x*.03,wp.y*fs,wp.z*.03))*.6+ns(vec3(wp.x*.08,wp.y*fs*3.1,wp.z*.08))*.4;b*=mix(1.,.5+smoothstep(.25,.75,s),la);b=mix(b,Cb*1.15,la*.5*smoothstep(.62,.7,s));}
      b*=(.82+.36*fi)*(1.+1.3*ed)*(1.-.35*clamp(kq.b,0.,1.));float d=du*smoothstep(.5,.92,Nw.y+(n-.5)*.7-ed*.9);b=mix(b,Du*(.8+.4*n),d);
      diffuseColor.rgb*=b*mix(.4,1.,kq.r);ro=.95;fr=1.;`, light: 'reflectedLight.directSpecular*=.2;' });
}
// Dung nham nguội: đá sẫm, lưu huỳnh vàng và sương SO2 trắng bám mặt ngửa, khe sâu gần mặt hồ còn đỏ, gầm bị dung nham hắt sáng
export function lavaMat(THREE, kit, airU, NOISE, cv, op) {
  return base(THREE, kit, airU, NOISE, cv, op, { key: 'loki', ns: 1.2, uni: {}, side: THREE.DoubleSide, head: '',
    color: `float dd=length(wp-pc),n=ns(wp*1.9)*.6+ns(wp*7.)*.4,big=ns(wp*.23+5.)*.6+ns(wp*.8)*.4,h=wp.y-LV+dot(wp.xz-pc.xz,wp.xz-pc.xz)*0.;
      vec3 b=mix(vec3(.028,.025,.024),vec3(.115,.095,.075),smoothstep(.25,.8,n+ed*1.6));
      float su=smoothstep(.5,.78,big*.7+n*.25+Nw.y*.22+ed*.6)*smoothstep(.15,1.3,h);b=mix(b,mix(vec3(.42,.3,.085),vec3(.62,.55,.28),n),su*.8);b=mix(b,vec3(.74,.72,.62),.75*smoothstep(.66,.8,ns(wp*.41+30.)*.6+n*.3+Nw.y*.12)*smoothstep(.7,1.8,h));
      diffuseColor.rgb*=b*mix(.3,1.,kq.r);ro=mix(.62,.97,su);fr=1.;
      float fl=.8+.4*ns(vec3(wp.xz*.6,tm*.35)),k=clamp(kq.b*1.5,0.,1.)*fl;k*=k;gl=mix(vec3(.75,.05,.004),vec3(1.7,.55,.1),smoothstep(.3,.95,k))*k*1.6;
      gl+=(b+.02)*vec3(1.,.24,.045)*(2.2*max(0.,.35-Nw.y)*exp(-max(h,0.)*1.1)*fl+.4*exp(-max(h,0.)/9.));` });
}
// Bóng nắng đọc 4 điểm thay cho khoảng 25 điểm của PCFSoft: mép sắc hơn và nhẹ hơn nhiều
export const SH4 = `#ifdef USE_SHADOWMAP
float sh4(sampler2D m,vec2 z,float n,float b,float r,vec4 c){c.xyz/=c.w;c.z+=b;if(c.z>1.||min(c.x,c.y)<0.||max(c.x,c.y)>1.)return 1.;vec2 t=c.xy*z-.5,f=fract(t),e=1./z;t=(floor(t)+.5)*e;vec4 d=vec4(unpackRGBAToDepth(texture2D(m,t)),unpackRGBAToDepth(texture2D(m,t+vec2(e.x,0.))),unpackRGBAToDepth(texture2D(m,t+vec2(0.,e.y))),unpackRGBAToDepth(texture2D(m,t+e)));d=step(vec4(c.z),d);return mix(1.,mix(mix(d.x,d.y,f.x),mix(d.z,d.w,f.x),f.y),n);}
#endif
`;
// Lưới chỉ để đổ bóng: có mặt lúc vẽ bản đồ bóng (nb viên), lúc vẽ cảnh thì không
let BONG = null;
export function shadeOnly(THREE, geo, max) { const m = new THREE.InstancedMesh(geo, BONG ||= new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), max); m.castShadow = true; m.frustumCulled = false; m.nb = m.count = 0; m.onBeforeShadow = () => { m.count = m.nb; }; m.onBeforeRender = () => { m.count = 0; }; return m; }
// Nhiều mẫu đặt sẵn một chỗ: mỗi phần tử { k: mẫu, x, z, m: ma trận 16 số }, tự chọn mức chi tiết theo khoảng cách
export function scatter(THREE, kit, mat, list, [d0, d1, d2], cast = 2, px = 0) {      // cast: mấy mức chi tiết đầu có đổ bóng. Phần tử có q: tảng to, giữ chi tiết ở xa gấp q lần. Có xa: quá xa chừng đó thì thôi vẽ. Phần tử có thêm p: mặt đất ở chỗ đó, xem o.sn trong base
  const g = new THREE.Group(), n = kit.geos.map(() => 0), P = list[0]?.p; for (const o of list) n[o.k]++;
  const M = kit.geos.map((v, k) => v.map((q, l) => { if (!n[k]) return null; if (P) { const c = new THREE.BufferGeometry(); c.setIndex(q.index); for (const a in q.attributes) c.setAttribute(a, q.attributes[a]); c.setAttribute('ip', new THREE.InstancedBufferAttribute(new Float32Array(n[k] * 4), 4)); q = c; } const m = new THREE.InstancedMesh(q, mat, n[k]); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = l < cast; m.count = 0; g.add(m); return m; }));
  const X = px ? [1, 2].map(l => kit.geos.map((v, k) => { if (!n[k]) return null; const m = shadeOnly(THREE, v[l], n[k]); g.add(m); return m; })) : [];      // px: trong tầm này tảng đổ bóng bằng hình ít mặt
  return { g, move(cx, pz) { for (const v of M) for (const m of v) if (m) m.count = 0; for (const v of X) for (const m of v) if (m) m.nb = 0;
    for (const o of list) { const d = Math.hypot(o.x - cx, o.z - pz); if (d < px) { const m = X[o.a > .35 ? 0 : 1][o.k]; m.instanceMatrix.array.set(o.m, m.nb++ * 16); } if (d > d2 || d > o.xa) continue; const e = d / (o.q || 1), m = M[o.k][e < d0 ? 0 : e < d1 ? 1 : 2]; if (P) m.geometry.attributes.ip.array.set(o.p, m.count * 4); m.instanceMatrix.array.set(o.m, m.count++ * 16); }
    for (const v of X) for (const m of v) if (m) { m.visible = m.nb > 0; m.instanceMatrix.needsUpdate = true; }
    for (const v of M) for (const m of v) if (m) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (P) m.geometry.attributes.ip.needsUpdate = true; } }, dispose() { for (const v of X) for (const m of v) m?.dispose(); for (const v of M) for (const m of v) if (m) { if (P) m.geometry.dispose(); m.dispose(); } mat.dispose(); } };
}
export const rnd = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/* ----- Enceladus: khe hở ở đáy Damascus, dài khoảng 170 m quanh mỗi tia phun. Hướng chung của khe theo bản đồ độ cao; bề rộng, độ sâu và hình vách là mô phỏng ----- */
const DX = .9207, DZ = .3903, LEN = 86, DEEP = 15;
const bend = (s, i) => 3.4 * Math.sin(s / 25 + i * 1.7) + 1.3 * Math.sin(s / 9.5 + i) - 3.4 * Math.sin(i * 1.7) - 1.3 * Math.sin(i);
const wide = (s, i) => { const q = 1 - (s / LEN) ** 2; return q <= 0 ? 0 : 3.5 * Math.sqrt(q) * (1 + .28 * Math.sin(s / 13 + i * 2.1)); };      // nửa bề rộng
export function cleft(jets) {
  const J = jets.slice(0, 7);
  const near = (x, z) => { for (let i = 0; i < J.length; i++) { const dx = x - J[i][0], dz = z - J[i][1]; if (dx * dx + dz * dz > 12100) continue; const s = dx * DX + dz * DZ, w = wide(s, i); return [Math.abs(dz * DX - dx * DZ - bend(s, i)) - w, w, s]; } return null; };
  return { near, cut(x, z) { const q = near(x, z); if (!q || q[2] < -LEN - 6 || q[2] > LEN + 6) return 0; const [t, w] = q, e = sm(0, 1.4, w); return -DEEP * sm(0, 2.6, w) * (1 - sm(-.2, .9, t)) + .5 * e * sm(.9, 2.2, t) * (1 - sm(2.4, 5, t)); } };      // cộng vào độ cao: lòng khe và gờ sương hai bên
}
export function makeCleft(THREE, kit, ice, jets, H, airU, NOISE, c, cv) {
  const J = jets.slice(0, 7), wall = [], rub = [], X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), P = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), Q2 = new THREE.Quaternion(), U0 = new THREE.Vector3(), flat = (x, z) => [(H.base(x + 2.5, z) - H.base(x - 2.5, z)) / 5, (H.base(x, z + 2.5) - H.base(x, z - 2.5)) / 5];      // flat: độ dốc mặt tuyết
  J.forEach((j, i) => {
    const r = rnd(71 + i * 13), at = (s, t) => { const b = bend(s, i) + t; return [j[0] + s * DX - b * DZ, j[1] + s * DZ + b * DX]; };
    for (const d of [-1, 1]) for (let s = -LEN + 6 + 3 * r(); s < LEN - 5; s += 9.5 + 1.5 * r()) {
      const w = wide(s, i), a = at(s - 3, d * wide(s - 3, i)), b = at(s + 3, d * wide(s + 3, i)), [x, z] = at(s, d * w), l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
      Z.set(tz * d, 0, -tx * d); X.crossVectors(Y, Z); const [gx, gz] = at(s, d * (w + 7)), y = Math.min(H.base(x, z), H.base(gx, gz) + .3), k = .92 + .2 * r();      // trục z của mẫu quay vào lòng khe
      const ta = at(s - 6, d * (w + 3)), tb = at(s + 6, d * (w + 3)), sl = (H.base(...tb) - H.base(...ta)) / 12 * (X.x * tx + X.z * tz); X.y = sl; X.normalize(); const U = new THREE.Vector3().crossVectors(Z, X);
      M.makeBasis(X, U, Z).scale(S.set(k, k * (.85 + .4 * r()), k)).setPosition(x, y, z); const [ex, ez] = at(s, d * (w + 4.5)), n = flat(ex, ez); wall.push({ k: Math.floor(r() * 3), x, z, m: M.toArray(), p: [H(ex, ez) + n[0] * (x - ex) + n[1] * (z - ez), n[0], n[1], 1] });
    }
    for (let n = 0; n < 13; n++) { const s = (r() * 2 - 1) * (LEN - 8), d = r() < .5 ? -1 : 1, [x, z] = at(s, d * (wide(s, i) + 4.2 + 5 * r() ** 2)), k = .45 + .8 * r(); const n = flat(x, z), h = H(x, z); wall.push({ k: 3 + Math.floor(r() * 3), x, z, p: [h, n[0], n[1], 0], m: M.compose(P.set(x, h - .12, z), Q.setFromUnitVectors(Y, U0.set(-n[0], 1, -n[1]).normalize()).multiply(Q2.setFromAxisAngle(Y, r() * 6.28)), S.set(k, k * (.6 + .6 * r()), k)).toArray() }); }
    if (ice) for (let n = 0; n < 170; n++) { const s = (r() * 2 - 1) * (LEN + 4), d = r() < .5 ? -1 : 1, [x, z] = at(s, d * (wide(s, i) + 2.2 + 13 * r() ** 2.2)), k = .1 + .95 * r() ** 4.5; rub.push({ k: Math.floor(r() * 8), x, z, m: M.compose(P.set(x, H(x, z) + k * (.1 + .3 * r()), z), Q.setFromEuler(E.set((r() - .5) * .9, r() * 6.28, (r() - .5) * .9)), S.set(k, k * (.75 + .4 * r()), k)).toArray() }); }      // băng vỡ rơi quanh miệng khe
  });
  const col = { ...c, hoar: 1.02, sn: '.796,.826,.84' }, A = scatter(THREE, kit, iceMat(THREE, kit, airU, NOISE, col, cv, 1), wall, [38, 130, 2600]), B = ice && scatter(THREE, ice, iceMat(THREE, ice, airU, NOISE, { ...c, gt: null }, cv, 1), rub, [16, 55, 320]), g = new THREE.Group(); g.add(A.g); if (B) g.add(B.g);
  // Hạt băng bay lên từ miệng khe gần nhất
  const N = 2600, p = new Float32Array(N * 3), q = new Float32Array(N * 3), r = rnd(5); for (let i = 0; i < N; i++) { p[i * 3] = r() * 2 - 1; p[i * 3 + 1] = r() * 2 - 1; p[i * 3 + 2] = r(); q[i * 3] = r(); q[i * 3 + 1] = r(); q[i * 3 + 2] = r(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(p, 3)); pg.setAttribute('q', new THREE.BufferAttribute(q, 3)); const pu = { tm: airU.tm, sv: airU.sv, o: { value: new THREE.Vector4() }, px: { value: 1 } };
  const spray = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: pu,
    vertexShader: `attribute vec3 q;uniform vec4 o;uniform float tm,px;varying float a;void main(){float v=5.+16.*q.x*q.x,h=70.,f=fract(q.y+tm*v/h),y=f*h-10.,s=position.x*78.,i=o.w,b=3.4*sin(s/25.+i*1.7)+1.3*sin(s/9.5+i)-3.4*sin(i*1.7)-1.3*sin(i),w=3.5*sqrt(max(0.,1.-s*s/7396.))*.7,t=b+position.y*(w+max(y,0.)*.16)+max(y,0.)*.05*sin(tm*.3+s*.1);
    vec4 m=viewMatrix*vec4(o.x+s*${DX}-t*${DZ},o.y+y,o.z+s*${DZ}+t*${DX},1.);gl_Position=projectionMatrix*m;float d=max(-m.z,.4),r=px*(.018+.03*q.z*q.z)/d;gl_PointSize=clamp(r,1.3,9.);a=min(1.,r/1.3)*smoothstep(0.,.12,f)*(1.-smoothstep(.45,1.,f))*smoothstep(.5,3.,d)*(.35+.65*step(.75,q.z));}`,
    fragmentShader: 'uniform float sv;varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.85,.93,1.)*a*(1.-smoothstep(.3,1.,d))*(.25+.75*sv),1.);}' })); spray.frustumCulled = false; g.add(spray);
  let lx = NaN, lz = NaN;
  return { g, follow(x, z) { if (Math.hypot(x - lx, z - lz) < 4) return; lx = x; lz = z; A.move(x, z); B?.move(x, z); let b = 0, e = 1e9; J.forEach((j, i) => { const d = Math.hypot(j[0] - x, j[1] - z); if (d < e) { e = d; b = i; } }); spray.visible = e < 420; pu.o.value.set(J[b][0], H.base(J[b][0], J[b][1]), J[b][1], b); pu.px.value = innerHeight * Math.min(devicePixelRatio, 2) * .9; },
    dispose() { A.dispose(); B?.dispose(); pg.dispose(); spray.material.dispose(); } };
}

/* ----- Io: bờ hồ Loki. sd(x, z): khoảng cách tới bờ, âm là trong hồ. lv: cao độ mặt hồ. crack(x, z): độ lớn vết nứt đỏ ở mặt hồ, cùng công thức với shader ----- */
export function makeShore(THREE, kit, sd, H, lv, crack, airU, NOISE, cv, [ox, oz]) {
  const list = [], M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), S = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), r = rnd(9);
  const grad = (x, z) => { const e = 1.5, a = (sd(x + e, z) - sd(x - e, z)) / (2 * e), b = (sd(x, z + e) - sd(x, z - e)) / (2 * e), l = Math.hypot(a, b) || 1; return [a / l, b / l, l]; }, snap = (x, z) => { for (let i = 0; i < 12; i++) { const d = sd(x, z), [a, b, l] = grad(x, z), k = Math.max(-25, Math.min(25, d / Math.max(l, .35))); x -= a * k; z -= b * k; if (Math.abs(d) < .15) break; } return [x, z]; };
  const s0 = snap(ox, oz), shore = [];
  for (const dir of [1, -1]) { let [x, z] = s0; for (let i = 0, run = dir > 0 ? 9 : 0; i < 420; i++) { const [a, b] = grad(x, z); if (run >= 5) { run = 0; shore.push([x, z, a, b]); } const [u, v] = snap(x - b * 1.8 * dir, z + a * 1.8 * dir); run += Math.min(4, Math.hypot(u - x, v - z)); x = u; z = v; } }
  for (const [x, z, a, b] of shore) {
    if (Math.abs(sd(x, z)) > 1) continue; const st = sm(.4, 2, H(x + a * 1.5, z + b * 1.5) - lv), k = .7 + .4 * r(), off = .7 + 1.7 * st - .7 * r(); Z.set(-a, 0, -b); X.crossVectors(Y, Z);      // mẫu: trục z quay ra hồ
    M.makeBasis(X, Y, Z).scale(S.set(k, k * (.75 + .6 * r()) * (1 + .3 * st), k)).setPosition(x - a * off, lv - .05, z - b * off);      // bờ dốc thì đẩy gờ ra phía hồ, không thì chìm trong đất
    list.push({ k: Math.floor(r() * 3), x, z, m: M.toArray() });
    if (r() < .07) { const d = 2 + 5 * r(), q = .7 + .8 * r(), px = x - a * d, pz = z - b * d; list.push({ k: 3 + Math.floor(r() * 2), x: px, z: pz, m: M.compose(P.set(px, lv - .1, pz), Q.setFromAxisAngle(Y, r() * 6.28), S.setScalar(q)).toArray() }); }      // nón phun nhỏ
    for (let n = 0; n < 1; n++) { const d = 3.5 + 16 * r() ** 1.6, u = (r() - .5) * 9, px = x - a * d - b * u, pz = z - b * d + a * u, q = .5 + 1.3 * r() ** 2, w = r() * 6.28; if (sd(px, pz) > -2.5) continue; Q.setFromAxisAngle(P.set(Math.cos(w), 0, Math.sin(w)), .08 + .42 * r() ** 2).multiply(Q2.setFromAxisAngle(Y, r() * 6.28)); list.push({ k: 5 + Math.floor(r() * 4), x: px, z: pz, m: M.compose(P.set(px, H(px, pz) + .06 * q, pz), Q, S.set(q, q, q)).toArray() }); }
  }
  // Tấm vỏ vênh lên hai bên vết nứt lớn
  let made = 0; for (let n = 0; n < 9000 && made < 420; n++) {
    const [sx, sz, a, b] = shore[Math.floor(r() * Math.min(shore.length, 190))], d = 6 + 190 * r() ** 1.3, x = sx - a * d + (r() - .5) * 9, z = sz - b * d + (r() - .5) * 9, c = crack(x, z); if (c > .25 || sd(x, z) > -3) continue; let bx = 0, bz = 0, m = 0; for (let i = 0; i < 10; i++) { const w = i * .6283, e = crack(x + 3.2 * Math.cos(w), z + 3.2 * Math.sin(w)); if (e > m) { m = e; bx = Math.cos(w); bz = Math.sin(w); } } if (m < .4) continue;
    made++; const q = 1.1 + 1.5 * r(), t = .1 + .38 * r() ** 1.5; Q.setFromAxisAngle(P.set(-bz, 0, bx), t).multiply(Q2.setFromAxisAngle(Y, r() * 6.28)); list.push({ k: 5 + Math.floor(r() * 4), x, z, m: M.compose(P.set(x, H(x, z) + q * t * .55, z), Q, S.set(q, q, q)).toArray() });      // cạnh sát vết nứt hếch lên
  }
  const A = scatter(THREE, kit, lavaMat(THREE, kit, airU, NOISE, cv, 1), list, [32, 110, 900]); let lx = NaN, lz = NaN;
  return { g: A.g, n: list.length, made, s0, follow(x, z) { if (Math.hypot(x - lx, z - lz) < 4) return; lx = x; lz = z; A.move(x, z); }, dispose: A.dispose };
}

/* ----- Triton: miệng cột phun Mahilani. Chưa ai thấy tận nơi: hố, rãnh tỏa tia và quạt bụi dựng theo giả thuyết khí nitơ bị nắng làm bay hơi dưới lớp băng trong, phá vỡ nắp băng rồi kéo bụi tối phun lên ----- */
const VR = 17, VD = 20, ringR = a => VR * (1 + .12 * Math.sin(2 * a + .6) + .07 * Math.sin(3 * a + 2) + .03 * Math.sin(7 * a));      // bán kính miệng theo hướng
export function ventShape([vx, vz, , dir], fbm) {
  const r0 = rnd(17), rays = Array.from({ length: 9 }, (_, i) => ({ a: (i + .2 + .6 * r0()) * 6.2832 / 9, L: 70 + 100 * r0(), p: r0() * 6, b: (r0() < .5 ? -1 : 1) * (.25 + .3 * r0()), rb: 34 + 26 * r0() })), wx = Math.sin(dir * Math.PI / 180), wz = -Math.cos(dir * Math.PI / 180);
  const groove = (r, a) => { let g = 0; if (r < 170) for (const q of rays) { if (r > q.L) continue; const c = q.a + .17 * Math.sin(r / 19 + q.p) * sm(12, 45, r), k = 1 - r / q.L, w = 1.2 + 1.7 * k; for (let j = 0; j < 2; j++) { if (j && r < q.rb) break; const d = a - c - (j ? q.b * (1 - Math.exp((q.rb - r) / 45)) : 0), e = r * (d - 6.2832 * Math.round(d / 6.2832)) / w; if (e * e < 7) g = Math.max(g, Math.exp(-e * e) * Math.sqrt(k)); } } return g; };      // rãnh khí chảy dưới băng, chụm về miệng
  const near = (x, z) => { const dx = x - vx, dz = z - vz, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx); return [r, a, r - ringR(a)]; };
  return { x: vx, z: vz, near,
    low(x, z) { const [r, a, t] = near(x, z); return r > 180 ? 0 : -9 * (1 - sm(-6, 62, t)) - 1.7 * groove(r, a) * sm(6, 20, t); },      // phễu lún và rãnh
    cut(x, z) { const [r, , t] = near(x, z); return t > 1.2 ? 0 : -(VD + 5 * (1 - sm(0, 11, r))) * (1 - sm(-.3, 1.1, t)); },
    dust(x, z) { const [r, a, t] = near(x, z); if (r > 2500) return 0; const u = (x - vx) * wx + (z - vz) * wz, w = (x - vx) * wz - (z - vz) * wx, n = fbm(x / 26, z / 26, 301, 4), m = fbm(u / 150, w / 11, 302, 3);
      return Math.min(1, Math.max(0, (1.05 * Math.exp(-Math.max(t, 0) / 22) + .5 * groove(r, a) + (u > 0 ? .95 * sm(0, 25, u) * Math.exp(-((w / (15 + .2 * u)) ** 2)) * Math.exp(-u / 520) : 0)) * (1 + 1.3 * n + 1.1 * m))); } };      // bụi tối: quanh miệng, trong rãnh, và quạt xuôi gió
}
export function makeVent(THREE, kit, ice, V, H, airU, NOISE, c, cv) {
  const wall = [], rub = [], X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), U = new THREE.Vector3(), P = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), r = rnd(41), at = (a, t) => { const R = ringR(a) + t; return [V.x + R * Math.cos(a), V.z + R * Math.sin(a)]; };
  const n = 13; for (let i = 0; i < n; i++) {
    const a = (i + .25 * r()) * 6.2832 / n, [x, z] = at(a, 0), p = at(a - .1, 0), q = at(a + .1, 0), l = Math.hypot(q[0] - p[0], q[1] - p[1]), tx = (q[0] - p[0]) / l, tz = (q[1] - p[1]) / l, k = .95 + .15 * r();      // trục z của mẫu quay vào lòng hố, nghiêng theo mặt phễu
    const y = H.base(x, z), [ox, oz] = [x + tz * 5, z - tx * 5]; Z.set(-tz, (y - H.base(ox, oz)) / 5, tx).normalize(); X.crossVectors(Y, Z).normalize(); U.crossVectors(Z, X);
    M.makeBasis(X, U, Z).scale(S.set(k, k * (.9 + .25 * r()), k)).setPosition(x, y + .05 + .2 * r(), z); wall.push({ k: i % 3, x, z, m: M.toArray() });
  }
  for (let i = 0; i < 30; i++) { const a = r() * 6.2832, t = 4.5 + 26 * r() ** 2, [x, z] = at(a, t), s = (.3 + .75 * r() ** 1.6) * (1 - t / 60), w = r() * 6.28, e = .06 + .5 * r() ** 1.7; Q.setFromAxisAngle(P.set(Math.cos(w), 0, Math.sin(w)), e).multiply(Q2.setFromAxisAngle(Y, r() * 6.28)); wall.push({ k: 3 + i % 4, x, z, m: M.compose(P.set(x, H(x, z) + s * (.08 + .75 * e), z), Q, S.setScalar(s)).toArray() }); }      // tấm nắp bị hất ra
  if (ice) for (let i = 0; i < 900; i++) { const a = r() * 6.2832, t = 2.5 + 75 * r() ** 2.4, [x, z] = at(a, t), k = .06 + .6 * r() ** 4.5; Q.setFromAxisAngle(P.set(Math.cos(a), 0, Math.sin(a)), (r() - .5) * .9).multiply(Q2.setFromAxisAngle(Y, r() * 6.28)); rub.push({ k: Math.floor(r() * 8), x, z, m: M.compose(P.set(x, H(x, z) + k * (.02 + .2 * r()), z), Q, S.set(k, k * (.7 + .4 * r()), k)).toArray() }); }
  const A = scatter(THREE, kit, iceMat(THREE, kit, airU, NOISE, { ...c, dw: .92 }, cv, 1), wall, [45, 150, 4500]), B = ice && scatter(THREE, ice, iceMat(THREE, ice, airU, NOISE, c, cv, 1), rub, [16, 55, 320]), g = new THREE.Group(); g.add(A.g); if (B) g.add(B.g);
  // Bụi bị khí cuốn lên từ lòng hố
  const N = 2600, p = new Float32Array(N * 3), q = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) { p[i] = r() * 2 - 1; q[i] = r(); }
  const pg = new THREE.BufferGeometry(), y0 = H.base(V.x, V.z); pg.setAttribute('position', new THREE.BufferAttribute(p, 3)); pg.setAttribute('q', new THREE.BufferAttribute(q, 3)); const pu = { tm: airU.tm, sv: airU.sv, o: { value: new THREE.Vector3(V.x, y0, V.z) }, px: { value: 1 } };
  const spray = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: pu,
    vertexShader: `attribute vec3 q;uniform vec3 o;uniform float tm,px;varying float a,b;void main(){float v=7.+20.*q.x*q.x,h=130.,f=fract(q.y+tm*v/h),y=f*h-16.,r=sqrt(q.z)*(12.+max(y,0.)*.24),w=position.x*3.1416+tm*.15*position.y;
    vec4 m=viewMatrix*vec4(o.x+cos(w)*r,o.y+y,o.z+sin(w)*r,1.);gl_Position=projectionMatrix*m;float d=max(-m.z,.4),s=px*(.02+.05*position.z*position.z)/d;gl_PointSize=clamp(s,1.3,10.);b=.7+.6*q.x;a=min(1.,s/1.3)*smoothstep(0.,.1,f)*(1.-smoothstep(.5,1.,f))*smoothstep(.5,3.,d)*.8;}`,
    fragmentShader: 'uniform float sv;varying float a,b;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.36,.3,.27)*b*(.2+.8*sv),a*(1.-smoothstep(.4,1.,d)));}' })); spray.frustumCulled = false; spray.renderOrder = 3; g.add(spray);
  let lx = NaN, lz = NaN;
  return { g, y: y0, follow(x, z) { if (Math.hypot(x - lx, z - lz) < 4) return; lx = x; lz = z; A.move(x, z); B?.move(x, z); spray.visible = Math.hypot(x - V.x, z - V.z) < 450; pu.px.value = innerHeight * Math.min(devicePixelRatio, 2) * .9; },
    dispose() { A.dispose(); B?.dispose(); pg.dispose(); spray.material.dispose(); } };
}

// Độ cao mặt trên của một mẫu, nhìn thẳng từ trên xuống: lưới N x N ô, để đứng lên được
export function topMap(g, N) {
  const p = g.attributes.position.array, ix = g.index.array; g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, sx = (N - 1) / (b.x - a.x), sz = (N - 1) / (b.z - a.z), h = new Float32Array(N * N).fill(-1e9);
  for (let t = 0; t < ix.length; t += 3) { const v = [0, 1, 2].map(q => { const o = ix[t + q] * 3; return [(p[o] - a.x) * sx, (p[o + 2] - a.z) * sz, p[o + 1]]; }), [A, B, C] = v, D = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(D) < 1e-9) continue;
    for (let j = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]))); j <= Math.min(N - 1, Math.max(A[1], B[1], C[1])); j++) for (let i = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]))); i <= Math.min(N - 1, Math.max(A[0], B[0], C[0])); i++) { const u = ((B[1] - C[1]) * (i - C[0]) + (C[0] - B[0]) * (j - C[1])) / D, w = ((C[1] - A[1]) * (i - C[0]) + (A[0] - C[0]) * (j - C[1])) / D, y = u * A[2] + w * B[2] + (1 - u - w) * C[2]; if (u >= 0 && w >= 0 && u + w <= 1 && y > h[j * N + i]) h[j * N + i] = y; } }
  return { a, sx, sz, h };
}

/* ----- Vách theo địa hình: hốc trũng Sao Thủy, hẻm Coprates và hẻm Messina. e: { f(x, z) đổi dấu ở giữa vách, on(x, z) độ rõ của vách 0..1, up(x, z) hướng lên dốc, c: tâm, R: bán kính, gap: khoảng cách hai mẫu, h: chiều cao vách của mẫu, đo giữa hai điểm cách tâm 9 m, ky: tỉ lệ chấp nhận, bend: sườn được phép cong bao nhiêu, out: đẩy ra ngoài (m), s: phóng to cả mẫu, solid: 1 là đứng lên được và không đi xuyên qua, ice: 1 là băng, near: rải tảng lở trong vòng bao xa (m), bm: độ cong luôn chấp nhận (m), sh: 1 là mẫu nghiêng theo sườn } ----- */
export function makeScarp(THREE, kit, e, H, airU, NOISE, c, cv) {
  const list = [], at = new Map(), s0 = e.s || 1, S0 = 11 * (s0 > 1 ? 2 : 1), [cx, cz] = e.c, r = rnd(83), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const free = (x, z, ux, uz, g, up) => { const G = Math.max(g, up), a = Math.floor(x / G), b = Math.floor(z / G); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) for (const p of at.get(i * 65536 + j) || []) { const dx = p[0] - x, dz = p[1] - z; if (((dx * uz - dz * ux) / g) ** 2 + ((dx * ux + dz * uz) / up) ** 2 < 1) return false; } const k = a * 65536 + b; if (!at.has(k)) at.set(k, []); at.get(k).push([x, z]); return true; };
  const n = Math.ceil(e.R / S0), f = new Float32Array((2 * n + 1) ** 2), w = 2 * n + 1; for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) f[j * w + i] = e.f(cx + (i - n) * S0, cz + (j - n) * S0);
  const cross = (a, b) => a * b < 0 && Math.abs(a - b) < .6 + e.wrap;
  for (let j = 0; j < w - 1; j++) for (let i = 0; i < w - 1; i++) {
    const a = f[j * w + i], b = f[j * w + i + 1], d = f[j * w + i + w]; let u, v; if (cross(a, b)) { u = a / (a - b); v = 0; } else if (cross(a, d)) { u = 0; v = a / (a - d); } else continue;
    const x = cx + (i - n + u) * S0, z = cz + (j - n + v) * S0; if (Math.hypot(x - cx, z - cz) > e.R || e.on(x, z) < .6) continue; const [gx, gz] = e.up(x, z); if (!free(x, z, gx, gz, e.gap * s0, e.row * s0)) continue;
    const o9 = 9 * s0, o14 = 14 * s0, hi = H(x + gx * o9, z + gz * o9), lo = H(x - gx * o9, z - gz * o9), k = (hi - lo) / e.h; if (k < e.ky[0] || k > e.ky[1] || H(x + gx * o14, z + gz * o14) < hi - 2 * s0) continue;      // vách quá thấp, quá cao hoặc nằm trên sống núi hẹp thì bỏ
    const px = x - gx * e.out * s0, pz = z - gz * e.out * s0; Z.set(-gx, 0, -gz); X.crossVectors(Y, Z); const y = (hi + lo) / 2, tx = 11 * s0 * X.x, tz = 11 * s0 * X.z; const bm = Math.max(e.h * e.bend * k, e.bm || 0); if (Math.abs(H(x + tx, z + tz) - y) > bm || Math.abs(H(x - tx, z - tz) - y) > bm) continue;      // sườn gập cong thì hai đầu mẫu sẽ chìa ra, bỏ. trục z của mẫu quay ra phía trống
    if (e.sh) X.y = Math.max(-.5, Math.min(.5, (H(x + tx, z + tz) - H(x - tx, z - tz)) / (22 * s0)));      // mép vách lên xuống theo sườn, mẫu cạnh nhau khỏi thành bậc
    M.makeBasis(X, Y, Z).scale(S.set((r() < .5 ? .95 : 1.08) * s0, k, (.92 + .16 * r()) * s0)).setPosition(px, y, pz); list.push({ k: Math.floor(r() * 3), x: px, z: pz, m: M.toArray() });
    if (Math.hypot(x - cx, z - cz) < (e.near || 420)) for (let q = 0; q < e.fall; q++) { const t = (5 + 26 * r() ** 1.5) * s0, s = (r() - .5) * 18 * s0, bx = px - gx * t - gz * s, bz = pz - gz * t + gx * s, g = (.07 + .75 * r() ** 4) * (s0 > 1 ? 2.6 : 1); Q.setFromEuler(new THREE.Euler((r() - .5) * 1.2, r() * 6.28, (r() - .5) * 1.2)); list.push({ k: 3 + Math.floor(r() * 4), x: bx, z: bz, m: M.compose(P.set(bx, H(bx, bz) + g * (.2 + .5 * r()), bz), Q, S.set(g, g * (.8 + .4 * r()), g)).toArray() }); }      // đá lở dưới chân vách
  }
  const A = scatter(THREE, kit, (e.ice ? iceMat : stoneMat)(THREE, kit, airU, NOISE, c, cv, e.op || 0), list, e.lod); let lx = NaN, lz = NaN;
  // Đứng lên được: mỗi mẫu có một bản đồ độ cao nhìn từ trên xuống, tính lúc cần
  const maps = [], near = []; let nx = NaN, nz = NaN, N = 96;
  const map = k => maps[k] ||= topMap(kit.geos[k][0], N);
  const top = (x, z) => {
    if (!(Math.hypot(x - nx, z - nz) < 11)) { nx = x; nz = z; near.length = 0; for (const o of list) { const k = o.k < 3; if (Math.hypot(o.x - x, o.z - z) < (k ? 17 * s0 : 6) + 13) near.push([o, k ? M.fromArray(o.m).clone().invert().elements : null]); } }
    let y = -1e9; for (const [o, I] of near) {
      if (!I) { const m = o.m, R = 1.5 * Math.hypot(m[0], m[1], m[2]), d = Math.hypot(x - o.x, z - o.z) / R; if (d < 1) y = Math.max(y, m[13] + R * .8 * Math.sqrt(1 - d * d)); continue; }      // tảng rời: coi như khối tròn
      const m = o.m, g = map(o.k), X = I[0] * (x - m[12]) + I[8] * (z - m[14]), Z = I[2] * (x - m[12]) + I[10] * (z - m[14]), i = (X - g.a.x) * g.sx, j = (Z - g.a.z) * g.sz, a = Math.floor(i), b = Math.floor(j); if (a < 0 || b < 0 || a >= N - 1 || b >= N - 1) continue;
      const u = i - a, w = j - b, H = g.h, q = (H[b * N + a] * (1 - u) + H[b * N + a + 1] * u) * (1 - w) + (H[(b + 1) * N + a] * (1 - u) + H[(b + 1) * N + a + 1] * u) * w; if (q > -1e3) y = Math.max(y, m[13] + q * m[5] + X * m[1]);
    } return y;
  };
  return { g: A.g, n: list.length, top: e.solid ? top : null, follow(x, z) { if (Math.hypot(x - lx, z - lz) < 6) return; lx = x; lz = z; A.move(x, z); }, dispose: A.dispose };
}
