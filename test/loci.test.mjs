import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const L = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('every condition in the list names its shape', () => {
  const list = L.list();
  assert.equal(list.length, 5);
  const seen = new Set();
  for (const c of list) {
    assert.ok(c.ar && c.ar.length > 5, `missing Arabic wording for ${c.id}`);
    assert.ok(!seen.has(c.id), `duplicate id ${c.id}`);
    seen.add(c.id);
    const d = L.describe(c.id);
    assert.ok(d.shape && d.reason && d.reason.length > 10);
  }
});

test('equal distances from two points give the perpendicular bisector', () => {
  const r = L.bisector({ x: 0, y: 0 }, { x: 4, y: 0 });
  near(r.midpoint.x, 2);
  near(r.midpoint.y, 0);
  near(r.length, 4);
  assert.equal(r.vertical, true);
  assert.equal(r.equation, 'x = 2');
});

test('a vertical pair of points gives a horizontal bisector', () => {
  const r = L.bisector({ x: 0, y: 0 }, { x: 0, y: 4 });
  assert.equal(r.horizontal, true);
  near(r.slope, 0);
  assert.equal(r.equation, 'y = 2');
});

test('a slanted pair gives a slanted bisector with the negative reciprocal slope', () => {
  const r = L.bisector({ x: 0, y: 0 }, { x: 2, y: 2 });
  near(r.slope, -1);
  near(r.intercept, 2);
  assert.equal(r.equation, 'y = -x + 2');
});

test('the bisector is written without a stray one in front of the x', () => {
  const r = L.bisector({ x: 0, y: 0 }, { x: 2, y: -2 });
  assert.equal(r.equation, 'y = x - 2');
  const s = L.bisector({ x: 0, y: 0 }, { x: 3, y: 1 });
  assert.equal(s.equation, 'y = -3x + 5');
});

test('the midpoint of the bisector is the midpoint of the segment', () => {
  const r = L.bisector({ x: -2, y: 5 }, { x: 4, y: -1 });
  near(r.midpoint.x, 1);
  near(r.midpoint.y, 2);
  near(r.length, Math.sqrt(72));
});

test('a fixed distance from a point is a circle', () => {
  const c = L.circle({ x: 1, y: -2 }, 3);
  assert.equal(c.equation, '(x - 1)² + (y + 2)² = 9');
  near(c.area, Math.PI * 9);
  near(c.perimeter, 2 * Math.PI * 3);
});

test('a circle at the origin carries no brackets', () => {
  assert.equal(L.circle({ x: 0, y: 0 }, 2).equation, 'x² + y² = 4');
  assert.equal(L.circle({ x: -1, y: 0 }, 2).equation, '(x + 1)² + y² = 4');
});

test('two conditions can meet in two points', () => {
  const r = L.intersect({ x: 0, y: 0 }, { x: 4, y: 0 }, 3);
  assert.equal(r.count, 2);
  near(r.distance, 2);
  near(r.points[0].x, 2);
  near(r.points[1].x, 2);
  near(Math.abs(r.points[0].y), Math.sqrt(5));
  near(r.points[0].y, -r.points[1].y);
});

test('a radius equal to the distance touches the line once', () => {
  const r = L.intersect({ x: 0, y: 0 }, { x: 4, y: 0 }, 2);
  assert.equal(r.count, 1);
  near(r.points[0].x, 2);
  near(r.points[0].y, 0);
});

test('a radius shorter than the distance meets nothing', () => {
  const r = L.intersect({ x: 0, y: 0 }, { x: 4, y: 0 }, 1);
  assert.equal(r.count, 0);
  assert.equal(r.points.length, 0);
  assert.match(r.note, /مابيتقابلوش/);
});

test('every intersection point really is equidistant and really is r away', () => {
  const a = { x: 1, y: 2 }, b = { x: 7, y: 4 }, r = 5;
  const out = L.intersect(a, b, r);
  assert.equal(out.count, 2);
  for (const p of out.points) {
    near(Math.hypot(p.x - a.x, p.y - a.y), r, 1e-9);
    near(Math.hypot(p.x - a.x, p.y - a.y), Math.hypot(p.x - b.x, p.y - b.y), 1e-9);
  }
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => L.describe('circle'), /الشرط ده مش في القائمة/);
  assert.throws(() => L.bisector({ x: 1, y: 1 }, { x: 1, y: 1 }), /النقطتين لازم يكونوا مختلفين/);
  assert.throws(() => L.bisector(null, { x: 1, y: 1 }), /نقطة غير صالحة/);
  assert.throws(() => L.bisector({ x: 'a', y: 1 }, { x: 1, y: 1 }), /قيمة غير صالحة/);
  assert.throws(() => L.circle({ x: 0, y: 0 }, 0), /نصف القطر لازم يكون أكبر من صفر/);
  assert.throws(() => L.circle({ x: 0, y: 0 }), /نصف القطر لازم يكون أكبر من صفر/);
  assert.throws(() => L.intersect({ x: 0, y: 0 }, { x: 0, y: 0 }, 2), /النقطتين لازم يكونوا مختلفين/);
  assert.throws(() => L.intersect({ x: 0, y: 0 }, { x: 4, y: 0 }, -1), /نصف القطر لازم يكون أكبر من صفر/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Locus.bisector, 'function');
  assert.equal(sandbox.Locus.bisector({ x: 0, y: 0 }, { x: 4, y: 0 }).equation, 'x = 2');
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not solve the geometry itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Locus\.describe/);
  assert.match(page, /Locus\.bisector/);
  assert.match(page, /Locus\.list/);
  assert.match(page, /Locus\.intersect/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /Math\.sqrt/);
  assert.doesNotMatch(inline, /Math\.hypot/);
});
