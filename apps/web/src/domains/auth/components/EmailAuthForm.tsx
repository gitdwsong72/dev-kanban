import { useState } from 'react';
import { Mail, ArrowRight, RotateCcw } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

export function EmailAuthForm() {
  const { step, identifier, loading, error, devHint, setIdentifier, sendEmailVerification, verifyEmailToken, reset } =
    useAuthStore();
  const [manualToken, setManualToken] = useState('');

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    void sendEmailVerification();
  }

  function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    void verifyEmailToken(manualToken);
  }

  if (step === 'done') return null;

  return (
    <div className="space-y-4">
      {step === 'input' && (
        <form onSubmit={handleSend} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">이메일 주소</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading || !identifier}
            className="w-full flex items-center justify-center gap-2 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? '발송 중...' : '인증 메일 발송'}
            {!loading && <ArrowRight size={15} />}
          </button>
        </form>
      )}

      {step === 'pending' && (
        <form onSubmit={handleVerify} className="space-y-3">
          <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-800">
            <p className="font-medium">{identifier}</p>
            <p className="mt-0.5 text-xs">받은 편지함에서 인증 링크를 클릭하세요 (24시간 유효)</p>
          </div>
          {devHint && (
            <div className="space-y-2">
              <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800">
                [개발 모드] 토큰: <span className="font-mono break-all">{devHint}</span>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">토큰 직접 입력 (개발용)</label>
                <input
                  type="text"
                  value={manualToken}
                  onChange={(e) => setManualToken(e.target.value.trim())}
                  placeholder="토큰 붙여넣기"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !manualToken}
                className="w-full py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 disabled:opacity-50 transition-colors"
              >
                {loading ? '인증 중...' : '토큰으로 인증'}
              </button>
            </div>
          )}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="button"
            onClick={() => { reset(); }}
            className="w-full flex items-center justify-center gap-1 py-2 text-sm text-slate-500 hover:text-slate-700"
          >
            <RotateCcw size={13} /> 이메일 다시 입력
          </button>
        </form>
      )}
    </div>
  );
}
