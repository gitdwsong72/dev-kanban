import { randomInt } from 'node:crypto';

/** 6자리 OTP 생성 */
export function generateOtp(): string {
  return String(randomInt(100000, 999999));
}

/** 전화번호 형식 검증 (E.164 간소화: 010xxxxxxxx) */
export function validatePhone(phone: string): boolean {
  return /^01[0-9]{8,9}$/.test(phone.replace(/-/g, ''));
}

export function normalizePhone(phone: string): string {
  return phone.replace(/-/g, '');
}

/**
 * SMS 발송 (개발 환경: 콘솔 출력)
 * 실운영: Twilio / AWS SNS / NHN Cloud SMS 등으로 교체
 */
export function sendSms(phone: string, otp: string): void {
  console.log(`[SMS→${phone}] 본인인증 OTP: ${otp} (3분 유효)`);
}
