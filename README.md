# Amer Karim - Loci and Constructions

The locus chapter of the Thanawiya geometry course as a working page: the shape of the locus each
condition gives, the perpendicular bisector of a segment as an equation, and the points where two
conditions hold at once.

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the
tests cannot drift apart.

## What it does

- **The shape from the condition**: five conditions of the course, each answered with the shape it
  produces and the reason in Arabic. Equal distances from two points give the perpendicular bisector of
  the segment; equal distances from two intersecting lines give the two angle bisectors; a fixed distance
  from a point gives a circle; a fixed distance from a line gives two parallel lines; and a fixed
  distance from a segment gives the two parallel lines with a semicircle at each end.
- **The perpendicular bisector**: from the coordinates of A and B, the midpoint, the length of AB, the
  slope of the bisector (the negative reciprocal of AB, with the vertical and horizontal cases handled
  without a division by zero) and the equation itself, written as `x = k` or `y = k` or `y = mx + c`
  with the coefficient left off when it is 1 and the sign carried properly.
- **Two conditions at once**: the points that are a distance r from A and at the same distance from A
  and B. That is a circle meeting the perpendicular bisector, solved exactly: the distance from A to the
  line decides whether there are no points, one point (the foot of the perpendicular) or two, and the
  two points are placed along the line at the square root of `r squared minus d squared` from the foot.
- Refusals: a condition outside the list, two identical points, a zero or missing radius, a malformed
  point and a coordinate that is not a number all raise a clear Arabic message instead of a made-up
  answer.

## Run the tests

```bash
npm test
```

Node 18, 20 and 22 are tested in CI (`.github/workflows/ci.yml`), which also checks that the page still
loads `lib.js` and does not take its own square roots.

## Files

- `lib.js` - the condition table, the bisector, the circle and the two-condition intersection, no DOM.
- `index.html` - the page, Arabic, right to left, calling `lib.js`.
- `test/loci.test.mjs` - the suite.

## Live

https://amerkarim996.github.io/Amer-Karim-Loci-and-Constructions/

## License

MIT, Amer Karim.
