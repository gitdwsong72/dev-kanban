import { v4 as uuidv4 } from 'uuid';

export type PaymentMethod = 'card' | 'transfer';
export type PaymentStatus = 'pending' | 'success' | 'failed';

export interface PaymentRecord {
  id: string;
  userId: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  createdAt: string;
}

// 인메모리 결제 저장소 (실운영 시 DB로 교체)
const paymentStore = new Map<string, PaymentRecord>(); // key: id

export function savePayment(record: Omit<PaymentRecord, 'id' | 'createdAt'>): PaymentRecord {
  const payment: PaymentRecord = {
    ...record,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  paymentStore.set(payment.id, payment);
  return payment;
}

export function getPaymentsByUser(userId: string): PaymentRecord[] {
  return Array.from(paymentStore.values())
    .filter((p) => p.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getPaymentById(id: string): PaymentRecord | undefined {
  return paymentStore.get(id);
}
