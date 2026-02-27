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
