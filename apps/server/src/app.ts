import express from 'express';
import cors from 'cors';
import { tasksRouter } from './routes/tasks.js';
import { authRouter } from './routes/auth.js';
import { loginRouter } from './routes/login.js';
import { paymentRouter } from './routes/payment.js';
import { purgeExpired } from './auth/store.js';

const app = express();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json());

app.use('/api', tasksRouter);
app.use('/api/auth', authRouter);
app.use('/api/login', loginRouter);
app.use('/api', paymentRouter);

// 5분마다 만료된 OTP/토큰 정리
setInterval(purgeExpired, 5 * 60 * 1000);

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

export { app };
