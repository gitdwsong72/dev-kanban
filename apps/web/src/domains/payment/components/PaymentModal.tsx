import { useState, useEffect } from 'react';
import { X, CreditCard, Building2, CheckCircle, XCircle } from 'lucide-react';
import { usePaymentStore } from '../stores/paymentStore';
import { useAuthStore } from '../../auth/stores/authStore';
import type { PaymentMethod } from '../types/payment';

interface PaymentModalProps {
  onClose: () => void;
}

export function PaymentModal({ onClose }: PaymentModalProps) {
  const [tab, setTab] = useState<PaymentMethod>('card');
  const [amount, setAmount] = useState('');
  const [amountError, setAmountError] = useState<string | null>(null);

  const { result, history, loading, error, processPayment, fetchHistory, clearError, clearResult } =
    usePaymentStore();
  const { loginUser } = useAuthStore();

  const userId = loginUser?.id ?? 'guest';

  useEffect(() => {
    fetchHistory(userId);
  }, [userId, fetchHistory]);

  function handleTabChange(t: PaymentMethod) {
    setTab(t);
    clearError();
    setAmountError(null);
  }

  function handleClose() {
    clearResult();
    clearError();
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAmountError(null);
    clearError();

    const parsedAmount = parseInt(amount, 10);
    if (isNaN(parsedAmount) || parsedAmount < 100) {
      setAmountError('최소 100원 이상 입력해주세요');
      return;
    }

    await processPayment(tab, parsedAmount, userId);
    await fetchHistory(userId);
  }

  function formatAmount(value: number): string {
    return value.toLocaleString('ko-KR') + '원';
  }

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleString('ko-KR', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  const displayError = amountError ?? error;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <CreditCard size={18} className="text-violet-600" />
            <span className="font-semibold text-slate-800">결제</span>
          </div>
          <button onClick={handleClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* 결제 성공 결과 */}
          {result && (
            <div className="flex flex-col items-center gap-2 py-3 bg-green-50 rounded-xl text-center">
              <CheckCircle size={32} className="text-green-500" />
              <p className="font-semibold text-green-700">결제 완료</p>
              <p className="text-sm text-green-600">
                {result.method === 'card' ? '카드' : '계좌이체'} · {formatAmount(result.amount)}
              </p>
              <p className="text-xs text-green-500">{formatDate(result.createdAt)}</p>
              <button
                onClick={() => { clearResult(); setAmount(''); }}
                className="mt-1 px-4 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors"
              >
                새 결제
              </button>
            </div>
          )}

          {/* 결제 폼 */}
          {!result && (
            <>
              {/* 결제 수단 탭 */}
              <div className="flex rounded-lg bg-slate-100 p-1">
                <button
                  onClick={() => handleTabChange('card')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    tab === 'card' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <CreditCard size={14} />
                  카드
                </button>
                <button
                  onClick={() => handleTabChange('transfer')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    tab === 'transfer' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Building2 size={14} />
                  계좌이체
                </button>
              </div>

              {/* 에러 메시지 */}
              {displayError && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-50 text-red-600 text-sm rounded-lg">
                  <XCircle size={14} />
                  {displayError}
                </div>
              )}

              {/* 금액 입력 폼 */}
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    결제 금액 (최소 100원)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="10000"
                    min={100}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100 transition-colors"
                  />
                </div>
                {loginUser && (
                  <p className="text-xs text-slate-400">결제 계정: {loginUser.email}</p>
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-violet-600 text-white rounded-lg text-sm font-medium hover:bg-violet-700 transition-colors disabled:opacity-60"
                >
                  {loading
                    ? '처리 중...'
                    : tab === 'card'
                    ? '카드 결제'
                    : '계좌이체 결제'}
                </button>
              </form>
            </>
          )}

          {/* 최근 결제 내역 */}
          {history.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-500 mb-2">최근 결제 내역</p>
              <ul className="space-y-1.5">
                {history.slice(0, 5).map((record) => (
                  <li
                    key={record.id}
                    className="flex items-center justify-between px-3 py-2 bg-slate-50 rounded-lg text-xs"
                  >
                    <div className="flex items-center gap-2">
                      {record.method === 'card' ? (
                        <CreditCard size={12} className="text-violet-500" />
                      ) : (
                        <Building2 size={12} className="text-blue-500" />
                      )}
                      <span className="text-slate-600">
                        {record.method === 'card' ? '카드' : '계좌이체'}
                      </span>
                    </div>
                    <span className="font-medium text-slate-800">{formatAmount(record.amount)}</span>
                    <span className="text-slate-400">{formatDate(record.createdAt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
