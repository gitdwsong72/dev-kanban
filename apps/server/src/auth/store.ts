import type { OtpRecord, EmailTokenRecord } from './types.js';

// 인메모리 스토어 (실운영 시 Redis로 교체)
const otpStore = new Map<string, OtpRecord>();        // key: phone
const emailStore = new Map<string, EmailTokenRecord>(); // key: token
const verifiedSet = new Set<string>();                 // 인증 완료된 identifier (재인증 방지)

const OTP_TTL_MS = 3 * 60 * 1000;      // 3분
const EMAIL_TTL_MS = 24 * 60 * 60 * 1000; // 24시간
const MAX_ATTEMPTS = 5;

// ── OTP ──────────────────────────────────────────────
export function saveOtp(phone: string, otp: string): void {
  otpStore.set(phone, {
    phone,
    otp,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
    verified: false,
  });
}

export function verifyOtp(phone: string, otp: string): 'ok' | 'expired' | 'invalid' | 'exceeded' {
  const record = otpStore.get(phone);
  if (!record) return 'invalid';
  if (Date.now() > record.expiresAt) { otpStore.delete(phone); return 'expired'; }
  if (record.attempts >= MAX_ATTEMPTS) return 'exceeded';

  record.attempts += 1;
  if (record.otp !== otp) return 'invalid';

  record.verified = true;
  otpStore.delete(phone);
  verifiedSet.add(`phone:${phone}`);
  return 'ok';
}

// ── Email Token ───────────────────────────────────────
export function saveEmailToken(email: string, token: string): void {
  emailStore.set(token, {
    email,
    token,
    expiresAt: Date.now() + EMAIL_TTL_MS,
    verified: false,
  });
}

export function verifyEmailToken(token: string): 'ok' | 'expired' | 'invalid' {
  const record = emailStore.get(token);
  if (!record) return 'invalid';
  if (Date.now() > record.expiresAt) { emailStore.delete(token); return 'expired'; }

  const email = record.email;
  emailStore.delete(token);
  verifiedSet.add(`email:${email}`);
  return 'ok';
}

export function getEmailByToken(token: string): string | undefined {
  return emailStore.get(token)?.email;
}

// ── 재인증 방지 ────────────────────────────────────────
export function isAlreadyVerified(type: 'phone' | 'email', identifier: string): boolean {
  return verifiedSet.has(`${type}:${identifier}`);
}

// ── 만료 레코드 정리 (주기적으로 호출) ──────────────────
export function purgeExpired(): void {
  const now = Date.now();
  for (const [k, v] of otpStore) {
    if (now > v.expiresAt) otpStore.delete(k);
  }
  for (const [k, v] of emailStore) {
    if (now > v.expiresAt) emailStore.delete(k);
  }
}
