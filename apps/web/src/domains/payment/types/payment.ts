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

export interface PaymentRequest {
  method: PaymentMethod;
  amount: number;
  userId: string;
}

export interface PaymentResult {
  paymentId: string;
  status: PaymentStatus;
  amount: number;
  method: PaymentMethod;
  createdAt: string;
}
