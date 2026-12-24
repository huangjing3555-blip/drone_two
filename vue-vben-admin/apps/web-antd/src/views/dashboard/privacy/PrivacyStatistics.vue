<script setup lang="ts">
import { computed, onBeforeUnmount, onDeactivated, onMounted, ref } from 'vue';
import { Button, Card, Input, InputNumber, Modal, Select, Statistic, message } from 'ant-design-vue';
import { closePrivacyCampaign, createPrivacyCampaign, getPrivateStatistics, listPrivacyCampaigns } from '#/api/privacy-rating';
import type { PrivacyCampaign, PrivateStatistics } from '#/api/privacy-rating';
import type { PrivateKey } from '../../../privacy/paillier.mjs';
import { runCrypto } from '../../../privacy/crypto-client';

const campaigns = ref<PrivacyCampaign[]>([]), selected = ref<string>();
const statistics = ref<PrivateStatistics | null>(null);
const title = ref('配送服务体验评价'), minimum = ref(3), busy = ref(false);
const result = ref<{ speed: number; quality: number } | null>(null);
const failure = ref('');
let refreshSequence = 0;
let privateKey: PrivateKey | null = null; // Memory only: never put a private key in an API payload or storage.
let keyGeneration = 0;
const keyReady = ref(false), pendingKey = ref(false);
const options = computed(() => campaigns.value.map(c => ({ value: c.id, label: `${c.title} ${c.closed ? '（已关闭）' : '（收集中）'}` })));

function saveKey(key: PrivateKey) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(key, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a'); link.href = url; link.download = `配送评价私钥-${key.n.slice(-12)}.json`;
  link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function load() {
  failure.value = '';
  try {
    campaigns.value = await listPrivacyCampaigns();
    if (!selected.value && campaigns.value.length) selected.value = campaigns.value[0]?.id;
    await refresh();
  } catch { failure.value = '无法读取评价批次，请检查登录状态和 HTTPS 连接后重试。'; }
}
async function refresh() {
  const sequence = ++refreshSequence;
  const id = selected.value;
  result.value = null; statistics.value = null;
  if (id) {
    const response = await getPrivateStatistics(id);
    if (sequence === refreshSequence && selected.value === id) statistics.value = response;
  }
}
async function refreshSafely() {
  try { await refresh(); } catch { message.error('统计数据加载失败'); }
}
async function generate() {
  if (busy.value) return;
  const generation = ++keyGeneration;
  busy.value = true;
  try {
    const key = await runCrypto<PrivateKey>({ operation: 'generate' });
    if (generation !== keyGeneration) return;
    privateKey = key;
    keyReady.value = true; pendingKey.value = true; saveKey(privateKey);
    message.success('密钥已生成，请妥善保存下载的私钥文件');
  } catch (e) { message.error(e instanceof Error ? e.message : '生成失败'); }
  finally { busy.value = false; }
}
async function create() {
  if (!privateKey || !pendingKey.value || !title.value.trim() || busy.value) return;
  if (!Number.isInteger(minimum.value) || minimum.value < 3 || minimum.value > 100) {
    message.error('最低评价人数须为 3 至 100 的整数'); return;
  }
  busy.value = true;
  try {
    const created = await createPrivacyCampaign({ title: title.value.trim(), n: privateKey.n, minimumResponses: minimum.value });
    selected.value = created.id; pendingKey.value = false; await load(); message.success('评价批次已开放');
  } catch { message.error('创建失败，请重试；私钥文件仍然有效'); }
  finally { busy.value = false; }
}
async function close() {
  if (!selected.value || busy.value) return;
  const id = selected.value;
  Modal.confirm({ title: '结束本批次评价', content: '关闭后不再接收评价，达到最低人数后可查看整体均分。此操作无法撤销。', async onOk() {
    busy.value = true;
    try { await closePrivacyCampaign(id); await load(); }
    finally { busy.value = false; }
  } });
}
async function importKey(event: Event) {
  const input = event.target as HTMLInputElement, file = input.files?.[0];
  if (!file) return;
  const generation = ++keyGeneration;
  try {
    if (file.size > 8192) throw new Error('私钥文件过大');
    const parsed = JSON.parse(await file.text());
    if (generation !== keyGeneration) return;
    if (parsed?.version !== 1 || typeof parsed.n !== 'string' || typeof parsed.lambda !== 'string' || typeof parsed.mu !== 'string') throw new Error('私钥文件不正确');
    privateKey = { version: 1, n: parsed.n, lambda: parsed.lambda, mu: parsed.mu };
    keyReady.value = true; pendingKey.value = false; result.value = null;
    message.success('私钥已在当前页面加载');
  } catch (e) { clearKey(); message.error(e instanceof Error ? e.message : '读取失败'); }
  finally { input.value = ''; }
}
async function decrypt() {
  const current = statistics.value;
  if (!current?.available || !privateKey || busy.value) return;
  const generation = keyGeneration;
  busy.value = true; result.value = null;
  try {
    const decrypted = await runCrypto<{ speed: number; quality: number }>({ operation: 'decrypt', key: privateKey,
      n: current.campaign.n, count: current.count, speed: current.speedCiphertext, quality: current.qualityCiphertext });
    if (generation === keyGeneration && selected.value === current.campaign.id) result.value = decrypted;
  } catch (e) { message.error(e instanceof Error ? e.message : '解密失败'); }
  finally { busy.value = false; }
}
function clearKey() { ++keyGeneration; privateKey = null; keyReady.value = false; pendingKey.value = false; result.value = null; }
onBeforeUnmount(clearKey);
onDeactivated(clearKey);
onMounted(load);
</script>

<template>
  <div class="privacy-page">
    <h1>配送评价隐私统计</h1>
    <p>收集加密评价，查看批次整体均分。用户的单次评分不在管理页面展示。</p>
    <p>系统同一时间开放一个评价批次，每个批次最多接收 1000 份评价。</p>
    <Card title="创建评价批次">
      <div class="privacy-form">
        <label>批次名称<Input v-model:value="title" :maxlength="100" :disabled="busy" /></label>
        <label>最低评价人数<InputNumber v-model:value="minimum" :min="3" :max="100" :precision="0" :disabled="busy" /></label>
        <div class="privacy-actions">
          <Button :loading="busy" @click="generate">生成并下载私钥</Button>
          <Button type="primary" :disabled="!pendingKey || !title.trim()" :loading="busy" @click="create">开放本批次评价</Button>
        </div>
      </div>
      <p class="privacy-help">请保存每个批次的私钥文件。刷新或离开页面后，需要重新导入才能查看均分；文件丢失后无法恢复。</p>
    </Card>
    <Card title="查看统计">
      <p v-if="failure" role="alert">{{ failure }} <Button @click="load">重试</Button></p>
      <div class="privacy-actions">
        <Select v-model:value="selected" :options="options" placeholder="选择评价批次" style="min-width: 280px" :disabled="busy" @change="refreshSafely" />
        <Button :disabled="busy" @click="load">刷新</Button>
        <Button v-if="statistics && !statistics.campaign.closed" :disabled="busy" danger @click="close">结束本批次</Button>
      </div>
      <template v-if="statistics">
        <p>已收到 {{ statistics.count }} 份评价，最低人数 {{ statistics.campaign.minimumResponses }} 人。</p>
        <p v-if="!statistics.campaign.closed">评价收集中，结束本批次后可查看汇总结果。</p>
        <p v-else-if="!statistics.available">人数未达到最低要求，本批次不提供评分统计。</p>
        <template v-else>
          <div class="privacy-actions">
            <label class="privacy-file">导入本地私钥<input type="file" accept=".json,application/json" :disabled="busy" @change="importKey" /></label>
            <Button type="primary" :disabled="!keyReady" :loading="busy" @click="decrypt">在本机解密均分</Button>
            <Button :disabled="!keyReady || busy" @click="clearKey">清除本页私钥</Button>
          </div>
          <p class="privacy-help">私钥文件只在当前页面读取，不上传服务器。</p>
          <div v-if="result" class="privacy-results">
            <Statistic title="配送速度均分" :value="result.speed" :precision="2" suffix="/ 5" />
            <Statistic title="服务质量均分" :value="result.quality" :precision="2" suffix="/ 5" />
          </div>
        </template>
      </template>
      <p v-else-if="!failure">尚无评价批次。</p>
    </Card>
  </div>
</template>

<style scoped>
.privacy-page { padding: 24px; display: grid; gap: 20px; }
.privacy-page h1 { font-size: 24px; margin-bottom: 0; }
.privacy-page p { line-height: 1.7; margin: 12px 0; }
.privacy-form { display: grid; gap: 18px; max-width: 600px; }
.privacy-form label { display: grid; gap: 8px; }
.privacy-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.privacy-help { color: #64748b; }
.privacy-results { display: flex; flex-wrap: wrap; gap: 64px; padding: 24px 0; }
.privacy-file { display: grid; gap: 8px; }
</style>
