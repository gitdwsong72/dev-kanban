import { createHmac, randomBytes } from 'node:crypto';

const SECRET = process.env['AUTH_SECRET'] ?? 'dev-kanban-auth-secret-change-in-prod';
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30일
const LOGIN_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7일

export interface TokenPayload {
  id: string;
  type: 'phone' | 'email';
  identifier: string;
  verifiedAt: string;
  exp: number;
}

export interface LoginTokenPayload {
  sub: string;   // user id
  email: string;
  name: string;
  type: 'login';
  iat: number;
  exp: number;
}

function b64url(input: string): string {
  return Buffer.from(input).toString('base64url');
}

function parseB64url(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

/** 인증 토큰 생성 (HMAC-SHA256 서명) */
export function createAuthToken(type: 'phone' | 'email', identifier: string): string {
  const payload: TokenPayload = {
    id: randomBytes(8).toString('hex'),
    type,
    identifier,
    verifiedAt: new Date().toISOString(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encodedPayload = b64url(JSON.stringify(payload));
  const sig = createHmac('sha256', SECRET).update(encodedPayload).digest('base64url');
  return `${encodedPayload}.${sig}`;
}

/** 토큰 검증 및 페이로드 반환 */
export function verifyAuthToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, sig] = parts as [string, string];
  const expectedSig = createHmac('sha256', SECRET).update(encodedPayload).digest('base64url');
  if (sig !== expectedSig) return null;

  try {
    const payload = JSON.parse(parseB64url(encodedPayload)) as TokenPayload;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

/** JWT-style 로그인 토큰 생성 (HMAC-SHA256 서명) */
export function createLoginToken(userId: string, email: string, name: string): string {
  const payload: LoginTokenPayload = {
    sub: userId,
    email,
    name,
    type: 'login',
    iat: Date.now(),
    exp: Date.now() + LOGIN_TOKEN_TTL_MS,
  };
  const encodedPayload = b64url(JSON.stringify(payload));
  const sig = createHmac('sha256', SECRET).update(encodedPayload).digest('base64url');
  return `${encodedPayload}.${sig}`;
}

/** 로그인 토큰 검증 */
export function verifyLoginToken(token: string): LoginTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encodedPayload, sig] = parts as [string, string];
  const expectedSig = createHmac('sha256', SECRET).update(encodedPayload).digest('base64url');
  if (sig !== expectedSig) return null;

  try {
    const payload = JSON.parse(parseB64url(encodedPayload)) as LoginTokenPayload;
    if (payload.type !== 'login') return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

/** 이메일 인증용 단회성 토큰 */
export function generateEmailToken(): string {
  return randomBytes(32).toString('hex');
}

/**
 * 이메일 발송 (개발 환경: 콘솔 출력)
 * 실운영: nodemailer / AWS SES / SendGrid 등으로 교체
 */
export function sendVerificationEmail(email: string, token: string): void {
  const link = `http://localhost:3000/auth/email/verify?token=${token}`;
  console.log(`[EMAIL→${email}] 이메일 인증 링크: ${link}`);
}
