import { Router } from 'express';
import { generateOtp, validatePhone, normalizePhone, sendSms } from '../auth/otp.js';
import { generateEmailToken, sendVerificationEmail, createAuthToken, verifyAuthToken } from '../auth/token.js';
import { saveOtp, verifyOtp, saveEmailToken, verifyEmailToken, getEmailByToken, isAlreadyVerified } from '../auth/store.js';

const router = Router();

// ── 전화번호 OTP ──────────────────────────────────────────

// POST /api/auth/phone/send
router.post('/phone/send', (req, res) => {
  const { phone } = req.body as { phone?: string };
  if (!phone) return res.status(400).json({ error: 'phone은 필수입니다' });

  const normalized = normalizePhone(phone);
  if (!validatePhone(normalized)) {
    return res.status(400).json({ error: '올바른 전화번호 형식이 아닙니다 (예: 01012345678)' });
  }

  if (isAlreadyVerified('phone', normalized)) {
    return res.status(409).json({ error: '이미 인증된 전화번호입니다', alreadyVerified: true });
  }

  const otp = generateOtp();
  saveOtp(normalized, otp);
  sendSms(normalized, otp);

  // 개발 모드: OTP 응답에 포함 (운영 시 제거)
  const isDev = process.env['NODE_ENV'] !== 'production';
  return res.json({ message: 'OTP가 발송되었습니다', ...(isDev && { otp }) });
});

// POST /api/auth/phone/verify
router.post('/phone/verify', (req, res) => {
  const { phone, otp } = req.body as { phone?: string; otp?: string };
  if (!phone || !otp) return res.status(400).json({ error: 'phone, otp는 필수입니다' });

  const normalized = normalizePhone(phone);
  const result = verifyOtp(normalized, otp);

  if (result === 'expired') return res.status(410).json({ error: 'OTP가 만료되었습니다. 다시 요청해주세요' });
  if (result === 'exceeded') return res.status(429).json({ error: '인증 시도 횟수를 초과했습니다' });
  if (result === 'invalid') return res.status(401).json({ error: 'OTP가 일치하지 않습니다' });

  const token = createAuthToken('phone', normalized);
  return res.json({ message: '전화번호 인증 완료', token, type: 'phone', identifier: normalized });
});

// ── 이메일 인증 ────────────────────────────────────────────

// POST /api/auth/email/send
router.post('/email/send', (req, res) => {
  const { email } = req.body as { email?: string };
  if (!email) return res.status(400).json({ error: 'email은 필수입니다' });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: '올바른 이메일 형식이 아닙니다' });
  }

  if (isAlreadyVerified('email', email)) {
    return res.status(409).json({ error: '이미 인증된 이메일입니다', alreadyVerified: true });
  }

  const token = generateEmailToken();
  saveEmailToken(email, token);
  sendVerificationEmail(email, token);

  const isDev = process.env['NODE_ENV'] !== 'production';
  return res.json({ message: '인증 이메일이 발송되었습니다', ...(isDev && { token }) });
});

// GET /api/auth/email/verify?token=xxx
router.get('/email/verify', (req, res) => {
  const { token } = req.query as { token?: string };
  if (!token) return res.status(400).json({ error: 'token은 필수입니다' });

  const email = getEmailByToken(token);
  if (!email) return res.status(404).json({ error: '유효하지 않은 토큰입니다' });

  const result = verifyEmailToken(token);
  if (result === 'expired') return res.status(410).json({ error: '인증 링크가 만료되었습니다' });
  if (result === 'invalid') return res.status(401).json({ error: '유효하지 않은 토큰입니다' });

  const authToken = createAuthToken('email', email);
  return res.json({ message: '이메일 인증 완료', token: authToken, type: 'email', identifier: email });
});

// ── 인증 상태 확인 ──────────────────────────────────────────

// GET /api/auth/me
router.get('/me', (req, res) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: '인증 토큰이 없습니다' });
  }

  const token = authHeader.slice(7);
  const payload = verifyAuthToken(token);
  if (!payload) return res.status(401).json({ error: '유효하지 않거나 만료된 토큰입니다' });

  return res.json({
    id: payload.id,
    type: payload.type,
    identifier: payload.identifier,
    verifiedAt: payload.verifiedAt,
    expiresAt: new Date(payload.exp).toISOString(),
  });
});

export { router as authRouter };
