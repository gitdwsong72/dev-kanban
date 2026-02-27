import { X, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { PhoneAuthForm } from './PhoneAuthForm';
import { EmailAuthForm } from './EmailAuthForm';
import type { AuthMethod } from '../types/auth';

interface AuthModalProps {
  onClose: () => void;
}

export function AuthModal({ onClose }: AuthModalProps) {
  const { method, step, identifier, verifiedAt, setMethod, reset } = useAuthStore();

  function handleTabChange(m: AuthMethod) {
    reset();
    setMethod(m);
  }

  function handleClose() {
    if (step !== 'done') reset();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-blue-600" />
            <span className="font-semibold text-slate-800">본인인증</span>
          </div>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          {/* 인증 완료 */}
          {step === 'done' ? (
            <div className="text-center py-4 space-y-3">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-green-100">
                <ShieldCheck size={28} className="text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">인증 완료</p>
                <p className="text-sm text-slate-500 mt-1">
                  {method === 'phone' ? '📱 ' : '📧 '}
                  {identifier}
                </p>
                {verifiedAt && (
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(verifiedAt).toLocaleString('ko-KR')}
                  </p>
                )}
              </div>
              <button
                onClick={handleClose}
                className="w-full py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
              >
                완료
              </button>
            </div>
          ) : (
            <>
              {/* 탭 */}
              <div className="flex rounded-lg bg-slate-100 p-1 mb-4">
                {(['phone', 'email'] as AuthMethod[]).map((m) => (
                  <button
                    key={m}
                    onClick={() => handleTabChange(m)}
                    className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      method === m ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {m === 'phone' ? '📱 휴대폰' : '📧 이메일'}
                  </button>
                ))}
              </div>

              {/* 폼 */}
              {method === 'phone' ? <PhoneAuthForm /> : <EmailAuthForm />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
