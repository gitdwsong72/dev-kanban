import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { paymentApi } from '../api/payment';
import type { PaymentMethod, PaymentResult, PaymentRecord } from '../types/payment';

interface PaymentStoreState {
  result: PaymentResult | null;
  history: PaymentRecord[];
  loading: boolean;
  error: string | null;

  processPayment: (method: PaymentMethod, amount: number, userId: string) => Promise<void>;
  fetchHistory: (userId: string) => Promise<void>;
  clearError: () => void;
  clearResult: () => void;
}

export const usePaymentStore = create<PaymentStoreState>()(
  devtools(
    persist(
      (set) => ({
        result: null,
        history: [],
        loading: false,
        error: null,

        processPayment: async (method, amount, userId) => {
          set({ loading: true, error: null, result: null });
          try {
            const result = await paymentApi.processPayment({ method, amount, userId });
            set({ result, loading: false });
          } catch (err: unknown) {
            const msg = getErrorMessage(err) ?? '결제 처리에 실패했습니다';
            set({ error: msg, loading: false });
          }
        },

        fetchHistory: async (userId) => {
          set({ loading: true, error: null });
          try {
            const history = await paymentApi.getHistory(userId);
            set({ history, loading: false });
          } catch (err: unknown) {
            const msg = getErrorMessage(err) ?? '결제 내역 조회에 실패했습니다';
            set({ error: msg, loading: false });
          }
        },

        clearError: () => set({ error: null }),
        clearResult: () => set({ result: null }),
      }),
      {
        name: 'payment-store',
        partialize: (s) => ({ history: s.history }),
      },
    ),
    { name: 'payment-store' },
  ),
);

function getErrorMessage(err: unknown): string | null {
  if (err && typeof err === 'object' && 'response' in err) {
    const res = (err as { response?: { data?: { error?: string } } }).response;
    return res?.data?.error ?? null;
  }
  return null;
}
