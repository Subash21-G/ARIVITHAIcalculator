import { DatabaseSync } from 'node:sqlite';
import { readFileSync, existsSync, statSync, createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { gzipSync } from 'node:zlib';
const root = resolve('dist/arivithai-calculator/browser');
const raw = readFileSync(resolve(root, 'foods.json'));
const compressed = gzipSync(raw);
const catalog = JSON.parse(raw);
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('001.sql', import.meta.url), 'utf8'));
db.exec('BEGIN');
const insert = (table, count) =>
  db.prepare('INSERT INTO ' + table + ' VALUES(' + Array(count).fill('?').join(',') + ')');
const src = insert('NutritionDataSources', 4),
  defs = insert('NutrientDefinitions', 3),
  food = insert('Foods', 6),
  nutrient = insert('FoodNutrients', 3),
  portion = insert('FoodServingSizes', 3),
  alias = insert('FoodAliases', 2);
for (const [i, name] of ['SR Legacy', 'FNDDS'].entries())
  src.run(i, name, 'https://fdc.nal.usda.gov/download-datasets/', catalog.date);
for (const [k, v] of Object.entries(catalog.defs)) defs.run(k, ...v);
function dictionary(table) {
  const map = new Map(),
    add = insert(table, 2);
  return (name) => {
    if (!map.has(name)) {
      map.set(name, map.size + 1);
      add.run(map.size, name);
    }
    return map.get(name);
  };
}
const category = dictionary('FoodCategories'),
  prep = dictionary('FoodPreparationTypes');
for (const f of catalog.foods) {
  food.run(f.id, f.name, category(f.category), prep(f.state), Number(!!f.survey), 100);
  for (const [key, value] of Object.entries(f.n)) nutrient.run(f.id, key, value);
  for (const [key, value] of Object.entries(f.units)) portion.run(f.id, key, value);
  for (const key of new Set(f.aliases.split(' ').filter(Boolean))) alias.run(f.id, key);
}
db.exec('COMMIT;PRAGMA query_only=ON');
const search = db.prepare(
  'SELECT id,name FROM Foods WHERE instr(lower(name),lower(?)) OR id IN (SELECT food FROM FoodAliases WHERE instr(lower(alias),lower(?))) ORDER BY name,id LIMIT 30 OFFSET ?',
);
const byId = new Map(catalog.foods.map((f) => [f.id, f]));
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain',
};
let requests = 0;
setInterval(() => (requests = 0), 60000).unref();
createServer((req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'GET' && req.method !== 'HEAD') return res.writeHead(405).end();
  try {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    if (pathname.startsWith('/api/')) {
      if (++requests > 120) return res.writeHead(429, { 'Retry-After': '60' }).end();
      const q = (searchParams.get('q') || '').slice(0, 100);
      const offset = Number(searchParams.get('offset') || 0);
      if (!Number.isSafeInteger(offset) || offset < 0) return res.writeHead(400).end();
      const result =
        pathname === '/api/foods'
          ? search.all(q, q, offset)
          : pathname.startsWith('/api/foods/')
            ? byId.get(pathname.slice(11))
            : null;
      return res
        .writeHead(result ? 200 : 404, { 'Content-Type': 'application/json' })
        .end(JSON.stringify(result || null));
    }
    if (pathname === '/foods.json' && req.headers['accept-encoding']?.includes('gzip'))
      return res
        .writeHead(200, {
          'Content-Type': 'application/json',
          'Content-Encoding': 'gzip',
          Vary: 'Accept-Encoding',
        })
        .end(compressed);
    const file = resolve(root, '.' + (extname(pathname) ? pathname : '/index.html'));
    if (
      !file.startsWith(root + sep) ||
      !Object.hasOwn(types, extname(file)) ||
      !existsSync(file) ||
      !statSync(file).isFile()
    )
      return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': types[extname(file)] + '; charset=utf-8' });
    createReadStream(file)
      .on('error', () => res.destroy())
      .pipe(res);
  } catch {
    res.writeHead(400).end();
  }
}).listen(Number(process.env.PORT || 4300), '127.0.0.1', () =>
  console.log('Nutrition ready on ' + (process.env.PORT || 4300)),
);
