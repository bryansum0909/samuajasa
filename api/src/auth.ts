import { randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { httpError } from './util';

export interface JwtUser {
  uid: string;
  role: 'customer' | 'technician' | 'admin';
  name: string;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: JwtUser;
    }
  }
}

const secret = () => process.env.JWT_SECRET || 'dev-secret';

/** Hash password format: scrypt$<salthex>$<hashhex>. */
export function hashPassword(pw: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(pw, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(pw: string, stored: string | null | undefined): boolean {
  if (!stored) return false;
  const parts = stored.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  try {
    const calc = scryptSync(pw, parts[1], 64);
    const expect = Buffer.from(parts[2], 'hex');
    return calc.length === expect.length && timingSafeEqual(calc, expect);
  } catch {
    return false;
  }
}

/** JWT HS256, kedaluwarsa 7 hari. Payload: { uid, role, name }. */
export function signToken(user: { id: string; role: string; name: string }): string {
  return jwt.sign({ uid: user.id, role: user.role, name: user.name }, secret(), {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
}

function parseToken(req: Request): JwtUser | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  try {
    const payload = jwt.verify(header.slice(7), secret(), { algorithms: ['HS256'] }) as any;
    if (!payload?.uid || !payload?.role) return null;
    return { uid: payload.uid, role: payload.role, name: payload.name ?? '' };
  } catch {
    return null;
  }
}

/** Set req.auth bila token valid; tidak pernah menolak request. */
export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const user = parseToken(req);
  if (user) req.auth = user;
  next();
}

/** Wajib login (role apa pun). */
export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const user = parseToken(req);
  if (!user) return next(httpError(401, 'Silakan login terlebih dahulu'));
  req.auth = user;
  next();
}

/** Wajib login dengan salah satu role tertentu. */
export function requireRole(...roles: JwtUser['role'][]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const user = parseToken(req);
    if (!user) return next(httpError(401, 'Silakan login terlebih dahulu'));
    if (!roles.includes(user.role)) return next(httpError(403, 'Akses ditolak untuk peran Anda'));
    req.auth = user;
    next();
  };
}
