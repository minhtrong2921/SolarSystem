// Rừng thông và làng quanh cồn cát Bolonia (textures/bolonia.json). x: đông, z: nam, tính bằng mét từ chỗ đứng.
// Vị trí cây dò từ ảnh máy bay, nền nhà theo OpenStreetMap; dáng cây, chiều cao cây và nhà là mô phỏng.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

export function makeCoast(C, H, airU, hsh) {
  const g = new THREE.Group(), all = [];
  const lit = extra => {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, airU); const V = '#include <common>\nvarying vec3 wp,lp;uniform vec3 pc;uniform float cv0;';
      s.vertexShader = s.vertexShader.replace('#include <common>', V).replace('#include <project_vertex>', `vec4 q=vec4(transformed,1.);lp=position;
        #ifdef USE_INSTANCING
        q=instanceMatrix*q;
        #endif
        wp=(modelMatrix*q).xyz;vec2 o=wp.xz-pc.xz;wp.y-=dot(o,o)/12742000.;vec4 mvPosition=viewMatrix*vec4(wp,1.);gl_Position=projectionMatrix*mvPosition;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 wp,lp;uniform vec3 fc,pc;uniform float fk;
        float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat dd=length(wp-pc);' + extra)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fc,1.-exp(-dd*fk));');
    }; m.customProgramCacheKey = () => extra; return m;
  };
  const add = m => { g.add(m); all.push(m); return m; };
  /* ----- cây thông: tán dẹt và rộng, càng xa càng ít mặt ----- */
  const crown = (det, trunk) => {
    const a = new THREE.IcosahedronGeometry(1, det), p = a.attributes.position, P = [], N = [], K = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), r = .86 + .3 * hsh(Math.round(x * 40), Math.round(z * 40 + y * 90), 5), k = .42 + .58 * Math.max(0, y * .5 + .5);
      P.push(x * r, .62 + (y > 0 ? .38 : .3) * y * r, z * r); const l = Math.hypot(x, y + .25, z); N.push(x / l, (y + .25) / l, z / l); K.push(k, k, k);
    }
    if (trunk) for (let i = 0; i < 5; i++) { const w = i / 5 * 6.283, v = w + 1.2566, q = (a, y, r) => { P.push(Math.cos(a) * r, y, Math.sin(a) * r); N.push(Math.cos(a), 0, Math.sin(a)); K.push(.9, .55, .4); }; q(w, -.05, .07); q(w, .6, .05); q(v, .6, .05); q(w, -.05, .07); q(v, .6, .05); q(v, -.05, .07); }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return o;
  };
  const leaf = lit('if(dd<500.){float a=n3(wp*2.3),b=n3(wp*7.),c=dd<120.?n3(wp*19.):.5;bool tr=lp.y<.6&&length(lp.xz)<.09;if(dd<220.&&!tr){float e=abs(dot(normalize(vNormal),normalize(vViewPosition))),k=1.-smoothstep(120.,220.,dd);if(e<k*(.62*c*b+.3*c+.12*b))discard;}diffuseColor.rgb*=mix(.35+.5*a+.75*b*b+.95*(c-.45),1.,smoothstep(250.,500.,dd));}');
  const sets = {}, t = C.t; for (let i = 0; i < t.length; i += 3) { const x = t[i] / 10, z = t[i + 1] / 10, d = Math.hypot(x, z), lod = d < 130 ? 0 : d < 350 ? 1 : 2, k = lod + ':' + Math.floor((Math.atan2(z, x) / Math.PI + 1) * (lod ? 5 : 2)); (sets[k] ||= []).push([x, z, t[i + 2]]); }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), geo = [crown(2, 1), crown(1, 0), crown(0, 0)];
  for (const k in sets) {
    const lod = +k[0], l = sets[k], m = add(new THREE.InstancedMesh(geo[lod], leaf, l.length));
    l.forEach(([x, z, wide], i) => { const a = hsh(i, lod, 21), b = hsh(i, lod, 22), h = 3.2 + 2.6 * a, r = (wide ? 3.6 : 2) + .7 * b; M.compose(new THREE.Vector3(x, H(x, z) - .15, z), Q.setFromAxisAngle(Y, a * 40), new THREE.Vector3(r, h, r)); m.setMatrixAt(i, M); m.setColorAt(i, c.setRGB(.085 + .045 * b, .135 + .035 * a, .05 + .02 * b)); });
    m.castShadow = m.receiveShadow = !lod; m.computeBoundingSphere();
  }
  /* ----- nhà trong làng: tường trắng, mái bằng hoặc ngói ----- */
  const P = [], N = [], K = [], put = (p, n, k) => { P.push(...p); N.push(...n); K.push(k.r, k.g, k.b); };
  C.b.forEach((b, i) => {
    const p = []; for (let k = 1; k < b.length; k += 2) p.push([b[k], b[k + 1]]); if (p.length < 3) return; let A = 0; p.forEach((a, k) => { const q = p[(k + 1) % p.length]; A += a[0] * q[1] - q[0] * a[1]; });
    const s = A > 0 ? 1 : -1, y = Math.min(...p.map(a => H(a[0], a[1]))) - .3, top = y + .3 + b[0], w = new THREE.Color().setHSL(.1, .2, .72 + .14 * hsh(i, 1, 31)), roof = new THREE.Color(hsh(i, 2, 31) < .45 ? '#a5603f' : '#cfc7b8');
    p.forEach((a, k) => { const q = p[(k + 1) % p.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, n = [s * (q[1] - a[1]) / l, 0, -s * (q[0] - a[0]) / l], v = [[a[0], y, a[1]], [q[0], y, q[1]], [q[0], top, q[1]], [a[0], top, a[1]]]; for (const e of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) put(v[e], n, w); });
    for (const f of THREE.ShapeUtils.triangulateShape(p.map(a => new THREE.Vector2(...a)), [])) { const [a, q, r] = f.map(k => p[k]), up = (q[0] - a[0]) * (r[1] - a[1]) - (q[1] - a[1]) * (r[0] - a[0]) < 0; for (const e of up ? [a, q, r] : [a, r, q]) put([e[0], top, e[1]], [0, 1, 0], roof); }
  });
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); hg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); add(new THREE.Mesh(hg, lit('')));
  return { g, dispose() { for (const m of all) { m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } } };
}
