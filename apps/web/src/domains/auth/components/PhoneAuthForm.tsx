import { useState } from 'react';
import { Smartphone, ArrowRight, RotateCcw } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';

export function PhoneAuthForm() {
  const { step, identifier, loading, error, devHint, setIdentifier, sendPhoneOtp, verifyPhoneOtp, reset } =
    useAuthStore();
  const [otp, setOtp] = useState('');

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    void sendPhoneOtp();
  }

  function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    void verifyPhoneOtp(otp);
  }

  if (step === 'done') return null;

  return (
    <div className="space-y-4">
      {step === 'input' && (
        <form onSubmit={handleSend} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              휴대폰 번호
            </label>
            <div className="relative">
              <Smartphone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="01012345678"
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
            {loading ? '발송 중...' : 'OTP 발송'}
            {!loading && <ArrowRight size={15} />}
          </button>
        </form>
      )}

      {step === 'otp' && (
        <form onSubmit={handleVerify} className="space-y-3">
          <p className="text-sm text-slate-600">
            <span className="font-medium">{identifier}</span>으로 OTP가 발송되었습니다.
          </p>
          {devHint && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-xs text-amber-800">
              [개발 모드] OTP: <span className="font-mono font-bold">{devHint}</span>
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">인증번호 (6자리)</label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-center tracking-widest font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? '인증 중...' : '인증 확인'}
          </button>
          <button
            type="button"
            onClick={() => { reset(); }}
            className="w-full flex items-center justify-center gap-1 py-2 text-sm text-slate-500 hover:text-slate-700"
          >
            <RotateCcw size={13} /> 번호 다시 입력
          </button>
        </form>
      )}
    </div>
  );
}
