import { httpClient } from '@shared/lib/httpClient';
import type { PaymentRequest, PaymentResult, PaymentRecord } from '../types/payment';

export const paymentApi = {
  processPayment: (data: PaymentRequest): Promise<PaymentResult> =>
    httpClient.post<PaymentResult>('/payment/process', data).then((r) => r.data),

  getHistory: (userId: string): Promise<PaymentRecord[]> =>
    httpClient.get<PaymentRecord[]>(`/payment/history?userId=${encodeURIComponent(userId)}`).then((r) => r.data),

  getById: (id: string): Promise<PaymentRecord> =>
    httpClient.get<PaymentRecord>(`/payment/${encodeURIComponent(id)}`).then((r) => r.data),
};
