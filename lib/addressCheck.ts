import { createHash } from "node:crypto";

// Checks that a payout address is real, not just the right shape. Every
// address below carries a checksum, so one wrong, missing or swapped letter
// is caught. It can't tell who owns the address, or whether it is in use.
// No outside packages, and nothing is sent anywhere.

const B58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

/** Base58 text to a number, or null if it has a letter base58 doesn't use. */
function b58num(s: string): bigint | null {
  let n = 0n;
  for (const c of s) {
    const i = B58.indexOf(c);
    if (i < 0) return null;
    n = n * 58n + BigInt(i);
  }
  return n;
}

function toBytes(n: bigint, length: number): Buffer | null {
  const hex = n.toString(16).padStart(length * 2, "0");
  return hex.length > length * 2 ? null : Buffer.from(hex, "hex");
}

/** Bitcoin-style address (also Litecoin and Tron). Returns its version byte. */
function base58Version(addr: string): number | null {
  if (addr.length < 25 || addr.length > 35) return null;
  const n = b58num(addr);
  const raw = n === null ? null : toBytes(n, 25);
  if (!raw) return null;
  // Each leading zero byte is written as exactly one "1".
  let zeros = 0;
  while (zeros < 25 && raw[zeros] === 0) zeros++;
  if (addr.match(/^1*/)![0].length !== zeros) return null;
  const sha = (b: Buffer) => createHash("sha256").update(b).digest();
  return sha(sha(raw.subarray(0, 21))).subarray(0, 4).equals(raw.subarray(21)) ? raw[0] : null;
}

const B32 = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

/** bc1… / ltc1… addresses (bech32 for version 0, bech32m for later ones). */
function segwit(addr: string, prefix: string): boolean {
  if (addr !== addr.toLowerCase() && addr !== addr.toUpperCase()) return false;
  const a = addr.toLowerCase();
  if (!a.startsWith(prefix + "1") || a.length > 90) return false;
  const data = [...a.slice(prefix.length + 1)].map((c) => B32.indexOf(c));
  if (data.length < 8 || data.includes(-1)) return false;
  const codes = [...prefix].map((c) => c.charCodeAt(0));
  let chk = 1;
  for (const v of [...codes.map((c) => c >> 5), 0, ...codes.map((c) => c & 31), ...data]) {
    const top = chk >>> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ v;
    [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3].forEach((g, i) => {
      if ((top >> i) & 1) chk ^= g;
    });
  }
  const version = data[0];
  if (chk !== (version === 0 ? 1 : 0x2bc830a3) || version > 16) return false;
  const program = data.slice(1, -6);
  const bits = program.length * 5;
  const bytes = Math.floor(bits / 8);
  const spare = bits % 8;
  if (spare > 4 || (program[program.length - 1] & ((1 << spare) - 1)) !== 0) return false;
  return version === 0 ? bytes === 20 || bytes === 32 : version === 1 ? bytes === 32 : bytes >= 2 && bytes <= 40;
}

/** Keccak-256, the hash Monero uses (Node only has the later SHA-3 variant). */
export function keccak256(input: Uint8Array): Buffer {
  const M = (1n << 64n) - 1n;
  const rot = (v: bigint, n: number) => (n ? ((v << BigInt(n)) | (v >> BigInt(64 - n))) & M : v);
  const RATE = 136;
  const msg = Buffer.alloc((Math.floor(input.length / RATE) + 1) * RATE);
  msg.set(input);
  msg[input.length] ^= 0x01;
  msg[msg.length - 1] ^= 0x80;
  const s: bigint[] = Array(25).fill(0n);
  for (let off = 0; off < msg.length; off += RATE) {
    for (let i = 0; i < RATE / 8; i++) s[i] ^= msg.readBigUInt64LE(off + i * 8);
    let lfsr = 1;
    for (let round = 0; round < 24; round++) {
      const c = [0, 1, 2, 3, 4].map((x) => s[x] ^ s[x + 5] ^ s[x + 10] ^ s[x + 15] ^ s[x + 20]);
      for (let x = 0; x < 5; x++) {
        const d = c[(x + 4) % 5] ^ rot(c[(x + 1) % 5], 1);
        for (let y = 0; y < 25; y += 5) s[x + y] ^= d;
      }
      let [x, y] = [1, 0];
      let cur = s[1];
      for (let t = 0; t < 24; t++) {
        [x, y] = [y, (2 * x + 3 * y) % 5];
        const next = s[x + 5 * y];
        s[x + 5 * y] = rot(cur, (((t + 1) * (t + 2)) / 2) % 64);
        cur = next;
      }
      for (let r = 0; r < 25; r += 5) {
        const line = s.slice(r, r + 5);
        for (let i = 0; i < 5; i++) s[r + i] = line[i] ^ (~line[(i + 1) % 5] & M & line[(i + 2) % 5]);
      }
      for (let j = 0; j < 7; j++) {
        if (lfsr & 1) s[0] ^= 1n << BigInt((1 << j) - 1);
        lfsr = lfsr & 0x80 ? ((lfsr << 1) ^ 0x171) & 0xff : lfsr << 1;
      }
    }
  }
  const out = Buffer.alloc(32);
  for (let i = 0; i < 4; i++) out.writeBigUInt64LE(s[i], i * 8);
  return out;
}

/** Monero mainnet: normal (4…), subaddress (8…) and integrated (4…, longer). */
function monero(addr: string): boolean {
  if (addr.length !== 95 && addr.length !== 106) return false;
  const parts: Buffer[] = [];
  for (let i = 0; i < addr.length; i += 11) {
    const block = addr.slice(i, i + 11);
    const n = b58num(block);
    const b = n === null ? null : toBytes(n, block.length === 11 ? 8 : 5);
    if (!b) return false;
    parts.push(b);
  }
  const raw = Buffer.concat(parts);
  const kind = raw[0];
  if (addr.length === 106 ? kind !== 19 : kind !== 18 && kind !== 42) return false;
  return keccak256(raw.subarray(0, -4)).subarray(0, 4).equals(raw.subarray(-4));
}

const CHECKS: Record<string, (a: string) => boolean> = {
  XMR: monero,
  "USDT (TRC20)": (a) => base58Version(a) === 0x41,
  BTC: (a) => segwit(a, "bc") || [0x00, 0x05].includes(base58Version(a) ?? -1),
  LTC: (a) => segwit(a, "ltc") || [0x30, 0x32, 0x05].includes(base58Version(a) ?? -1),
};

export function isRealAddress(coin: string, address: string): boolean {
  return CHECKS[coin]?.(address) ?? false;
}
