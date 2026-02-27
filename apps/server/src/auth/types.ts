export interface OtpRecord {
  phone: string;
  otp: string;
  expiresAt: number; // Date.now() + 3min
  attempts: number;
  verified: boolean;
}

export interface EmailTokenRecord {
  email: string;
  token: string;
  expiresAt: number; // Date.now() + 24hr
  verified: boolean;
}

export interface AuthSession {
  id: string;
  type: 'phone' | 'email';
  identifier: string;
  verifiedAt: string;
}
