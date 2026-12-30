'use strict';
// Czech/Slovak characters in code page 852
const CP852 = {"á": 160, "č": 159, "ď": 212, "é": 130, "ě": 216, "í": 161, "ň": 229, "ó": 162, "ř": 253, "š": 231, "ť": 156, "ú": 163, "ů": 133, "ý": 236, "ž": 167, "Á": 181, "Č": 172, "Ď": 210, "É": 144, "Ě": 183, "Í": 214, "Ň": 213, "Ó": 224, "Ř": 252, "Š": 230, "Ť": 155, "Ú": 233, "Ů": 222, "Ý": 237, "Ž": 166, "ä": 132, "ö": 148, "ü": 129, "Ä": 142, "Ö": 153, "Ü": 154, "ľ": 150, "ĺ": 146, "ŕ": 234, "ô": 147, "Ľ": 149, "Ĺ": 145, "Ŕ": 232, "Ô": 226, "ß": 225, "§": 245, "°": 248};

function encode(text) {
  return Array.from(String(text).normalize('NFC').replace(/[\u00a0\u202f]/g, ' '), (c) => {
    if (CP852[c] !== undefined) return CP852[c];
    const n = c.codePointAt(0);
    return n === 10 || (n >= 32 && n < 127) ? n : 63; // '?'
  });
}

const formatCzk = (n) =>
  n.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?=,))/g, ' ') + ' Kč';

class Receipt {
  constructor({ width = 32, codePage = 18 } = {}) {
    this.width = width;
    this.bytes = [0x1b, 0x40, 0x1b, 0x74, codePage]; // init, select code page
  }
  raw(...b) { this.bytes.push(...b); return this; }
  align(a) {
    const i = ['left', 'center', 'right'].indexOf(a);
    if (i < 0) throw new RangeError('align: left, center or right');
    return this.raw(0x1b, 0x61, i);
  }
  bold(on = true) { return this.raw(0x1b, 0x45, on ? 1 : 0); }
  text(s = '') { this.bytes.push(...encode(s), 10); return this; }
  line(c = '-') { return this.text(c.repeat(this.width)); }
  // Left text and right-aligned price; long names wrap.
  row(left, right) {
    let l = Array.from(String(left).normalize('NFC'));
    const r = typeof right === 'number' ? formatCzk(right) : String(right);
    const room = this.width - r.length - 1;
    if (room < 1) throw new RangeError('row: right column is too wide');
    while (l.length > room) {
      this.text(l.slice(0, this.width).join(''));
      l = l.slice(this.width);
    }
    return this.text(l.join('') + ' '.repeat(this.width - l.length - r.length) + r);
  }
  qr(data, size = 6) {
    const d = [...new TextEncoder().encode(data)];
    const n = d.length + 3;
    return this
      .raw(0x1d, 0x28, 0x6b, 4, 0, 49, 65, 50, 0)
      .raw(0x1d, 0x28, 0x6b, 3, 0, 49, 67, size)
      .raw(0x1d, 0x28, 0x6b, 3, 0, 49, 69, 49)
      .raw(0x1d, 0x28, 0x6b, n & 255, n >> 8, 49, 80, 48, ...d)
      .raw(0x1d, 0x28, 0x6b, 3, 0, 49, 81, 48);
  }
  cut() { return this.raw(10, 10, 10, 0x1d, 0x56, 1); }
  build() { return Uint8Array.from(this.bytes); }
}

module.exports = { Receipt, encode, formatCzk };
