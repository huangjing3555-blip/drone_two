<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Button, Card, Rate, message } from 'ant-design-vue';
import { getActivePrivacyCampaign, submitPrivateRating } from '#/api/privacy-rating';
import type { ActiveCampaign } from '#/api/privacy-rating';
import type { EncryptedScore } from '../../privacy/paillier.mjs';
import { runCrypto } from '../../privacy/crypto-client';

const active = ref<ActiveCampaign | null>(null);
const loading = ref(false), submitting = ref(false), error = ref('');
const speed = ref(0), quality = ref(0);
async function load() {
  loading.value = true; error.value = '';
  try { active.value = await getActivePrivacyCampaign(); }
  catch { error.value = '隐私评价暂时无法加载，请检查安全连接后重试。'; }
  finally { loading.value = false; }
}
async function submit() {
  const current = active.value;
  if (!current || submitting.value || current.submitted || speed.value < 0.5 || quality.value < 0.5) return;
  submitting.value = true;
  try {
    const encrypted = await runCrypto<{ speed: EncryptedScore; quality: EncryptedScore }>({
      operation: 'encrypt', n: current.campaign.n, context: current.proofContext,
      speed: speed.value, quality: quality.value,
    });
    await submitPrivateRating(current.campaign.id, encrypted);
    current.submitted = true; speed.value = 0; quality.value = 0;
    message.success('加密评价已提交');
  } catch (e) {
    message.error(e instanceof Error ? e.message : '提交失败，请重试');
    // A previous request may have succeeded even when its response was interrupted.
    await load();
  } finally { submitting.value = false; }
}
onMounted(load);
</script>

<template>
  <Card class="rating-card base-card" title="配送服务隐私评价" :loading="loading">
    <template #extra><Button type="link" :disabled="submitting || loading" @click="load">刷新批次</Button></template>
    <p class="privacy-description">评分在你的设备上加密。批次结束且人数达标后，管理员可查看整体均分。</p>
    <template v-if="error"><p role="alert">{{ error }}</p><Button @click="load">重新加载</Button></template>
    <p v-else-if="!active">当前没有开放的评价批次。</p>
    <p v-else-if="active.submitted">你已参与“{{ active.campaign.title }}”，感谢反馈。</p>
    <template v-else>
      <p>{{ active.campaign.title }} · 每个账号可评价一次</p>
      <div class="privacy-field"><label id="private-speed-label">配送速度</label><Rate v-model:value="speed" allow-half aria-labelledby="private-speed-label" :disabled="submitting" /></div>
      <div class="privacy-field"><label id="private-quality-label">服务质量</label><Rate v-model:value="quality" allow-half aria-labelledby="private-quality-label" :disabled="submitting" /></div>
      <Button type="primary" :loading="submitting" :disabled="!speed || !quality" @click="submit">{{ submitting ? '正在加密并提交' : '提交加密评价' }}</Button>
    </template>
  </Card>
</template>

<style scoped>
.privacy-description { color: #64748b; line-height: 1.7; margin-bottom: 18px; }
.privacy-field { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; margin: 20px 0; }
</style>
