// Testa a perseguição com a geometria da partida, sem carregar a arte.
module.exports = (run) => {
  run(`
    mapSeed = 284; clock = 0; W = 1152; H = 648; difficulty = 1;
    p = { x: 0, y: 0, r: 12, hp: 100, max: 100, angle: 0 };
    resetField();
    function walker(x, y, uid = 1) {
      return { x, y, uid, hp: 100, s: 92, r: 12, types: [0] };
    }
    function chase(h, start, end, count = 1) {
      p.x = h.x + end[0]; p.y = h.y + end[1];
      settleTerrain(p);
      en = Array.from({ length: count }, (_, i) => {
        const e = walker(h.x + start[0] + (i % 4) * 28, h.y + start[1] - Math.floor(i / 4) * 26, i);
        settleTerrain(e);
        return e;
      });
      for (let frame = 0; frame < 1800 && en.length; frame++) {
        clock += 1 / 90;
        for (const e of en) {
          e.prev = { x: e.x, y: e.y };
          advanceWild(e, e.s / 90, angle(e, p));
        }
        spreadHorde();
        for (const e of en) {
          settleTerrain(e, 1 / 90);
          assert.equal(wallFraction(h, e.prev, e), 1, 'atravessou uma parede');
        }
        en = en.filter(e => !wildContact(e, dist(e, p)));
      }
      assert.equal(en.length, 0, 'não alcançou o alvo em ' + h.key);
    }
    const home = district(0, 0).find(h => h.tutorial);
    // Da direita para a esquerda a primeira parede da lista é a mais distante.
    const east = { x: home.x + 100, y: home.y - 45 };
    const west = { x: home.x - 100, y: east.y };
    assert.equal(wallFraction(home, east, west, footRadius), 35 / 200);
    assert(wallFraction(home, east, west, footRadius, true) < 1);
    const edge = home.y - 101 - footRadius;
    assert.equal(wallFraction(home, { x: east.x, y: edge }, { x: west.x, y: edge }, footRadius, true), 1);
    chase(home, [0, -160], [0, -45]);
    chase(home, [-15, -54], [-24, -151]);
    const tower = district(0, 0).find(h => h.kind === -2);
    assert(!wildBarrier(walker(tower.x - 55, tower.y - 44), { x: tower.x + 55, y: tower.y - 44 }));
    chase(tower, [-130, -44], [130, -44]);
    chase(tower, [-80, 0], [80, 0]);
    // As colunas e a casa formam dois obstáculos seguidos.
    chase(district(100, 4)[0], [0, -170], [0, -46]);
    const seen = new Set();
    for (let i = 0; i < 150 && seen.size < 6; i++) {
      const h = district(i, 4)[0];
      if (h?.site !== 'maze') continue;
      const shape = JSON.stringify(mazeWalls(h));
      if (seen.has(shape)) continue;
      seen.add(shape);
      for (let i = 0; i < 100; i++) {
        const a = { x: h.x - 115, y: h.y - 110 + i * 2 };
        const b = { x: h.x + 80 - i * 2, y: h.y + 110 };
        assert.equal(wallFraction(h, a, b, footRadius, true) < 1, wallFraction(h, a, b, footRadius) < 1);
      }
      chase(h, [0, -161], [0, 0]);
      chase(h, [-64, -64], [0, -165]);
      if (seen.size === 1) chase(h, [-50, -155], [0, 0], 12);
    }
    assert.equal(seen.size, 6);
    const flyer = walker(home.x, home.y - 125);
    flyer.types = [5];
    advanceWild(flyer, 1, Math.PI / 2);
    assert(!flyer.detour);
    assert.equal(flyer.y, home.y - 124);
    const direct = walker(0, 0);
    p.x = 75; p.y = 0;
    advanceWild(direct, 1, 0.41);
    assert.equal(direct.angle, 0.41);
  `);
  console.log('OK · perseguição pela porta, farol, colunas, seis labirintos e fila sem cruzar paredes');
};
