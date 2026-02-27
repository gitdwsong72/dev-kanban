export type AuthMethod = 'phone' | 'email';
export type AuthStep = 'input' | 'otp' | 'pending' | 'done';

export interface AuthState {
  method: AuthMethod;
  step: AuthStep;
  identifier: string; // 전화번호 or 이메일
  token: string | null;
  verifiedAt: string | null;
  error: string | null;
  loading: boolean;
}

export interface AuthResult {
  message: string;
  token: string;
  type: AuthMethod;
  identifier: string;
}

// ── 로그인/회원가입 전용 타입 ──────────────────────────────
export interface LoginUser {
  id: string;
  email: string;
  name: string;
}

export interface LoginResult {
  message: string;
  token: string;
  user: LoginUser;
}

export interface RegisterResult {
  message: string;
  token: string;
  user: LoginUser;
}
