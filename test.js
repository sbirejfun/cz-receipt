const test = require('node:test');
const assert = require('node:assert');
const { Receipt, encode, formatCzk } = require('./index.js');
const body = (r) => Buffer.from(r.build()).subarray(5).toString('latin1');

test('Czech text matches CP852', () =>
  assert.deepEqual(encode('Příliš žluťoučký kůň úpěl ďábelské ódy'), [80, 253, 161, 108, 105, 231, 32, 167, 108, 117, 156, 111, 117, 159, 107, 236, 32, 107, 133, 229, 32, 163, 112, 216, 108, 32, 212, 160, 98, 101, 108, 115, 107, 130, 32, 162, 100, 121]));
test('unknown characters become ?', () => assert.deepEqual(encode('😀'), [63]));
test('CZK format', () => assert.equal(formatCzk(1234567.5), '1 234 567,50 Kč'));
test('rows fill the width', () =>
  assert.equal(body(new Receipt({ width: 20 }).row('Kava', 55)).length, 21));
test('long names wrap', () => {
  const lines = body(new Receipt({ width: 20 }).row('x'.repeat(30), 55)).trimEnd().split('\n');
  assert.deepEqual(lines.map((l) => l.length), [20, 20]);
});
test('QR length header', () =>
  assert.ok(body(new Receipt().qr('abc')).includes('\x1d(k\x06\x001P0abc')));
