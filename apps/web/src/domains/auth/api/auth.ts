import { httpClient } from '@shared/lib/httpClient';
import type { AuthResult, LoginResult, RegisterResult } from '../types/auth';

export const authApi = {
  sendPhoneOtp: (phone: string) =>
    httpClient.post<{ message: string; otp?: string }>('/auth/phone/send', { phone }).then((r) => r.data),

  verifyPhoneOtp: (phone: string, otp: string) =>
    httpClient.post<AuthResult>('/auth/phone/verify', { phone, otp }).then((r) => r.data),

  sendEmailVerification: (email: string) =>
    httpClient.post<{ message: string; token?: string }>('/auth/email/send', { email }).then((r) => r.data),

  verifyEmailToken: (token: string) =>
    httpClient.get<AuthResult>(`/auth/email/verify?token=${encodeURIComponent(token)}`).then((r) => r.data),

  getMe: (token: string) =>
    httpClient
      .get<{ id: string; type: string; identifier: string; verifiedAt: string; expiresAt: string }>(
        '/auth/me',
        { headers: { Authorization: `Bearer ${token}` } },
      )
      .then((r) => r.data),

  // ── 로그인/회원가입/로그아웃 ─────────────────────────────
  login: (email: string, password: string) =>
    httpClient.post<LoginResult>('/login', { email, password }).then((r) => r.data),

  register: (email: string, password: string, name: string) =>
    httpClient.post<RegisterResult>('/login/register', { email, password, name }).then((r) => r.data),

  logout: (token: string) =>
    httpClient
      .post<{ message: string }>('/login/logout', {}, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.data),

  getLoginMe: (token: string) =>
    httpClient
      .get<{ id: string; email: string; name: string; expiresAt: string }>(
        '/login/me',
        { headers: { Authorization: `Bearer ${token}` } },
      )
      .then((r) => r.data),
};
