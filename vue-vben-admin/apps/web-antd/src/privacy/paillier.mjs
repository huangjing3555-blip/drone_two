// Course/research prototype. Paillier sums are exact; no private key is sent to the API.
const BITS = 2048;
const CHALLENGE = 1n << 128n;
const DOMAIN = 'drone-two/paillier-rating/v1';
const ONE = 1n;
const hex = (x) => x.toString(16);

export function fromHex(value, maxLength = 1024) {
  if (typeof value !== 'string' || value.length > maxLength || !/^(0|[1-9a-f][0-9a-f]*)$/.test(value)) {
    throw new Error('密钥或密文格式不正确');
  }
  return BigInt(`0x${value}`);
}

export function gcd(a, b) {
  while (b) [a, b] = [b, a % b];
  return a;
}

export function modPow(base, exponent, modulus) {
  let result = ONE;
  base %= modulus;
  while (exponent > 0n) {
    if (exponent & ONE) result = result * base % modulus;
    base = base * base % modulus;
    exponent >>= ONE;
  }
  return result;
}

function inverse(a, n) {
  let [r, nextR, t, nextT] = [n, a % n, 0n, ONE];
  while (nextR) {
    const q = r / nextR;
    [r, nextR] = [nextR, r - q * nextR];
    [t, nextT] = [nextT, t - q * nextT];
  }
  if (r !== ONE) throw new Error('无效的密钥参数');
  return (t % n + n) % n;
}

function randomBelow(limit) {
  if (!globalThis.crypto?.getRandomValues) throw new Error('请使用 HTTPS 或 localhost 打开页面');
  const bitLength = limit.toString(2).length;
  const data = new Uint8Array(Math.ceil(bitLength / 8));
  let value;
  do {
    crypto.getRandomValues(data);
    data[0] &= 255 >>> (data.length * 8 - bitLength);
    value = BigInt(`0x${Array.from(data, (x) => x.toString(16).padStart(2, '0')).join('')}`);
  } while (value >= limit);
  return value;
}

function randomUnit(n) {
  let r;
  do { r = randomBelow(n); } while (r === 0n || gcd(r, n) !== ONE);
  return r;
}

function probablePrime(n) {
  const small = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n, 43n, 47n];
  for (const p of small) if (n % p === 0n) return n === p;
  let d = n - ONE;
  let s = 0;
  while (!(d & ONE)) { d >>= ONE; s++; }
  for (let round = 0; round < 64; round++) {
    const a = randomBelow(n - 3n) + 2n;
    let x = modPow(a, d, n);
    if (x === ONE || x === n - ONE) continue;
    let passed = false;
    for (let j = 1; j < s; j++) {
      x = x * x % n;
      if (x === n - ONE) { passed = true; break; }
    }
    if (!passed) return false;
  }
  return true;
}

function prime(bits) {
  const high = ONE << BigInt(bits - 1);
  for (;;) {
    const value = randomBelow(high) | high | ONE;
    if (probablePrime(value)) return value;
  }
}

export function publicParameters(nHex) {
  const n = fromHex(nHex, 512);
  if (n.toString(2).length !== BITS || !(n & ONE)) throw new Error('需要 2048 位 Paillier 公钥');
  return { n, n2: n * n, g: n + ONE };
}

export function generateKeyPair() {
  for (;;) {
    const p = prime(BITS / 2);
    const q = prime(BITS / 2);
    if (p === q) continue;
    const n = p * q;
    const lambda = (p - ONE) / gcd(p - ONE, q - ONE) * (q - ONE);
    if (n.toString(2).length !== BITS || gcd(lambda, n) !== ONE) continue;
    return { version: 1, n: hex(n), lambda: hex(lambda), mu: hex(inverse(lambda, n)) };
  }
}

function encrypt(m, n, n2) {
  const r = randomUnit(n);
  // g = n + 1 => g^m mod n^2 = 1 + n*m.
  return { c: (ONE + n * m) * modPow(r, n, n2) % n2, r };
}

async function challenge(nHex, context, cHex, commitments) {
  if (!globalThis.crypto?.subtle) throw new Error('浏览器不支持安全加密，请使用 HTTPS 或 localhost');
  const transcript = [DOMAIN, nHex, context, cHex, ...commitments].join('\n');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(transcript)));
  return BigInt(`0x${Array.from(digest.slice(0, 16), (x) => x.toString(16).padStart(2, '0')).join('')}`);
}

// Disjunctive proof of knowledge of an n-th root for one of the plaintexts 1..10.
// This binds the score to a campaign, user and metric, without revealing its value.
export async function encryptScore(nHex, score, context) {
  if (!Number.isInteger(score) || score < 1 || score > 10) throw new Error('评分必须为 0.5 至 5 星');
  const { n, n2, g } = publicParameters(nHex);
  const { c, r } = encrypt(BigInt(score), n, n2);
  const real = score - 1;
  const u = randomUnit(n);
  const proof = [];
  let sum = 0n;
  for (let j = 0; j < 10; j++) {
    if (j === real) {
      proof.push({ a: hex(modPow(u, n, n2)), e: '0', z: '0' });
    } else {
      const e = randomBelow(CHALLENGE);
      const z = randomUnit(n);
      const y = c * inverse(modPow(g, BigInt(j + 1), n2), n2) % n2;
      const a = modPow(z, n, n2) * inverse(modPow(y, e, n2), n2) % n2;
      proof.push({ a: hex(a), e: hex(e), z: hex(z) });
      sum = (sum + e) % CHALLENGE;
    }
  }
  const total = await challenge(nHex, context, hex(c), proof.map((x) => x.a));
  const e = (total - sum + CHALLENGE) % CHALLENGE;
  proof[real].e = hex(e);
  proof[real].z = hex(u * modPow(r, e, n) % n);
  return { ciphertext: hex(c), proof };
}

function unit(value, modulus) {
  if (value <= 0n || value >= modulus || gcd(value, modulus) !== ONE) throw new Error('密文或证明不合法');
}

export async function verifyScore(nHex, value, context) {
  try {
    const { n, n2, g } = publicParameters(nHex);
    const c = fromHex(value.ciphertext);
    unit(c, n2);
    if (!Array.isArray(value.proof) || value.proof.length !== 10) return false;
    let sum = 0n;
    for (let j = 0; j < 10; j++) {
      const part = value.proof[j];
      const a = fromHex(part.a), z = fromHex(part.z, 512), e = fromHex(part.e, 32);
      unit(a, n2); unit(z, n);
      const y = c * inverse(modPow(g, BigInt(j + 1), n2), n2) % n2;
      if (modPow(z, n, n2) !== a * modPow(y, e, n2) % n2) return false;
      sum = (sum + e) % CHALLENGE;
    }
    return sum === await challenge(nHex, context, value.ciphertext, value.proof.map((x) => x.a));
  } catch { return false; }
}

export function aggregate(nHex, ciphertexts) {
  const { n2 } = publicParameters(nHex);
  return hex(ciphertexts.reduce((acc, c) => {
    const value = fromHex(c); unit(value, n2);
    return acc * value % n2;
  }, ONE));
}

export function decryptTotal(key, ciphertext) {
  if (key?.version !== 1) throw new Error('不支持的私钥文件');
  const { n, n2 } = publicParameters(key.n);
  const lambda = fromHex(key.lambda, 512), mu = fromHex(key.mu, 512);
  if (lambda <= 0n || lambda >= n || mu <= 0n || mu >= n || lambda * mu % n !== ONE) throw new Error('私钥参数不正确');
  const c = fromHex(ciphertext); unit(c, n2);
  const raw = modPow(c, lambda, n2) - ONE;
  if (raw % n !== 0n) throw new Error('密文与私钥不匹配');
  const result = raw / n * mu % n;
  if (result > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error('解密结果超出范围');
  return Number(result);
}
