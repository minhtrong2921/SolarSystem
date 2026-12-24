// Rừng thông và làng quanh cồn cát Bolonia (textures/bolonia.json). x: đông, z: nam, tính bằng mét từ chỗ đứng.
// Vị trí cây dò từ ảnh máy bay, nền nhà theo OpenStreetMap; loại cây, chiều cao cây và nhà là mô phỏng. Cây cỏ vẽ trong veg.js.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

import { makeVeg } from './veg.js';
import { makeBaelo, makeBien, onSeats } from './bien.js';

export function makeCoast(C, H, airU, hsh, V, name, sea, shore) {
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
  const ex = name === 'bolonia' ? makeBaelo(airU) : name === 'muine' && shore ? makeBien(airU, H, sea, shore, hsh, [808, 294, 801, 279, 128], C.n) : null; if (ex) g.add(ex.g);
  /* ----- cây: vị trí thật, loại cây chọn theo cỡ tán và độ cao so với biển ----- */
  let veg = null; if (V) {
    const mui = name === 'muine', t = C.t, list = [], vn = (x, z, s) => { const a = Math.floor(x), b = Math.floor(z), u = x - a, v = z - b, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); return (hsh(a, b, s) * (1 - p) + hsh(a + 1, b, s) * p) * (1 - q) + (hsh(a, b + 1, s) * (1 - p) + hsh(a + 1, b + 1, s) * p) * q; };
    for (let i = 0; i < t.length; i += 3) {
      const x = t[i] / 10, z = t[i + 1] / 10; if (ex?.over?.(x, z, 2)) continue; const wide = t[i + 2], a = hsh(i, 1, 21), b = hsh(i, 2, 21); let k, h;
      if (mui) { k = b < .3 && H(x, z) < sea + 9 ? 2 : a < (wide ? .42 : .3) ? 0 : a < (wide ? .8 : .55) ? 1 : 3; h = k === 2 ? 7 + 4 * b : k === 3 ? 1.6 + 1.5 * b : 5 + 4.5 * b; }
      else { k = wide ? (a < .72 ? 0 : 1) : a < .4 ? 1 : a < .62 ? 0 : a < .78 ? 2 : 3; h = k === 0 ? (wide ? 5.4 : 4.2) + 1.8 * b : k === 1 ? (wide ? 6 : 4.4) + 1.8 * b : k === 2 ? 3 + 1.4 * b : 1.7 + 1.1 * b; }
      list.push({ x, z, h, k });
    }
    // Cỏ cát mọc thành đám, thưa ở đỉnh cồn
    const at = (x, z, i, j) => { const m = vn(x / 17, z / 17, 81) * .65 + vn(x / 5, z / 5, 82) * .35; if (hsh(i, j, 83) > Math.min(.5, Math.max(0, m - (mui ? .55 : .52)) * 2.6) || H(x, z) < sea + 2.5 || (!mui && onSeats(x, z)) || ex?.over?.(x, z)) return null; return { s: .75 + .5 * hsh(i, j, 84), w: .85 + .95 * hsh(i, j, 85) ** 2, k: 1, l: mui ? 1 : 1.05, t: mui ? .03 : .05 }; };
    veg = makeVeg(V, list, H, airU, hsh, { curve: 1, near: 30, R: 60, tint: mui ? [[1.5, .03], [1.5, .03], [1.4, .04], [1.35, .05]] : [[1.75, .03], [1.75, .03], [1.5, .02], [1.45, .02]], bark: mui ? [[.36, .3, .25], [.36, .3, .25], [.4, .35, .28], [.32, .26, .2]] : [[.36, .23, .16], [.36, .23, .16], [.32, .29, .25], [.28, .23, .18]], grass: { n: 4200, R: 46, step: .5, far: [[1, 1.3, 40, [26, 44, 95, 115]], [2, 1.9, 80, [92, 114, 220, 260]]], gain: [1.4, 1.35, 1.25], at } });
    g.add(veg.g);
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
  return { g, ex, follow: (x, z) => veg?.follow(x, z), floor: (x, z) => ex ? ex.floor(x, z) : -1e9, block: (x, z, y) => !!ex && (ex.solid(x, z) || ex.floor(x, z) > y + .75), update: (...a) => ex?.update(...a), dispose() { veg?.dispose(); ex?.dispose(); for (const m of all) { m.geometry.dispose(); m.material.dispose(); m.dispose?.(); } } };
}
