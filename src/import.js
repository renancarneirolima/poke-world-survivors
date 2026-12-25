let loaded = '';
const allowed = { has: (n) => !!library[n] };
const wanted = /^(?:.*\/)?(\d{4})\/(AnimData\.xml|[a-z0-9_-]+-Anim\.png)$/i;
const importActions = [
  'idle',
  'walk',
  'shoot',
  'attack',
  'special',
  'strike',
  'hurt',
  'swing',
  'charge',
  'sleep',
  'hop',
];
function valid(path) {
  let m = path.match(wanted);
  return m && allowed.has(+m[1]) && !/\/\d{4}\/\d{4}\//.test('/' + path);
}
function cache() {
  return new Promise((ok, no) => {
    let r = indexedDB.open('pws-motion', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('sets');
    r.onerror = () => no(r.error);
    r.onsuccess = () => ok(r.result);
  });
}
async function restore() {
  try {
    let db = await cache(),
      r = db.transaction('sets').objectStore('sets').get('art');
    r.onsuccess = () => {
      if (r.result && !busy) install(r.result, false);
    };
  } catch {}
}
let busy = false;
function status(s) {
  loaded = s;
  let el = document.getElementById('status');
  if (el) el.textContent = s;
}
async function install(data, persist = true) {
  busy = true;
  status('Lendo animações…');
  try {
    let used = new Map(),
      count = 0,
      full = 0;
    for (let [path, file] of data) {
      if (!path.endsWith('animdata.xml')) continue;
      let id = parseInt(path),
        base = path.slice(0, -12),
        doc = new DOMParser().parseFromString(await file.text(), 'text/xml'),
        defs = new Map(),
        clips = {};
      for (let a of doc.querySelectorAll('Anim')) {
        let val = (k) => a.querySelector(k)?.textContent.trim() || '';
        defs.set(val('Name').toLowerCase(), val);
      }
      async function read(name, depth = 0) {
        if (depth > 5) return;
        if (clips[name]) return clips[name];
        let val = defs.get(name);
        if (!val) return;
        let ref = val('CopyOf').toLowerCase();
        if (ref) return (clips[name] = await read(ref, depth + 1));
        let key = base + name + '-anim.png',
          blob = data.get(key),
          w = +val('FrameWidth'),
          h = +val('FrameHeight');
        if (!blob || !w || !h) return;
        // Metadados bastam para montar a animação. Só o personagem em uso decodifica o PNG.
        if (blob.size < 33 || blob.size > 4000000 || w < 1 || h < 1) return;
        const head = new DataView(await blob.slice(0, 24).arrayBuffer());
        if (head.getUint32(0) !== 0x89504e47 || head.getUint32(12) !== 0x49484452) return;
        const width = head.getUint32(16),
          height = head.getUint32(20),
          n = width / w,
          rows = height / h;
        if (
          !Number.isInteger(n) ||
          !Number.isInteger(rows) ||
          !n ||
          !rows ||
          n > 100 ||
          rows > 16 ||
          width * height > 16000000
        )
          return;
        let a = [...doc.querySelectorAll('Anim')].find(
          (x) => x.querySelector('Name')?.textContent.trim().toLowerCase() === name,
        );
        let d = [...a.querySelectorAll('Duration')].map((x) => +x.textContent);
        let total = 0,
          ends = Array.from({ length: n }, (_, j) => (total += Math.max(1, d[j] || 7))),
          hit = Math.max(0, Math.min(n - 1, +(val('HitFrame') || val('RushFrame') || Math.floor(n / 2))));
        used.set(key, blob);
        return (clips[name] = {
          blob,
          d: Array.from({ length: n }, (_, i) => Math.max(1, d[i] || 7)),
          w,
          h,
          rows,
          total,
          ends,
          release: Math.min(0.8, (ends[hit - 1] || 0) / total),
        });
      }
      try {
        for (const name of importActions) await read(name);
        let idle = clips.idle || clips.walk,
          attack = clips.shoot || clips.attack || clips.special || clips.strike || clips.swing;
        if (!idle) continue;
        const prior = motion(id);
        custom[id] = {
          offset: 0,
          portraits: prior.portraits,
          clips: {
            ...prior.clips,
            Walk: clips.walk || idle,
            Idle: idle,
            Swing: clips.swing || prior.clips.Swing,
            Hop: clips.hop || prior.clips.Hop,
            Charge: clips.charge || prior.clips.Charge,
            Strike: clips.strike || prior.clips.Strike,
            Attack: clips.attack || prior.melee,
            Shoot: attack || prior.attack,
            Hurt: clips.hurt || prior.hurt,
            Sleep: clips.sleep || prior.clips.Sleep,
          },
          melee: clips.attack || prior.melee,
          idle,
          walk: clips.walk || idle,
          attack: attack || prior.attack,
          hurt: clips.hurt || prior.hurt,
          base: Math.max(idle.w, idle.h),
        };
        used.set(path, file);
        count++;
        if (count % 40 === 0) status('Formas carregadas · ' + count);
        if (clips.walk && attack) full++;
      } catch {}
    }
    if (!count) {
      status('Nenhuma animação válida. Escolha a pasta sprite ou o ZIP com AnimData.xml e os PNGs.');
      return;
    }
    let info = count + (count === 1 ? ' forma · ' : ' formas · ') + full + ' com caminhada e ataque';
    if (persist)
      try {
        let db = await cache(),
          tx = db.transaction('sets', 'readwrite'),
          os = tx.objectStore('sets'),
          prev = os.get('art');
        prev.onsuccess = () => os.put(new Map([...(prev.result || []), ...used]), 'art');
        await new Promise((ok, no) => {
          tx.oncomplete = ok;
          tx.onabort = no;
        });
      } catch {
        info += ' · só nesta sessão';
      }
    status(info);
  } finally {
    busy = false;
  }
}
async function ingest(input) {
  if (busy) return;
  status('Abrindo arquivos…');
  try {
    let data = new Map(),
      list = Array.from(input.files),
      add = (path, f) => {
        if (valid(path)) data.set(path.toLowerCase().split('/').slice(-2).join('/'), f);
      };
    if (!list.length) return;
    if (input === zip) {
      await readArchive(list[0], add);
    } else for (let f of list) add(f.webkitRelativePath, f);
    await install(data);
  } catch {
    status('Não foi possível ler o arquivo. Tente a pasta extraída.');
  }
  input.value = '';
}
files.onchange = () => ingest(files);
zip.onchange = () => ingest(zip);

// Resolva os nomes alternativos no XML antes de escolher quais PNGs extrair.
async function readArchive(file, add) {
  const slice = async (a, n) => new Uint8Array(await file.slice(a, a + n).arrayBuffer());
  const tail = await slice(Math.max(0, file.size - 65557), 65557);
  const word = (bytes, i) => bytes[i] + 256 * bytes[i + 1];
  const long = (bytes, i) => word(bytes, i) + 65536 * word(bytes, i + 2);
  let i = tail.length - 22;
  while (i >= 0 && long(tail, i) !== 0x06054b50) i--;
  if (i < 0) throw Error('ZIP');
  let len = long(tail, i + 12),
    start = long(tail, i + 16);
  if (start === 0xffffffff || len === 0xffffffff) {
    let loc = i - 20;
    if (loc < 0 || long(tail, loc) !== 0x07064b50) throw Error('ZIP64');
    const ext = await slice(long(tail, loc + 8), 56);
    len = long(ext, 40);
    start = long(ext, 48);
  }
  if (len > 100000000 || len + start > file.size) throw Error('Índice do ZIP');
  const directory = await slice(start, len),
    decode = new TextDecoder(),
    jobs = new Map();
  let sum = 0;
  for (let j = 0; j + 46 <= directory.length && long(directory, j) === 0x02014b50;) {
    const n = word(directory, j + 28),
      name = decode.decode(directory.subarray(j + 46, j + 46 + n));
    const size = long(directory, j + 24),
      z = long(directory, j + 20),
      method = word(directory, j + 10),
      offset = long(directory, j + 42);
    if (valid(name) && size < 4000000 && z < 4000000 && (method === 8 || method === 0)) {
      jobs.set(name.toLowerCase().split('/').slice(-2).join('/'), { name, size, z, method, offset });
    }
    j += 46 + n + word(directory, j + 30) + word(directory, j + 32);
  }
  const required = new Set();
  async function extract({ name, size, z, method, offset }) {
    sum += size;
    if (sum > 240000000) throw Error('Conjunto de animações grande demais');
    const local = await slice(offset, 30);
    if (long(local, 0) !== 0x04034b50) throw Error('Entrada inválida');
    const buf = await slice(offset + 30 + word(local, 26) + word(local, 28), z);
    const data = method === 0 ? buf : fflate.inflateSync(buf, { out: new Uint8Array(size) });
    const file = new Blob([data], { type: name.toLowerCase().endsWith('.png') ? 'image/png' : 'text/xml' });
    add(name, file);
    return file;
  }
  async function batch(list, fn, message) {
    for (let k = 0; k < list.length; k += 20) {
      await Promise.all(list.slice(k, k + 20).map(fn));
      if (!(k % 200)) status(message + ' · ' + Math.round((100 * k) / list.length) + '%');
    }
  }
  const xml = [...jobs.keys()].filter((k) => k.endsWith('animdata.xml'));
  await batch(
    xml,
    async (path) => {
      const file = await extract(jobs.get(path));
      const doc = new DOMParser().parseFromString(await file.text(), 'text/xml');
      const refs = new Map();
      for (const a of doc.querySelectorAll('Anim')) {
        const get = (k) => a.querySelector(k)?.textContent.trim().toLowerCase();
        refs.set(get('Name'), get('CopyOf'));
      }
      for (let action of importActions) {
        for (let i = 0; i < 5 && refs.get(action); i++) action = refs.get(action);
        const job = jobs.get(path.slice(0, -12) + action + '-anim.png');
        if (job) required.add(job);
      }
    },
    'Lendo conjuntos',
  );
  await batch([...required], extract, 'Lendo animações');
}
