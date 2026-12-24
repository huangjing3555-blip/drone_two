import { requestClient } from './request';
import type { EncryptedScore } from '../privacy/paillier.mjs';

export interface PrivacyCampaign {
  id: string; title: string; n: string; keyFingerprint: string;
  minimumResponses: number; closed: boolean; createdAt: string;
}
export interface ActiveCampaign { campaign: PrivacyCampaign; proofContext: string; submitted: boolean }
export interface PrivateStatistics {
  campaign: PrivacyCampaign; count: number; available: boolean;
  speedCiphertext: null | string; qualityCiphertext: null | string;
}
const ROOT = '/v1/privacy-rating';
export const getActivePrivacyCampaign = () => requestClient.get<ActiveCampaign | null>(`${ROOT}/active`);
export const listPrivacyCampaigns = () => requestClient.get<PrivacyCampaign[]>(`${ROOT}/campaigns`);
export const createPrivacyCampaign = (data: { title: string; n: string; minimumResponses: number }) =>
  requestClient.post<PrivacyCampaign>(`${ROOT}/campaigns`, data);
export const submitPrivateRating = (id: string, data: { speed: EncryptedScore; quality: EncryptedScore }) =>
  requestClient.post(`${ROOT}/campaigns/${encodeURIComponent(id)}/ratings`, data);
export const closePrivacyCampaign = (id: string) =>
  requestClient.post<PrivacyCampaign>(`${ROOT}/campaigns/${encodeURIComponent(id)}/close`);
export const getPrivateStatistics = (id: string) =>
  requestClient.get<PrivateStatistics>(`${ROOT}/campaigns/${encodeURIComponent(id)}/statistics`);
