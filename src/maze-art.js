// A planta física também é a máscara da arte. A perspectiva só desloca
// o topo dos muros, sem arrastar a base nem estreitar o caminho jogável.
const mazeArt = (() => {
  const cache = new Map();
  // Piso, sombra, face, copa e reflexos variam por bioma.
  const colors = [
    '665c62 73676b 827780 312838 443642 564751 685962 908698 9da7c4 c0cde6 dfe8fa f2f6ff f6b976',
    'cd9d6c d7ab73 eabc80 473342 854544 a55941 bb6d50 e18b61 ff9b74 ffb080 ffcd9c fce4bc fbf49e',
    'a58757 ba9561 d3b577 1b3531 204b36 306442 568439 85aa42 699532 91b542 b5cf51 dbec79 fff8a3',
    '9d7655 b78f60 d4a470 0f3034 154635 1d6541 347f44 57a249 37984a 4fb456 81ce5e aae569 f5845b',
    '544663 675672 796586 201f39 2e2948 45335d 5a4073 795777 544489 76619c 986eb4 c895dd f2e78c',
    '5c607c 777796 9293aa 21243f 323451 414567 536181 737494 92aadd b5cff2 d4eafe f4f8ff 8feaf8',
    '794948 88504a a75b4f 271e34 3c273a 503240 6d4245 7c5356 704952 91575b a76958 d58b61 ffbe55',
    'a77b56 c39460 d6a373 453034 63413c 875242 9e6647 b88658 bf8d55 d2a466 e6bf7d f9dc97 bbf566',
  ].map(ramp);
  function bake(o, biomeId) {
    const walls = mazeWalls(o);
    const key = biomeId + ':' + walls.join('|');
    if (cache.has(key)) return cache.get(key);
    const c = colors[biomeId], snow = biomeId === 0 || biomeId === 5;
    const hedge = [2, 3, 4].includes(biomeId);
    const floor = cv(184, 184), ctx = floor.getContext('2d');
    const rows = Array.from({ length: 6 }, (_, i) => {
      const sprite = cv(180, 60);
      return { sprite, pen: sprite.getContext('2d'), y: -75 + i * 32 };
    });
    const shape = new Uint8Array(184 * 184);
    for (const [x, y, w, h] of walls) {
      for (let j = y - h; j < y + h; j++) {
        const start = (j + 92) * 184 + x + 92 - w;
        shape.fill(1, start, start + w * 2);
      }
    }
    const solid = (x, y) => shape[(y + 92) * 184 + x + 92];
    // Pequenas pedras no chão e sombra projetada na base dos muros.
    ctx.translate(92, 92);
    for (let y = -85; y <= 89; y++) {
      for (let x = -85; x <= 87; x++) {
        const n = seed(x, y);
        if (x < 85 && y < 85) {
          const worn = seed(x >> 2, y >> 2) * 0.32 + n * 0.6 + ((x + y) & 1) * 0.14;
          ctx.fillStyle = c[worn < 0.4 ? 0 : worn > 0.78 ? 2 : 1];
          ctx.fillRect(x, y, 1, 1);
        }
        if (solid(x - 2, y - 4)) {
          ctx.fillStyle = '#17132665';
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    // Projeta cada coluna sólida uma vez. As juntas das peças vizinhas
    // desaparecem e a neve pode escorrer pela face em comprimentos variados.
    for (let x = -85; x < 85; x++) {
      for (let y = -85; y < 85; y++) {
        if (!solid(x, y)) continue;
        const first = y;
        while (solid(x, y + 1)) y++;
        const foot = y + 1;
        const layer = rows[Math.round((foot + 75) / 32)];
        const ledge = 15, cap = first - ledge + Math.floor(seed(x >> 1, first) * 2);
        const drift = seed(x, foot);
        const brim = foot - ledge + Math.floor(drift * 2) + (snow && drift < 0.09 ? 4 : 0);
        for (let j = cap; j <= foot; j++) {
          const z = Math.min(foot - 1, Math.max(first, j + ledge));
          const left = !solid(x - 1, z), right = !solid(x + 1, z);
          const top = j < brim;
          const d = (x + j) & 1, large = seed(x >> 1, j >> 1);
          const noise = large * 0.5 + seed(x, j) * 0.3 + d * 0.2;
          let tone;
          if (top) {
            tone = 8 + Math.floor((snow ? 0.53 + noise * 0.42 : noise) * 4);
            if (j === brim - 1 || right) tone = 8;
            if (j === cap + 1 || left) tone = 11;
            if (hedge && noise > 0.87) tone = 12;
          } else {
            const sun = noise + (foot - j) * 0.029;
            tone = sun < 0.48 ? 4 : sun < 0.77 ? 5 : sun < 0.97 ? 6 : 7;
            if (!snow && !hedge && (j === foot - 7 || (x + (j < foot - 7 ? 0 : 6)) % 14 === 0)) tone = 4;
            if (seed(x + 32, j) > 0.991 && j < foot - 2) tone = 12;
            if (j === foot - 1) tone = 4;
          }
          if (j === cap || j === foot || (right || left) && (!top || j < brim - 2)) tone = 3;
          // Os recortes ao longo do eixo Y mantêm o personagem atrás
          // apenas da fileira que está entre ele e a câmera.
          const row = top ? rows[Math.ceil((z + 75) / 32)] : layer;
          row.pen.fillStyle = c[tone];
          row.pen.fillRect(x + 90, j - row.y + 55, 1, 1);
        }
      }
    }
    const art = { floor, rows };
    if (cache.size >= 16) cache.delete(cache.keys().next().value);
    cache.set(key, art);
    return art;
  }
  function draw(g, o, actors, biomeId = biomeAt(o.x, o.y).id) {
    const art = bake(o, biomeId);
    g.drawImage(art.floor, o.x - 92, o.y - 92);
    for (const row of art.rows)
      actors.push({ type: 'parapet', x: o.x, y: o.y + row.y, sprite: row.sprite });
  }
  function wall(g, e) {
    g.drawImage(e.sprite, e.x - 90, e.y - 55);
  }
  return { draw, wall };
})();
