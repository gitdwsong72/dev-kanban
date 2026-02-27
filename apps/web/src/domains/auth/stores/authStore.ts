import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { authApi } from '../api/auth';
import type { AuthMethod, AuthStep, LoginUser } from '../types/auth';

interface AuthStoreState {
  method: AuthMethod;
  step: AuthStep;
  identifier: string;
  token: string | null;
  verifiedAt: string | null;
  error: string | null;
  loading: boolean;
  // 개발용 힌트 (OTP/이메일 토큰)
  devHint: string | null;

  // ── 로그인/회원가입 상태 ──────────────────────────────
  loginToken: string | null;
  loginUser: LoginUser | null;
  isLoggedIn: boolean;

  setMethod: (method: AuthMethod) => void;
  setIdentifier: (identifier: string) => void;
  clearError: () => void;
  reset: () => void;

  sendPhoneOtp: () => Promise<void>;
  verifyPhoneOtp: (otp: string) => Promise<void>;
  sendEmailVerification: () => Promise<void>;
  verifyEmailToken: (token: string) => Promise<void>;

  // ── 로그인/회원가입/로그아웃 액션 ────────────────────
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const INITIAL: Pick<
  AuthStoreState,
  'method' | 'step' | 'identifier' | 'token' | 'verifiedAt' | 'error' | 'loading' | 'devHint' |
  'loginToken' | 'loginUser' | 'isLoggedIn'
> = {
  method: 'phone',
  step: 'input',
  identifier: '',
  token: null,
  verifiedAt: null,
  error: null,
  loading: false,
  devHint: null,
  loginToken: null,
  loginUser: null,
  isLoggedIn: false,
};

export const useAuthStore = create<AuthStoreState>()(
  devtools(
    persist(
      (set, get) => ({
        ...INITIAL,

        setMethod: (method) => set({ method, step: 'input', error: null, devHint: null }),
        setIdentifier: (identifier) => set({ identifier }),
        clearError: () => set({ error: null }),
        reset: () => set(INITIAL),

        sendPhoneOtp: async () => {
          set({ loading: true, error: null, devHint: null });
          try {
            const res = await authApi.sendPhoneOtp(get().identifier);
            set({ step: 'otp', loading: false, devHint: res.otp ?? null });
          } catch (err: unknown) {
            const msg = getErrorMessage(err) ?? 'OTP 발송에 실패했습니다';
            set({ error: msg, loading: false });
          }
        },

        verifyPhoneOtp: async (otp) => {
          set({ loading: true, error: null });
          try {
            const res = await authApi.verifyPhoneOtp(get().identifier, otp);
            set({ step: 'done', token: res.token, verifiedAt: new Date().toISOString(), loading: false });
          } catch (err: unknown) {
            const msg = getErrorMessage(err) ?? 'OTP 인증에 실패했습니다';
            set({ error: msg, loading: false });
          }
        },

        sendEmailVerification: async () => {
          set({ loading: true, error: null, devHint: null });
          try {
            const res = await authApi.sendEmailVerification(get().identifier);
            set({ step: 'pending', loading: false, devHint: res.token ?? null });
          } catch (err: unknown) {
            const msg = getErrorMessage(err) ?? '이메일 발송에 실패했습니다';
            set({ error: msg, loading: false });
          }
        },

        verifyEmailToken: async (token) => {
          set({ loading: true, error: null });
          try {
            const res = await authApi.verifyEmailToken(token);
            set({ step: 'done', token: res.token, verifiedAt: new Date().toISOString(), loading: false });
          } catch (err: unknown) {
            const msg = getErrorMessage(err) ?? '이메일 인증에 실패했습니다';
            set({ error: msg, loading: false });
          }
        },

        // ── 로그인/회원가입/로그아웃 ──────────────────────────
        login: async (email, password) => {
          set({ loading: true, error: null });
          try {
            const res = await authApi.login(email, password);
            set({ loginToken: res.token, loginUser: res.user, isLoggedIn: true, loading: false, error: null });
          } catch (err: unknown) {
            const msg = getErrorMessage(err) ?? '로그인에 실패했습니다';
            set({ error: msg, loading: false });
          }
        },

        register: async (email, password, name) => {
          set({ loading: true, error: null });
          try {
            const res = await authApi.register(email, password, name);
            set({ loginToken: res.token, loginUser: res.user, isLoggedIn: true, loading: false, error: null });
          } catch (err: unknown) {
            const msg = getErrorMessage(err) ?? '회원가입에 실패했습니다';
            set({ error: msg, loading: false });
          }
        },

        logout: async () => {
          set({ loading: true, error: null });
          try {
            const { loginToken } = get();
            if (loginToken) {
              await authApi.logout(loginToken);
            }
          } catch {
            // 로그아웃은 항상 로컬 상태를 초기화
          } finally {
            set({ loginToken: null, loginUser: null, isLoggedIn: false, loading: false });
          }
        },
      }),
      {
        name: 'auth-store',
        partialize: (s) => ({
          token: s.token,
          verifiedAt: s.verifiedAt,
          loginToken: s.loginToken,
          loginUser: s.loginUser,
          isLoggedIn: s.isLoggedIn,
        }),
      },
    ),
    { name: 'auth-store' },
  ),
);

function getErrorMessage(err: unknown): string | null {
  if (err && typeof err === 'object' && 'response' in err) {
    const res = (err as { response?: { data?: { error?: string } } }).response;
    return res?.data?.error ?? null;
  }
  return null;
}
