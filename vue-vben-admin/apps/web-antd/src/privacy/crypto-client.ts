export function runCrypto<T>(payload: Record<string, unknown>): Promise<T> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./crypto.worker.ts', import.meta.url), { type: 'module' });
    const timer = window.setTimeout(() => {
      worker.terminate(); reject(new Error('加密操作超时，请重试'));
    }, 180_000);
    const finish = () => { window.clearTimeout(timer); worker.terminate(); };
    worker.onmessage = ({ data }) => {
      finish();
      if (data.error) reject(new Error(data.error)); else resolve(data.result as T);
    };
    worker.onerror = () => { finish(); reject(new Error('加密模块加载失败')); };
    worker.postMessage(payload);
  });
}
