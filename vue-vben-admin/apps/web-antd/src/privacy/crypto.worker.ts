import { decryptTotal, encryptScore, generateKeyPair } from './paillier.mjs';

self.onmessage = async ({ data }) => {
  try {
    let result;
    if (data.operation === 'generate') result = generateKeyPair();
    else if (data.operation === 'encrypt') result = {
      speed: await encryptScore(data.n, data.speed * 2, `${data.context}:speed`),
      quality: await encryptScore(data.n, data.quality * 2, `${data.context}:quality`),
    };
    else if (data.operation === 'decrypt') {
      if (!Number.isInteger(data.count) || data.count < 3 || data.count > 1000) throw new Error('统计人数不合法');
      if (data.key.n !== data.n) throw new Error('私钥与本批次不匹配');
      const speed = decryptTotal(data.key, data.speed);
      const quality = decryptTotal(data.key, data.quality);
      if (speed < data.count || quality < data.count || speed > 10 * data.count || quality > 10 * data.count) {
        throw new Error('汇总结果校验失败');
      }
      result = { speed: speed / data.count / 2, quality: quality / data.count / 2 };
    } else throw new Error('不支持的加密操作');
    self.postMessage({ result });
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : '加密操作失败' });
  }
};
