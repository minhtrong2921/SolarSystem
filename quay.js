// Bờ kè sông Sài Gòn (textures/quay.bin, dựng bằng Blender): tường đá, lối đi lát gạch, bậc xuống nước, cọc buộc tàu, lan can.
// Mép nước lấy từ OpenStreetMap; kiểu dáng gần đúng
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
export const gunzip = z => new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export async function loadQuay() {
  const [m, z] = await Promise.all(['json', 'bin'].map(e => fetch('textures/quay.' + e).then(r => { if (!r.ok) throw Error('quay ' + r.status); return e === 'json' ? r.json() : r.arrayBuffer(); }))), bin = await gunzip(z), o = m.n * 28, g = new THREE.BufferGeometry(), A = THREE.InterleavedBufferAttribute;
  const f = new THREE.InterleavedBuffer(new Float32Array(bin, 0, m.n * 7), 7), i8 = new THREE.InterleavedBuffer(new Int8Array(bin, 0, o), 28), u8 = new THREE.InterleavedBuffer(new Uint8Array(bin, 0, o), 28);
  g.setAttribute('position', new A(f, 3, 0)); g.setAttribute('quv', new A(f, 2, 3)); g.setAttribute('normal', new A(i8, 3, 20, true)); g.setAttribute('fl', new A(u8, 1, 23, false)); g.setAttribute('cc', new A(u8, 3, 24, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(bin, o, m.i), 1));
  return { g, plant: m.plant, line: m.line.map(l => { const p = []; for (let i = 0; i < l.length; i += 2) p.push([l[i] / 10, l[i + 1] / 10]); return p; }) };
}
// patch: gắn sương, bóng nhà, đèn đường (city.js)
export function makeQuay(Q, patch, airU) {
  const m = patch(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }), [['#include <color_fragment>', `
    vec3 qc=pow(vc,vec3(2.2));float qd=length(wp-pc),wet=1.;
    #define JN(x,w) (1.-smoothstep(w,w+fwidth(x),abs(fract(x+.5)-.5)))
    if(vk>.5&&vk<1.5){vec2 g=qu/.6;vec2 id=floor(g);float r=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5),fw=max(fwidth(g.x),fwidth(g.y)),near=1.-smoothstep(.25,.9,fw);
      float band=step(mod(qu.x,7.2),.6),side=step(qu.y,1.1)+step(6.5,qu.y),tac=step(4.7,qu.y)*step(qu.y,5.3);
      qc=mix(qc,vec3(.23,.215,.2),max(band*mix(.35,1.,near),min(side,1.))*.75);qc=mix(qc,vec3(.62,.43,.1),tac*.8);
      qc*=mix(1.,.86+.26*r,near);qc*=mix(1.,.93+.16*texture2D(gt,qu*.013).r,1.);
      if(tac>.5){vec2 k=fract(qu/.1)-.5;qc*=1.-.25*smoothstep(.36,.42,length(k))*(1.-smoothstep(3.,14.,qd));}
      qc*=1.-.5*near*max(JN(g.x,.012),JN(g.y,.012));
      qc*=.8+.32*smoothstep(.3,.62,texture2D(gt,wp.xz*.021+.3).r);}
    else if(vk>1.5){float y=qu.y,c=y/.55,ro=floor(c),x=qu.x/1.5+.5*mod(ro,2.),r=fract(sin(dot(vec2(floor(x),ro),vec2(41.3,17.7)))*24634.6),near=1.-smoothstep(.2,.8,max(fwidth(x),fwidth(c)));
      qc*=mix(1.,.8+.34*r,near);qc*=1.-.55*near*max(JN(c,.022),JN(x,.01));float s=texture2D(gt,vec2(qu.x*.11,y*.006)).r,h=y+.35*s;
      qc=mix(qc,qc*vec3(.6,.57,.5),smoothstep(-.35,-.8,h)*.8);qc=mix(qc,vec3(.045,.06,.022),smoothstep(-.95,-1.3,h)*.85);qc*=.72+.5*s;}
    diffuseColor.rgb=qc;`], ['#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*cityLamp(vec3(wp.x,max(wp.y,0.),wp.z))*.6;']], 'vc=cc;vk=fl;qu=quv;', 'varying vec3 vc;varying float vk;varying vec2 qu;'), f = m.onBeforeCompile;
  m.onBeforeCompile = s => { f(s); s.vertexShader = 'attribute vec3 cc;attribute float fl;attribute vec2 quv;\n' + s.vertexShader; if (!/uniform sampler2D gt/.test(s.fragmentShader)) s.fragmentShader = 'uniform sampler2D gt;\n' + s.fragmentShader; };
  const o = new THREE.Mesh(Q.g, m); o.receiveShadow = true; return o;
}
