// Sao băng (mô phỏng). Hướng tỏa, tốc độ, số vệt mỗi giờ và ngày cao điểm theo Tổ chức Sao băng Quốc tế (IMO); vị trí từng vệt là ngẫu nhiên.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const D = Math.PI / 180, MORE = 40, MAX = 24;      // MORE: vẽ dày hơn thật bấy nhiêu lần
// sl: kinh độ Mặt Trời lúc cao điểm, ra/de: điểm tỏa, v: km/giây, zhr: số vệt mỗi giờ khi điểm tỏa ở đỉnh đầu, up/down: tăng và giảm nhanh chậm quanh cao điểm
const SHOWERS = [{ sl: 262.2, ra: 112.3, de: 32.5, v: 35, zhr: 150, up: .3, down: .8 }];

export function makeMeteors(sky, SK) {
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); geo.setIndex([0, 1, 2, 0, 2, 3]);
  const pool = Array.from({ length: MAX }, () => {
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { A: { value: new THREE.Vector3() }, B: { value: new THREE.Vector3() }, w: { value: 1 }, k: { value: 1 } },
      vertexShader: 'uniform vec3 A,B;uniform float w;varying vec2 q;void main(){q=position.xy;vec3 p=mix(A,B,position.x),s=normalize(cross(B-A,p));p+=s*position.y*w*mix(.35,1.,position.x);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform float k;varying vec2 q;void main(){float y=1.-abs(q.y),h=pow(q.x,1.5);vec3 c=mix(vec3(.45,.8,.75),vec3(1.,.97,.88),h);gl_FragColor=vec4(c*k*h*pow(y,1.6)*smoothstep(1.,.985,q.x),1.);}' }));
    m.frustumCulled = false; m.visible = false; m.renderOrder = 47; m.life = 0; sky.add(m); return m;
  });
  let last = performance.now();
  const spawn = (R, sh) => {
    const m = pool.find(m => !m.visible); if (!m) return; let p, alt; const u = new THREE.Vector3();
    do { const a = Math.random() * 2 * Math.PI, y = .2 + .8 * Math.random(); alt = Math.asin(y); u.set(Math.cos(a) * Math.cos(alt), y, Math.sin(a) * Math.cos(alt)); p = u.angleTo(R); } while (p < .3 || p > 2.1);
    m.p0 = u.clone(); m.ax = R.clone().cross(u).normalize(); m.sp = sh.v / 100 * Math.sin(alt) * Math.sin(p);      // rad/giây, sao băng sáng ở độ cao khoảng 100 km
    m.dur = .5 + .9 * Math.random() ** 1.5; m.t = 0; const b = Math.random(); m.br = .6 + 1.4 * b ** 3; m.visible = true;
  };
  return {
    pool, hold: 0,
    tick(o) {
      if (this.hold) return; const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now;
      for (const m of pool) if (m.visible) {
        m.t += dt; const x = m.t / m.dur; if (!o || x > 1.25) { m.visible = false; continue; }
        const e = Math.min(x, 1) * m.dur * m.sp, s = Math.max(0, x - .85) * m.dur * m.sp, u = m.material.uniforms; u.B.value.copy(m.p0).applyAxisAngle(m.ax, e + .002).multiplyScalar(SK); u.A.value.copy(m.p0).applyAxisAngle(m.ax, Math.min(s, e)).multiplyScalar(SK);
        u.w.value = SK * 2 * Math.tan(o.fov * D / 2) / o.H * (1.1 + .7 * m.br); u.k.value = 2.2 * m.br * Math.min(1, x * 6) * Math.min(1, (1.25 - x) * 4) * o.dark;
      }
      if (!o || o.dark < .4) return; const { O, E, Eph } = o, g = Eph.V.sub(E.pos.sun, E.pos.earth), c = Math.cos(23.4393 * D), s = Math.sin(23.4393 * D), sl = (Math.atan2(g[1] * c + g[2] * s, g[0]) / D + 360) % 360;
      for (const h of SHOWERS) {
        const d = (sl - h.sl + 540) % 360 - 180; if (Math.abs(d) > 8) continue;
        const R = Eph.toLocal(O, [Math.cos(h.de * D) * Math.cos(h.ra * D), Math.cos(h.de * D) * Math.sin(h.ra * D), Math.sin(h.de * D)]); if (R[1] <= 0) continue;
        const n = h.zhr * 10 ** (-(d < 0 ? h.up : h.down) * Math.abs(d)) * R[1] * MORE / 3600 * Math.min(6, Math.max(1, o.rate)); if (Math.random() < n * dt) spawn(new THREE.Vector3(...R), h);
      }
    }
  };
}
