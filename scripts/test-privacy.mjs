import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { generateKeyPair, encryptScore, verifyScore, aggregate, decryptTotal, fromHex } from '../vue-vben-admin/apps/web-antd/src/privacy/paillier.mjs';

// Fresh random keys on every run; no private keys are written to disk.
const key = generateKeyPair();
const campaign = '12345678-1234-4234-8234-123456789abc';
const samples = [];
for (let index = 0; index < 3; index++) {
  const username = `privacy-user-${index}`;
  const context = `${campaign}:${Buffer.from(username).toString('base64url')}`;
  samples.push({ username, context, speed: await encryptScore(key.n, [10, 8, 6][index], `${context}:speed`),
    quality: await encryptScore(key.n, [8, 7, 9][index], `${context}:quality`) });
}
const speedCiphertext = aggregate(key.n, samples.map(s => s.speed.ciphertext));
const qualityCiphertext = aggregate(key.n, samples.map(s => s.quality.ciphertext));
const fixture = { campaign, n: key.n, samples, speedCiphertext, qualityCiphertext };
const fixtureDir = new URL('../backend/target/', import.meta.url);
await mkdir(fixtureDir, { recursive: true });
await writeFile(new URL('privacy-fixture.json', fixtureDir), JSON.stringify(fixture));

test('2048-bit randomized Paillier encryption and exact two-metric sums', async () => {
  assert.equal(fromHex(key.n).toString(2).length, 2048);
  assert.equal(decryptTotal(key, speedCiphertext), 24);
  assert.equal(decryptTotal(key, qualityCiphertext), 24);
  const second = await encryptScore(key.n, 10, `${samples[0].context}:speed`);
  assert.notEqual(second.ciphertext, samples[0].speed.ciphertext);
  assert.equal(decryptTotal(key, second.ciphertext), 10);
});
test('valid range proofs for every allowed half-star rating', async () => {
  for (let score = 1; score <= 10; score++) {
    const value = await encryptScore(key.n, score, `range:${score}`);
    assert.equal(await verifyScore(key.n, value, `range:${score}`), true);
    assert.equal(decryptTotal(key, value.ciphertext), score);
  }
});
test('proofs cannot be replayed across users, campaigns or metrics', async () => {
  const original = samples[0];
  assert.equal(await verifyScore(key.n, original.speed, `${original.context}:speed`), true);
  for (const context of [`${original.context}:quality`, `${samples[1].context}:speed`, 'other-campaign:user:speed']) {
    assert.equal(await verifyScore(key.n, original.speed, context), false);
  }
});
test('tampered ciphertext, proof and malformed numbers are rejected', async () => {
  const original = samples[0];
  const altered = structuredClone(original.speed);
  altered.ciphertext = (fromHex(altered.ciphertext) + 1n).toString(16);
  assert.equal(await verifyScore(key.n, altered, `${original.context}:speed`), false);
  const proof = structuredClone(original.speed);
  proof.proof[0].e = (fromHex(proof.proof[0].e) ^ 1n).toString(16);
  assert.equal(await verifyScore(key.n, proof, `${original.context}:speed`), false);
  assert.equal(await verifyScore(key.n, { ciphertext: '0', proof: [] }, 'x'), false);
  for (const value of ['', '00', '-1', '0x12', 'ABC', 'a'.repeat(1025)]) assert.throws(() => fromHex(value));
  for (const score of [0, 11, -1, 1.5, NaN]) await assert.rejects(encryptScore(key.n, score, 'x'));
  assert.throws(() => decryptTotal({ ...key, mu: '1' }, speedCiphertext));
});
test('worker message handler scales stars, decrypts means and rejects invalid counts', async () => {
  // The worker source is valid JavaScript. Only resolve its relative module import
  // for this Node test; the browser still loads the original Vite module worker.
  const source = await readFile(new URL('../vue-vben-admin/apps/web-antd/src/privacy/crypto.worker.ts', import.meta.url), 'utf8');
  const moduleUrl = new URL('../vue-vben-admin/apps/web-antd/src/privacy/paillier.mjs', import.meta.url).href;
  const previousSelf = globalThis.self;
  let response;
  globalThis.self = { postMessage: value => { response = value; } };
  try {
    await import(`data:text/javascript,${encodeURIComponent(source.replace("'./paillier.mjs'", JSON.stringify(moduleUrl)))}`);
    const send = async data => { response = null; await self.onmessage({ data }); return response; };
    const means = await send({ operation: 'decrypt', key, n: key.n, count: 3, speed: speedCiphertext, quality: qualityCiphertext });
    assert.deepEqual(means.result, { speed: 4, quality: 4 });
    for (const count of [0, 2, 3.5, 1001]) assert.match((await send({ operation: 'decrypt', count })).error, /人数/);
    const encrypted = await send({ operation: 'encrypt', n: key.n, context: 'worker-test', speed: 4.5, quality: 3.5 });
    assert.equal(decryptTotal(key, encrypted.result.speed.ciphertext), 9);
    assert.equal(decryptTotal(key, encrypted.result.quality.ciphertext), 7);
    assert.equal(await verifyScore(key.n, encrypted.result.speed, 'worker-test:speed'), true);
    assert.match((await send({ operation: 'unknown' })).error, /不支持/);
  } finally { if (previousSelf === undefined) delete globalThis.self; else globalThis.self = previousSelf; }
});
console.log('Public Java interoperability fixture written to backend/target/privacy-fixture.json. No private key saved.');
