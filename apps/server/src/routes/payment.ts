import { Router } from 'express';
import { savePayment, getPaymentsByUser, getPaymentById } from '../payment/store.js';
import type { PaymentMethod } from '../payment/store.js';

const router = Router();

// POST /api/payment/process — 결제 처리
router.post('/payment/process', (req, res) => {
  const { method, amount, userId } = req.body as {
    method: PaymentMethod;
    amount: number;
    userId: string;
  };

  // 입력 검증
  if (!userId || typeof userId !== 'string' || userId.trim() === '') {
    return res.status(400).json({ error: 'userId is required' });
  }
  if (!method || !['card', 'transfer'].includes(method)) {
    return res.status(400).json({ error: 'method must be card or transfer' });
  }
  if (typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({ error: 'amount must be a positive number' });
  }

  const payment = savePayment({ userId, method, amount, status: 'success' });

  return res.status(201).json({
    paymentId: payment.id,
    status: payment.status,
    amount: payment.amount,
    method: payment.method,
    createdAt: payment.createdAt,
  });
});

// GET /api/payment/history — 결제 내역 조회
router.get('/payment/history', (req, res) => {
  const { userId } = req.query as { userId?: string };

  if (!userId || userId.trim() === '') {
    return res.status(400).json({ error: 'userId query parameter is required' });
  }

  const records = getPaymentsByUser(userId);
  return res.json(records);
});

// GET /api/payment/:id — 단건 조회
router.get('/payment/:id', (req, res) => {
  const payment = getPaymentById(req.params['id'] ?? '');
  if (!payment) {
    return res.status(404).json({ error: 'Payment not found' });
  }
  return res.json(payment);
});

export { router as paymentRouter };
