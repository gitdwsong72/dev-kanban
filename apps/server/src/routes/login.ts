import { Router } from 'express';
import { registerUser, authenticateUser, findUserByEmail } from '../auth/userStore.js';
import { createLoginToken, verifyLoginToken } from '../auth/token.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/login/register
router.post('/register', (req, res) => {
  const { email, password, name } = req.body as {
    email?: string;
    password?: string;
    name?: string;
  };

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'email, password, name은 필수입니다' });
  }

  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: '올바른 이메일 형식이 아닙니다' });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: '비밀번호는 최소 8자 이상이어야 합니다' });
  }

  if (findUserByEmail(email)) {
    return res.status(409).json({ error: '이미 등록된 이메일입니다' });
  }

  const user = registerUser(email, password, name);
  const token = createLoginToken(user.id, user.email, user.name);

  return res.status(201).json({
    message: '회원가입이 완료되었습니다',
    token,
    user: { id: user.id, email: user.email, name: user.name },
  });
});

// POST /api/login
router.post('/', (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    return res.status(400).json({ error: 'email과 password는 필수입니다' });
  }

  const user = authenticateUser(email, password);
  if (!user) {
    return res.status(401).json({ error: '이메일 또는 비밀번호가 올바르지 않습니다' });
  }

  const token = createLoginToken(user.id, user.email, user.name);

  return res.json({
    message: '로그인 성공',
    token,
    user: { id: user.id, email: user.email, name: user.name },
  });
});

// POST /api/login/logout
router.post('/logout', (req, res) => {
  // 클라이언트가 토큰을 삭제하는 방식 (stateless)
  // 실운영 시: 토큰 블랙리스트 또는 refresh token 무효화
  const authHeader = req.headers['authorization'];
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: '인증 토큰이 없습니다' });
  }
  return res.json({ message: '로그아웃 완료. 클라이언트에서 토큰을 삭제해주세요' });
});

// GET /api/login/me
router.get('/me', (req, res) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: '인증 토큰이 없습니다' });
  }

  const token = authHeader.slice(7);
  const payload = verifyLoginToken(token);
  if (!payload) {
    return res.status(401).json({ error: '유효하지 않거나 만료된 토큰입니다' });
  }

  return res.json({
    id: payload.sub,
    email: payload.email,
    name: payload.name,
    expiresAt: new Date(payload.exp).toISOString(),
  });
});

export { router as loginRouter };
