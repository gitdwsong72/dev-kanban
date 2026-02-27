import { createHash, randomBytes } from 'node:crypto';

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: string;
}

// 인메모리 유저 스토어 (실운영 시 DB로 교체)
const userMap = new Map<string, User>(); // key: email

function hashPassword(password: string): string {
  return createHash('sha256').update(password).digest('hex');
}

export function findUserByEmail(email: string): User | undefined {
  return userMap.get(email.toLowerCase());
}

export function registerUser(email: string, password: string, name: string): User {
  const id = randomBytes(8).toString('hex');
  const user: User = {
    id,
    email: email.toLowerCase(),
    passwordHash: hashPassword(password),
    name,
    createdAt: new Date().toISOString(),
  };
  userMap.set(user.email, user);
  return user;
}

export function authenticateUser(email: string, password: string): User | null {
  const user = findUserByEmail(email);
  if (!user) return null;
  const hash = hashPassword(password);
  if (hash !== user.passwordHash) return null;
  return user;
}
