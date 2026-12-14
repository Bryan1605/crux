/**
 * Generador determinista de códigos QR en SVG (ISO/IEC 18004, modo Byte, ECC M,
 * versiones 1 a 6: hasta ~106 bytes ASCII/UTF-8) sin dependencias externas.
 */

const VERSIONS_M = [
  { v: 1, size: 21, totalBytes: 26, blocks: 1, dataPerBlock: 16, eccPerBlock: 10, align: [] },
  { v: 2, size: 25, totalBytes: 44, blocks: 1, dataPerBlock: 28, eccPerBlock: 16, align: [6, 18] },
  { v: 3, size: 29, totalBytes: 70, blocks: 1, dataPerBlock: 44, eccPerBlock: 26, align: [6, 22] },
  { v: 4, size: 33, totalBytes: 100, blocks: 2, dataPerBlock: 32, eccPerBlock: 18, align: [6, 26] },
  { v: 5, size: 37, totalBytes: 134, blocks: 2, dataPerBlock: 43, eccPerBlock: 24, align: [6, 30] },
  { v: 6, size: 41, totalBytes: 172, blocks: 4, dataPerBlock: 27, eccPerBlock: 16, align: [6, 34] }
];

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, eccLen) {
  const gen = rsGeneratorPoly(eccLen);
  const res = new Uint8Array(data.length + eccLen);
  res.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

function utf8Bytes(str) {
  if (typeof TextEncoder !== 'undefined') return [...new TextEncoder().encode(str)];
  return [...unescape(encodeURIComponent(str))].map(ch => ch.charCodeAt(0));
}

function buildCodewords(bytes) {
  const spec = VERSIONS_M.find(s => s.blocks * s.dataPerBlock >= bytes.length + 2);
  if (!spec) throw new Error(`QR payload too long (${bytes.length} bytes)`);

  const dataCap = spec.blocks * spec.dataPerBlock;
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };

  pushBits(0b0100, 4); // Modo Byte
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);

  const maxBits = dataCap * 8;
  const term = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
    data.push(b);
  }
  const pad = [0xec, 0x11];
  let pi = 0;
  while (data.length < dataCap) {
    data.push(pad[pi % 2]);
    pi++;
  }

  const dataBlocks = [];
  const eccBlocks = [];
  for (let b = 0; b < spec.blocks; b++) {
    const start = b * spec.dataPerBlock;
    const slice = data.slice(start, start + spec.dataPerBlock);
    dataBlocks.push(slice);
    eccBlocks.push(rsEncode(slice, spec.eccPerBlock));
  }

  const interleaved = [];
  for (let i = 0; i < spec.dataPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) interleaved.push(dataBlocks[b][i]);
  }
  for (let i = 0; i < spec.eccPerBlock; i++) {
    for (let b = 0; b < spec.blocks; b++) interleaved.push(eccBlocks[b][i]);
  }
  return { spec, codewords: interleaved };
}

function makeMatrix(size) {
  return Array.from({ length: size }, () => new Int8Array(size).fill(-1));
}

function drawFinder(modules, isFunc, r0, c0) {
  const size = modules.length;
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inBox = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const dark =
        inBox &&
        (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      modules[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    }
  }
}

function drawAlignment(modules, isFunc, r0, c0) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      modules[r0 + dr][c0 + dc] = dark ? 1 : 0;
      isFunc[r0 + dr][c0 + dc] = 1;
    }
  }
}

function reserveFormatAndTiming(modules, isFunc, spec) {
  const size = spec.size;
  drawFinder(modules, isFunc, 0, 0);
  drawFinder(modules, isFunc, 0, size - 7);
  drawFinder(modules, isFunc, size - 7, 0);

  if (spec.align.length >= 2) {
    const pos = spec.align[spec.align.length - 1];
    drawAlignment(modules, isFunc, pos, pos);
  }

  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0 ? 1 : 0;
    if (!isFunc[6][i]) {
      modules[6][i] = dark;
      isFunc[6][i] = 1;
    }
    if (!isFunc[i][6]) {
      modules[i][6] = dark;
      isFunc[i][6] = 1;
    }
  }

  modules[4 * spec.v + 9][8] = 1;
  isFunc[4 * spec.v + 9][8] = 1;

  for (let i = 0; i < 9; i++) {
    if (!isFunc[8][i]) isFunc[8][i] = 1;
    if (!isFunc[i][8]) isFunc[i][8] = 1;
  }
  for (let i = size - 8; i < size; i++) {
    isFunc[8][i] = 1;
    isFunc[i][8] = 1;
  }
}

function placeDataBits(modules, isFunc, codewords) {
  const size = modules.length;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let lr = 0; lr < 2; lr++) {
        const c = right - lr;
        if (isFunc[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        modules[r][c] = bit;
      }
    }
    upward = !upward;
  }
}

function applyMask(modules, isFunc, maskId) {
  const size = modules.length;
  const out = modules.map(row => new Int8Array(row));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isFunc[r][c]) continue;
      let invert = false;
      switch (maskId) {
        case 0: invert = (r + c) % 2 === 0; break;
        case 1: invert = r % 2 === 0; break;
        case 2: invert = c % 3 === 0; break;
        case 3: invert = (r + c) % 3 === 0; break;
        case 4: invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
        case 5: invert = ((r * c) % 2) + ((r * c) % 3) === 0; break;
        case 6: invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        case 7: invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        default: break;
      }
      if (invert) out[r][c] ^= 1;
    }
  }
  return out;
}

function drawFormatBits(modules, maskId) {
  // ECC level M = 00
  const data = (0b00 << 3) | maskId;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  const bits = ((data << 10) | rem) ^ 0x5412;
  const size = modules.length;

  for (let i = 0; i <= 5; i++) modules[8][i] = (bits >> i) & 1;
  modules[8][7] = (bits >> 6) & 1;
  modules[8][8] = (bits >> 7) & 1;
  modules[7][8] = (bits >> 8) & 1;
  for (let i = 9; i < 15; i++) modules[14 - i][8] = (bits >> i) & 1;

  for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = (bits >> i) & 1;
  for (let i = 8; i < 15; i++) modules[size - 15 + i][8] = (bits >> i) & 1;
}

function penaltyScore(modules) {
  const size = modules.length;
  let score = 0;

  const linePenalty = getCell => {
    let s = 0;
    for (let i = 0; i < size; i++) {
      let runColor = -1;
      let runLen = 0;
      for (let j = 0; j < size; j++) {
        const cur = getCell(i, j);
        if (cur === runColor) runLen++;
        else {
          if (runLen >= 5) s += 3 + (runLen - 5);
          runColor = cur;
          runLen = 1;
        }
      }
      if (runLen >= 5) s += 3 + (runLen - 5);
    }
    return s;
  };
  score += linePenalty((r, c) => modules[r][c]) + linePenalty((c, r) => modules[r][c]);

  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        score += 3;
      }
    }
  }

  let dark = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) if (modules[r][c] === 1) dark++;
  }
  const pct = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(pct - 50) / 5) * 10;
  return score;
}

/**
 * Genera `{ size, path }` listos para `<svg viewBox="0 0 size size">`.
 */
export function qrToSvgData(text, margin = 4) {
  const bytes = utf8Bytes(String(text || ''));
  const { spec, codewords } = buildCodewords(bytes);
  const base = makeMatrix(spec.size);
  const isFunc = makeMatrix(spec.size).map(r => r.fill(0));
  reserveFormatAndTiming(base, isFunc, spec);
  placeDataBits(base, isFunc, codewords);

  let bestMask = 0;
  let bestScore = Infinity;
  let bestGrid = null;
  for (let maskId = 0; maskId < 8; maskId++) {
    const candidate = applyMask(base, isFunc, maskId);
    drawFormatBits(candidate, maskId);
    const sc = penaltyScore(candidate);
    if (sc < bestScore) {
      bestScore = sc;
      bestMask = maskId;
      bestGrid = candidate;
    }
  }

  const parts = [];
  for (let r = 0; r < spec.size; r++) {
    for (let c = 0; c < spec.size; c++) {
      if (bestGrid[r][c] === 1) {
        parts.push(`M${c + margin},${r + margin}h1v1h-1z`);
      }
    }
  }
  return {
    version: spec.v,
    mask: bestMask,
    size: spec.size + margin * 2,
    path: parts.join('')
  };
}
