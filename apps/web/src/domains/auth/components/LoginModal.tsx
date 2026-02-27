import { useState } from 'react';
import { X, LogIn } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

interface LoginModalProps {
  onClose: () => void;
  defaultTab?: 'login' | 'register';
}

export function LoginModal({ onClose, defaultTab = 'login' }: LoginModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>(defaultTab);
  const { login, register, logout, isLoggedIn, loginUser, loading, error, clearError } = useAuthStore();

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPasswordConfirm, setRegPasswordConfirm] = useState('');
  const [regName, setRegName] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  function handleTabChange(t: 'login' | 'register') {
    setTab(t);
    clearError();
    setFormError(null);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    clearError();
    await login(loginEmail, loginPassword);
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    clearError();

    if (regPassword !== regPasswordConfirm) {
      setFormError('비밀번호가 일치하지 않습니다');
      return;
    }
    if (regPassword.length < 8) {
      setFormError('비밀번호는 최소 8자 이상이어야 합니다');
      return;
    }
    await register(regEmail, regPassword, regName);
  }

  async function handleLogout() {
    await logout();
    onClose();
  }

  const displayError = formError ?? error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <LogIn size={18} className="text-blue-600" />
            <span className="font-semibold text-slate-800">
              {isLoggedIn ? '내 계정' : tab === 'login' ? '로그인' : '회원가입'}
            </span>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          {/* 로그인된 상태 */}
          {isLoggedIn && loginUser ? (
            <div className="text-center py-4 space-y-4">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-blue-100">
                <span className="text-2xl font-bold text-blue-600">
                  {loginUser.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-semibold text-slate-800">{loginUser.name}</p>
                <p className="text-sm text-slate-500 mt-0.5">{loginUser.email}</p>
              </div>
              <button
                onClick={handleLogout}
                disabled={loading}
                className="w-full py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors disabled:opacity-60"
              >
                {loading ? '로그아웃 중...' : '로그아웃'}
              </button>
              <button
                onClick={onClose}
                className="w-full py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors"
              >
                닫기
              </button>
            </div>
          ) : (
            <>
              {/* 탭 */}
              <div className="flex rounded-lg bg-slate-100 p-1 mb-4">
                {(['login', 'register'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => handleTabChange(t)}
                    className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      tab === t ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {t === 'login' ? '로그인' : '회원가입'}
                  </button>
                ))}
              </div>

              {/* 에러 메시지 */}
              {displayError && (
                <div className="mb-3 px-3 py-2 bg-red-50 text-red-600 text-sm rounded-lg">
                  {displayError}
                </div>
              )}

              {/* 로그인 폼 */}
              {tab === 'login' && (
                <form onSubmit={handleLogin} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">이메일</label>
                    <input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="example@email.com"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">비밀번호</label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="비밀번호를 입력하세요"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 mt-1"
                  >
                    {loading ? '로그인 중...' : '로그인'}
                  </button>
                </form>
              )}

              {/* 회원가입 폼 */}
              {tab === 'register' && (
                <form onSubmit={handleRegister} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">이름</label>
                    <input
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="홍길동"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">이메일</label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="example@email.com"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">비밀번호 (8자 이상)</label>
                    <input
                      type="password"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="비밀번호를 입력하세요"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">비밀번호 확인</label>
                    <input
                      type="password"
                      value={regPasswordConfirm}
                      onChange={(e) => setRegPasswordConfirm(e.target.value)}
                      placeholder="비밀번호를 다시 입력하세요"
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 mt-1"
                  >
                    {loading ? '처리 중...' : '회원가입'}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
