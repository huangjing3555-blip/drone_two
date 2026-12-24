export interface PrivateKey { version: number; n: string; lambda: string; mu: string }
export interface ProofPart { a: string; e: string; z: string }
export interface EncryptedScore { ciphertext: string; proof: ProofPart[] }
export function fromHex(value: string, maxLength?: number): bigint;
export function gcd(a: bigint, b: bigint): bigint;
export function modPow(a: bigint, e: bigint, n: bigint): bigint;
export function publicParameters(n: string): { n: bigint; n2: bigint; g: bigint };
export function generateKeyPair(): PrivateKey;
export function encryptScore(n: string, score: number, context: string): Promise<EncryptedScore>;
export function verifyScore(n: string, value: EncryptedScore, context: string): Promise<boolean>;
export function aggregate(n: string, ciphertexts: string[]): string;
export function decryptTotal(key: PrivateKey, ciphertext: string): number;
