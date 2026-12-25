// Phi hành gia dựng bằng các khối đơn giản, cao khoảng 1,9 m. Gốc tọa độ ở gót chân, mặt quay về -z (hướng bắc)
export function makeAstronaut(THREE) {
  const M = (color, roughness = .85, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const suit = M('#e6e3dc'), grey = M('#8d9097'), dark = M('#3b3d43'), red = M('#c2402c'), visor = M('#c98d2a', .18, .35, { emissive: '#2c1a04' }), lamp = M('#fff', .4, 0, { emissive: '#bfe3ff', emissiveIntensity: .9 });
  const add = (to, geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; to.add(o); return o; };
  const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 18), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), ball = r => new THREE.SphereGeometry(r, 28, 20), cyl = (r, h) => new THREE.CylinderGeometry(r, r, h, 20);
  const joint = (to, x, y, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; };
  const root = new THREE.Group(), hip = joint(root, 0, .93), chest = joint(hip, 0, .08);
  // Thân, ba lô, mũ
  add(hip, ball(.2), suit, 0, 0, 0, 1.12, .8, .9); add(hip, cyl(.215, .05), grey, 0, .1, 0, 1.08, 1, .88);
  add(chest, cap(.215, .24), suit, 0, .25, 0, 1.18, 1, .88);
  add(chest, box(.46, .62, .2), suit, 0, .3, .27); add(chest, box(.38, .1, .22), grey, 0, .64, .27); add(chest, box(.3, .22, .02), grey, 0, .3, .375); add(chest, box(.47, .03, .205), red, 0, .5, .27);
  add(chest, box(.24, .15, .07), grey, 0, .27, -.2); for (let i = 0; i < 3; i++) add(chest, cyl(.014, .02), i ? dark : red, -.06 + i * .06, .3, -.24).rotation.x = Math.PI / 2;
  add(chest, new THREE.TorusGeometry(.15, .03, 10, 28), grey, 0, .5, 0).rotation.x = Math.PI / 2;
  const head = joint(chest, 0, .67); add(head, ball(.2), suit); add(head, ball(.182), visor, 0, -.005, -.046, .95, .86, 1); for (const s of [-1, 1]) add(head, cyl(.045, .05), grey, s * .2, 0, 0).rotation.z = Math.PI / 2; add(head, box(.07, .035, .05), lamp, .13, .15, -.1);
  // Tay và chân, mỗi bên hai khớp
  const limb = s => {
    const arm = joint(chest, s * .31, .42), fore = joint(arm, 0, -.29); add(arm, ball(.1), suit); add(arm, cap(.078, .17), suit, 0, -.15); add(arm, cyl(.082, .035), red, 0, -.13);
    add(fore, ball(.074), grey); add(fore, cap(.07, .14), suit, 0, -.13); add(fore, cyl(.074, .03), grey, 0, -.225); add(fore, ball(.068), dark, 0, -.285, -.01, .85, 1.15, 1);
    const leg = joint(hip, s * .115, -.04), shin = joint(leg, 0, -.4); add(leg, cap(.108, .24), suit, 0, -.18); add(leg, cyl(.112, .035), red, 0, -.2);
    add(shin, ball(.094), grey, 0, 0, -.01); add(shin, cap(.092, .2), suit, 0, -.19); add(shin, cyl(.1, .09), grey, 0, -.37); add(shin, box(.16, .1, .3), dark, 0, -.44, -.045); return { arm, fore, leg, shin, s };
  }, L = limb(-1), R = limb(1);
  let ph = 0, k = 0, air = 0, t = 0;
  // sit: 0 đứng, 1 ngồi. v: tốc độ (m/s), up: đang ở trên không, low: trọng lực yếu nên bước nhún cao hơn
  const pose = (dt, v, up, low, sit = 0) => {
    t += dt; const m = Math.min(1, dt * 9), run = Math.min(1, v / 9); k += (Math.min(1, v / 2.2) - k) * m; air += (up - air) * m; ph += dt * (low ? 3.6 : 5.2) * Math.min(1, v / 2) * (1 + run * 1.1);
    const A = (.5 + .35 * run) * k * (1 - air);
    for (const q of [L, R]) {
      const c = Math.sin(ph + (q.s > 0 ? Math.PI : 0)), d = Math.cos(ph + (q.s > 0 ? Math.PI : 0));
      q.leg.rotation.x = c * A + air * (q.s > 0 ? .55 : .1); q.shin.rotation.x = -(.12 * k + Math.max(0, d) * (.75 + .5 * run) * k) * (1 - air) - air * .75;
      q.arm.rotation.x = -c * A * .8 - air * .5; q.arm.rotation.z = q.s * (.16 + .03 * Math.sin(t * 1.4) + air * .45); q.fore.rotation.x = .22 + .5 * run * k + .3 * air;
      if (sit > .001) { const e = (o, a) => o.rotation.x += (a - o.rotation.x) * sit; e(q.leg, 1.4); e(q.shin, -1.4); e(q.arm, .4); e(q.fore, .22); }
    }
    hip.position.y = .93 + (Math.abs(Math.cos(ph)) - .5) * (low ? .1 : .045) * k * (1 - air) - .32 * sit; chest.rotation.x = -(.05 * k + .17 * run); chest.rotation.y = Math.sin(ph) * .07 * k; head.rotation.x = .1 * run; chest.scale.y = 1 + .006 * Math.sin(t * 1.7);
  };
  const cloth = [suit, grey, red].map(m => [m, m.color.clone()]), dim = { value: 1 }; let was = 1;      // dim: áo tối lại bao nhiêu khi nắng gắt, dùng chung với bộ đồ chi tiết. nen: ép vùng quá sáng của áo bao nhiêu, 0 là để máy ảnh tự lo
  pose(0, 0, 0, false); return { root, pose, dim, nen: { value: 1 }, tone(k) { if (Math.abs(k - was) > .004) { was = dim.value = k; for (const [m, c] of cloth) m.color.copy(c).multiplyScalar(k); } }, eye: { value: 0 }, fade: { value: 1 }, vis: { Z: { value: new THREE.Color(0) }, H: { value: new THREE.Color(0) }, G: { value: new THREE.Color(0) } }, joints: { hip, chest, head, L, R } };      // eye 1: nhìn từ mắt, bỏ mũ để không che tầm nhìn; fade: 1 là rõ, 0 là tan hết khi máy quay lại sát
}
