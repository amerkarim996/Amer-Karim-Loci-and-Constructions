(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Locus = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CONDITIONS = [
    {
      id: 'points', ar: 'على بعدين متساويين من نقطتين',
      shape: 'المحور العمودي للقطعة الواصلة بين النقطتين',
      reason: 'كل نقطة على بعد متساوٍ من النقطتين، فالمحل هو الخط العمودي على القطعة في منتصفها.'
    },
    {
      id: 'lines', ar: 'على بعدين متساويين من خطين متقاطعين',
      shape: 'المنصفان العموديان للزاويتين بين الخطين',
      reason: 'الخطان بيقسموا المستوى لأربع زوايا، ولكل زاوية منصف، والمحل هو المنصفين المتعامدين.'
    },
    {
      id: 'point', ar: 'على بعد ثابت من نقطة',
      shape: 'دائرة مركزها النقطة ونصف قطرها البعد',
      reason: 'البعد الثابت عن نقطة واحدة هو تعريف الدائرة نفسها.'
    },
    {
      id: 'line', ar: 'على بعد ثابت من خط',
      shape: 'خطان موازيان للخط، واحد على كل ناحية',
      reason: 'كل نقطة بعيدة عن الخط بنفس المسافة بتقع على أحد الخطين الموازيين له.'
    },
    {
      id: 'segment', ar: 'على بعد ثابت من قطعة مستقيمة',
      shape: 'شكل مستدير الطرفين: خطان موازيان للقطعة ونصف دائرتين على طرفيها',
      reason: 'فوق القطعة وتحتها خطان موازيان، وعند الطرفين بتتحول المسافة لدائرة حول الطرف.'
    }
  ];

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function point(p, name) {
    if (!p || typeof p !== 'object') throw new Error('نقطة غير صالحة: ' + name);
    return { x: num(p.x, name + ' (x)'), y: num(p.y, name + ' (y)') };
  }

  function positive(v, name, msg) {
    if (v === undefined || v === null) throw new Error(msg);
    num(v, name);
    if (v <= 0) throw new Error(msg);
    return v;
  }

  // a tidy number for an equation: at most four decimals, no trailing zeros
  function tidy(v) {
    if (Object.is(v, -0)) v = 0;
    var r = Math.round(v * 10000) / 10000;
    return String(r);
  }

  // " - 2" or " + 2", and nothing at all for a zero
  function shift(v) {
    if (v === 0) return '';
    return v > 0 ? ' - ' + tidy(v) : ' + ' + tidy(-v);
  }

  // " + 2" or " - 2" for an intercept
  function plus(v) {
    if (v === 0) return '';
    return v > 0 ? ' + ' + tidy(v) : ' - ' + tidy(-v);
  }

  // "(x - 1) squared" for a bracket, and a bare "x squared" when the shift is zero
  function squared(letter, v) {
    if (v === 0) return letter + '\u00b2';
    return '(' + letter + shift(v) + ')\u00b2';
  }

  // the coefficient in front of x: nothing for 1, a bare minus for -1
  function coefficient(m) {
    if (m === 1) return '';
    if (m === -1) return '-';
    return tidy(m);
  }

  function describe(id) {
    for (var i = 0; i < CONDITIONS.length; i++) {
      if (CONDITIONS[i].id === id) {
        var c = CONDITIONS[i];
        return { id: c.id, ar: c.ar, shape: c.shape, reason: c.reason };
      }
    }
    throw new Error('الشرط ده مش في القائمة');
  }

  function list() {
    return CONDITIONS.map(function (c) { return { id: c.id, ar: c.ar }; });
  }

  // the locus of the points equidistant from A and B is the perpendicular bisector of AB
  function bisector(A, B) {
    var a = point(A, 'النقطة الأولى');
    var b = point(B, 'النقطة الثانية');
    if (a.x === b.x && a.y === b.y) throw new Error('النقطتين لازم يكونوا مختلفين');
    var mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    var length = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
    var out = { midpoint: mid, length: length, a: a, b: b };
    if (a.y === b.y) {
      out.vertical = true;
      out.horizontal = false;
      out.slope = null;
      out.equation = 'x = ' + tidy(mid.x);
    } else if (a.x === b.x) {
      out.vertical = false;
      out.horizontal = true;
      out.slope = 0;
      out.equation = 'y = ' + tidy(mid.y);
    } else {
      var m = (a.x - b.x) / (b.y - a.y);
      var c = mid.y - m * mid.x;
      out.vertical = false;
      out.horizontal = false;
      out.slope = m;
      out.intercept = c;
      out.equation = 'y = ' + coefficient(m) + 'x' + plus(c);
    }
    return out;
  }

  // the locus of the points a fixed distance from a point is a circle
  function circle(center, radius) {
    var c = point(center, 'المركز');
    var r = positive(radius, 'نصف القطر', 'نصف القطر لازم يكون أكبر من صفر');
    return {
      center: c,
      radius: r,
      equation: squared('x', c.x) + ' + ' + squared('y', c.y) + ' = ' + tidy(r * r),
      area: Math.PI * r * r,
      perimeter: 2 * Math.PI * r
    };
  }

  // two conditions at once: the points at distance r from A that are also equidistant from A and B
  function intersect(A, B, radius) {
    var a = point(A, 'النقطة الأولى');
    var b = point(B, 'النقطة الثانية');
    if (a.x === b.x && a.y === b.y) throw new Error('النقطتين لازم يكونوا مختلفين');
    var r = positive(radius, 'نصف القطر', 'نصف القطر لازم يكون أكبر من صفر');
    var a1 = 2 * (b.x - a.x);
    var b1 = 2 * (b.y - a.y);
    var c1 = b.x * b.x + b.y * b.y - a.x * a.x - a.y * a.y;
    var denominator = Math.sqrt(a1 * a1 + b1 * b1);
    var signed = (a1 * a.x + b1 * a.y - c1) / denominator;
    var d = Math.abs(signed);
    var foot = { x: a.x - signed * a1 / denominator, y: a.y - signed * b1 / denominator };
    var out = { distance: d, radius: r, foot: foot, count: 0, points: [] };
    if (d > r + 1e-12) {
      out.count = 0;
      out.note = 'الشرطين مابيتقابلوش: أقرب نقطة للخط أبعد من نصف القطر.';
      return out;
    }
    var ux = -b1 / denominator;
    var uy = a1 / denominator;
    if (Math.abs(d - r) <= 1e-12) {
      out.count = 1;
      out.points = [foot];
      out.note = 'الشرطين بيتقابلوا في نقطة واحدة، وهي قاعدة العمود من النقطة على المحور.';
      return out;
    }
    var t = Math.sqrt(r * r - d * d);
    out.count = 2;
    out.points = [
      { x: foot.x + t * ux, y: foot.y + t * uy },
      { x: foot.x - t * ux, y: foot.y - t * uy }
    ];
    out.note = 'الشرطين بيتقابلوا في نقطتين، واحدة على كل ناحية من المحور.';
    return out;
  }

  return { list: list, describe: describe, bisector: bisector, circle: circle, intersect: intersect };
}));
