import crypto from 'node:crypto';
import { NextFunction, Request, Response } from 'express';
import { getCsrfSecret } from '../config/csrf.js';

const CSRF_COOKIE_NAME = 'csrfToken';
const CSRF_HEADER_NAME = 'x-csrf-token';
const CSRF_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

const getCookieDomain = () => {
  if (process.env.COOKIE_DOMAIN) return process.env.COOKIE_DOMAIN;

  const frontendUrl = process.env.FRONTEND_URL;
  if (!frontendUrl) return undefined;

  try {
    const hostname = new URL(frontendUrl).hostname.replace(/^www\./, '');
    if (hostname === 'localhost' || /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
      return undefined;
    }
    return `.${hostname}`;
  } catch {
    return undefined;
  }
};

const shouldUseSecureCookies = () => {
  if (process.env.NODE_ENV === 'production') return true;

  try {
    return new URL(process.env.FRONTEND_URL || '').protocol === 'https:';
  } catch {
    return false;
  }
};

const signTokenPayload = (payload: string) =>
  crypto.createHmac('sha256', getCsrfSecret()).update(payload).digest('base64url');

const createCsrfToken = () => {
  const payload = [
    crypto.randomBytes(32).toString('base64url'),
    Date.now() + CSRF_TOKEN_TTL_MS
  ].join('.');
  return `${payload}.${signTokenPayload(payload)}`;
};

const verifyCsrfToken = (token: unknown) => {
  if (typeof token !== 'string') return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [nonce, expiresAt, signature] = parts;
  const payload = `${nonce}.${expiresAt}`;
  const expectedSignature = signTokenPayload(payload);
  const signatureBuffer = Buffer.from(signature, 'base64url');
  const expectedBuffer = Buffer.from(expectedSignature, 'base64url');

  if (signatureBuffer.length !== expectedBuffer.length) return false;
  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return false;

  const expiration = Number(expiresAt);
  return Number.isFinite(expiration) && Date.now() <= expiration;
};

const csrfCookieOptions = () => ({
  secure: shouldUseSecureCookies(),
  httpOnly: true,
  sameSite: 'strict' as const,
  maxAge: CSRF_TOKEN_TTL_MS,
  domain: getCookieDomain()
});

export const issueCsrfToken = (req: Request, res: Response): void => {
  const token = createCsrfToken();
  res.cookie(CSRF_COOKIE_NAME, token, csrfCookieOptions());
  res.status(200).json({ success: true, csrfToken: token });
};

export const csrfProtection = (req: Request, res: Response, next: NextFunction): void => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    next();
    return;
  }

  if (req.path.startsWith('/api/mediciones')) {
    next();
    return;
  }

  // Los clientes nativos (app movil) autentican con Bearer, no con cookies:
  // no hay riesgo CSRF porque el token se envia explicitamente en el header.
  const authHeader = req.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get(CSRF_HEADER_NAME);

  if (!cookieToken || !headerToken || cookieToken !== headerToken || !verifyCsrfToken(headerToken)) {
    res.status(403).json({
      success: false,
      mensaje: 'Token CSRF invalido o ausente'
    });
    return;
  }

  next();
};
