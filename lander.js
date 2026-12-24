// Mẫu khối đơn giản của những gì Apollo 17, Venera 13 và Huygens để lại. Chỉ hiện khi chưa tải xong hoặc không tải được mẫu chi tiết trong models/ (xem dressRelic, dressLander ở models.js). Gốc ở mặt đất
export function makeApollo17(THREE) {
  const M = (color, roughness = .8, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const gold = M('#8f6224', .45, .35, { emissive: '#1c1002', flatShading: true }), black = M('#2a2927', .7, .1), silver = M('#a9a8a4', .5, .3), white = M('#a9a69f'), tyre = M('#77756f', .9), olive = M('#5f5b42');
  const add = (to, geo, mat, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; to.add(o); return o; };
  const rod = (to, a, b, r, mat) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), o = add(to, new THREE.CylinderGeometry(r, r, d.length(), 10), mat); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; };
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  // Tầng đáp: thân tám cạnh rộng 4,2 m, bốn chân dang 9,4 m
  const lm = new THREE.Group(), body = add(lm, new THREE.CylinderGeometry(2.2, 2.2, 1.65, 8, 3), gold, 0, 2.2); body.rotation.y = Math.PI / 8;
  { const p = body.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .02 * Math.sin(x * 9 + y * 13 + z * 7); p.setXYZ(i, x * k, y, z * k); } body.geometry.computeVertexNormals(); }
  add(lm, new THREE.CylinderGeometry(2.1, 2.2, .1, 8), black, 0, 3.07).rotation.y = Math.PI / 8; add(lm, new THREE.CylinderGeometry(.42, .75, 1, 24, 1, true), M('#4a4642', .6, .3, { side: THREE.DoubleSide }), 0, .95);
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group(); g.rotation.y = i * Math.PI / 2; lm.add(g);
    rod(g, [2.1, 2.95, 0], [4.35, .12, 0], .09, gold); rod(g, [1.95, 1.5, .9], [3.55, 1.1, 0], .045, gold); rod(g, [1.95, 1.5, -.9], [3.55, 1.1, 0], .045, gold); rod(g, [1.95, 2.95, .9], [2.75, 2.1, 0], .04, black); rod(g, [1.95, 2.95, -.9], [2.75, 2.1, 0], .04, black);
    add(g, new THREE.CylinderGeometry(.47, .4, .14, 20), gold, 4.35, .07);
    if (i === 2) { for (const z of [-.23, .23]) rod(g, [2.35, 2.85, z], [4.1, .75, z], .025, silver); for (let k = 0; k < 9; k++) { const t = k / 8; rod(g, [2.35 + 1.75 * t, 2.85 - 2.1 * t, -.23], [2.35 + 1.75 * t, 2.85 - 2.1 * t, .23], .018, silver); } add(g, box(.8, .06, .9), silver, 2.35, 3.02); }      // thang ở chân phía tây
  }
  // Xe tự hành: dài 3,1 m, bánh lưới đường kính 0,82 m
  const car = new THREE.Group(); add(car, box(.95, .12, 2.7), silver, 0, .55); add(car, box(.9, .16, .75), white, 0, .68, -1.1); add(car, box(.85, .5, .3), white, 0, .92, 1.2);
  for (const x of [-.92, .92]) for (const z of [-1.14, 1.14]) { const w = add(car, new THREE.TorusGeometry(.32, .1, 10, 28), tyre, x, .41, z); w.rotation.y = Math.PI / 2; w.scale.z = 1.15; add(car, new THREE.CylinderGeometry(.22, .22, .12, 20), silver, x, .41, z).rotation.z = Math.PI / 2; const f = add(car, new THREE.CylinderGeometry(.5, .5, .3, 20, 1, true, Math.PI / 2 - 1.1, 2.2), M('#8a3420', .7, 0, { side: THREE.DoubleSide }), x, .43, z); f.rotation.set(0, 0, Math.PI / 2); f.rotation.order = 'ZYX'; rod(car, [x, .41, z], [Math.sign(x) * .4, .52, z], .04, silver); }
  for (const x of [-.38, .38]) { add(car, box(.5, .05, .45), olive, x, .82, .15); add(car, box(.5, .55, .05), olive, x, 1.08, .4).rotation.x = .12; }
  rod(car, [0, .7, -1.35], [0, 1.75, -1.35], .025, silver); const dish = add(car, new THREE.SphereGeometry(.48, 24, 8, 0, 6.29, 0, .75), M('#c9b27a', .6, .2, { side: THREE.DoubleSide }), 0, 1.45, -1.35); dish.rotation.x = Math.PI; add(car, box(.3, .22, .2), white, .35, 1.2, -1.35); rod(car, [.35, .7, -1.35], [.35, 1.2, -1.35], .025, silver);
  return { lm, car };
}
// Tàu Venera 13: vòng đế có răng, khoang cầu, đĩa hãm và ăng ten xoắn, cao khoảng 2 m
export function makeVenera(THREE) {
  const M = (color, roughness = .7, metalness = .2, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o }), pale = M('#b9b2a4'), steel = M('#8a857b', .5, .4), dark = M('#4b4640');
  const g = new THREE.Group(), add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, cyl = (a, b, h, n = 32, open) => new THREE.CylinderGeometry(a, b, h, n, 1, open);
  add(new THREE.TorusGeometry(.86, .13, 14, 48), steel, 0, .16, 0).rotation.x = Math.PI / 2;
  for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI, t = add(new THREE.ConeGeometry(.045, .12, 4), pale, 1.02 * Math.cos(a), .16, 1.02 * Math.sin(a)); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.cos(a), 0, Math.sin(a))); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * Math.PI, p = new THREE.Vector3(.82 * Math.cos(a), .22, .82 * Math.sin(a)), q = new THREE.Vector3(.42 * Math.cos(a), .72, .42 * Math.sin(a)), d = q.clone().sub(p), o = add(cyl(.03, .03, d.length(), 8), steel, 0, 0, 0); o.position.copy(p).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
  add(new THREE.SphereGeometry(.48, 36, 24), pale, 0, .92, 0); add(cyl(.5, .5, .06), steel, 0, .92, 0);
  add(cyl(1.05, 1.05, .04, 48), pale, 0, 1.42, 0); add(cyl(.4, .4, .52), pale, 0, 1.68, 0); add(cyl(.46, .4, .06), steel, 0, 1.96, 0); add(cyl(.1, .1, .3, 16), dark, .56, .95, 0).rotation.z = Math.PI / 2; add(cyl(.1, .1, .3, 16), dark, -.56, .95, 0).rotation.z = Math.PI / 2;
  const p = []; for (let i = 0; i <= 120; i++) { const t = i / 120, a = t * 18 * Math.PI; p.push(new THREE.Vector3(.44 * Math.cos(a), 1.46 + .48 * t, .44 * Math.sin(a))); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 400, .012, 5), steel, 0, 0, 0);
  return { venera: g };
}
// Tàu Huygens: thân dẹt rộng 1,3 m, vỏ dưới cong, vành có cánh nhỏ để xoay khi rơi
export function makeHuygens(THREE) {
  const M = (color, roughness = .7, metalness = .2) => new THREE.MeshStandardMaterial({ color, roughness, metalness }), shell = M('#b58a4a', .6, .3), foil = M('#c9a55e', .45, .5), grey = M('#9a948a', .5, .4), dark = M('#3b332b');
  const g = new THREE.Group(), add = (geo, mat, x, y, z) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; }, cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n), box = (a, b, c) => new THREE.BoxGeometry(a, b, c);
  add(new THREE.LatheGeometry([[0, -.12], [.3, -.09], [.5, -.01], [.61, .1], [.65, .2]].map(([x, y]) => new THREE.Vector2(x, y)), 48), shell, 0, 0, 0).material.side = THREE.DoubleSide;
  add(cyl(.65, .65, .05, 48), grey, 0, .22, 0); add(new THREE.LatheGeometry([[.63, .24], [.55, .36], [.4, .43], [0, .45]].map(([x, y]) => new THREE.Vector2(x, y)), 48), foil, 0, 0, 0).material.side = THREE.DoubleSide;
  for (let i = 0; i < 36; i++) { const a = i / 36 * 2 * Math.PI, o = add(box(.05, .06, .008), grey, .675 * Math.cos(a), .19, .675 * Math.sin(a)); o.rotation.y = -a + .5; }
  add(cyl(.14, .14, .1), dark, .1, .49, -.1); add(box(.2, .1, .14), grey, -.22, .47, .12); for (const [x, z] of [[.28, .22], [-.24, -.24]]) add(cyl(.018, .018, .3, 10), grey, x, .56, z); add(box(.12, .12, .1), dark, .6, .28, 0);
  g.children.forEach(o => o.position.y += .02); g.rotation.order = 'YXZ'; g.rotation.z = .06; return { huygens: g };
}
