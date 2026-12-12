/**
 * Local QR Code generator for short booking identifiers. Builds byte-mode data, error-correction bytes and positioning patterns, then masks data modules.
 */
// QR Code Model 2, version 3-L, byte mode, mask 0. Ticket identifiers are short ASCII strings.
export function ticketMatrix(value) {
  const size = 29,
    data = [],
    bits = [],
    append = (n, k) => {
      for (let i = k - 1; i >= 0; i--) bits.push((n >>> i) & 1);
    };
  // Encode the booking identifier into QR byte-mode data.
  const bytes = new TextEncoder().encode(value);
  if (bytes.length > 53) throw Error("Ticket identifier too long");
  append(4, 4);
  append(bytes.length, 8);
  for (const b of bytes) append(b, 8);
  append(0, Math.min(4, 440 - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let i = 0; i < bits.length; i += 8)
    data.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
  for (let i = 0; data.length < 55; i++) data.push(i % 2 ? 0x11 : 0xec);
  // Galois-field multiplication for Reed-Solomon error correction.
  const mul = (a, b) => {
    let z = 0;
    while (b) {
      if (b & 1) z ^= a;
      a = (a << 1) ^ (a & 128 ? 0x11d : 0);
      b >>>= 1;
    }
    return z;
  };
  let poly = [1],
    root = 1;
  for (let i = 0; i < 15; i++) {
    let next = Array(poly.length + 1).fill(0);
    poly.forEach((p, j) => {
      next[j] ^= p;
      next[j + 1] ^= mul(p, root);
    });
    poly = next;
    root = mul(root, 2);
  }
  let ecc = Array(15).fill(0);
  for (const b of data) {
    let f = b ^ ecc.shift();
    ecc.push(0);
    for (let i = 0; i < 15; i++) ecc[i] ^= mul(poly[i + 1], f);
  }
  // Reserve the finder, alignment and timing patterns.
  const modules = Array.from({ length: size }, () => Array(size).fill(false)),
    reserved = modules.map((r) => r.slice());
  const set = (x, y, v) => {
    if (x >= 0 && x < size && y >= 0 && y < size) {
      modules[y][x] = !!v;
      reserved[y][x] = true;
    }
  };
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ])
    for (let dy = -4; dy <= 4; dy++)
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy));
        set(cx + dx, cy + dy, d !== 2 && d !== 4);
      }
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -2; dx <= 2; dx++)
      set(22 + dx, 22 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  // L format codeword for mask 0.
  const format = 0x77c4,
    fb = (i) => (format >> i) & 1;
  for (let i = 0; i <= 5; i++) set(8, i, fb(i));
  set(8, 7, fb(6));
  set(8, 8, fb(7));
  set(7, 8, fb(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, fb(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, fb(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, fb(i));
  set(8, size - 8, true);
  // Place data and error-correction bytes in a masked zigzag pattern.
  const code = [...data, ...ecc];
  let j = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
      for (let k = 0; k < 2; k++) {
        const x = right - k;
        if (!reserved[y][x]) {
          const b =
            j < code.length * 8 ? (code[j >>> 3] >>> (7 - (j & 7))) & 1 : 0;
          modules[y][x] = !!(b ^ ((x + y) % 2 === 0));
          j++;
        }
      }
    }
  }
  return modules;
}
