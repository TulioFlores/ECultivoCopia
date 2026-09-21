import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { UserModel } from '../models/User.model.js';
import { DispositivoModel } from '../models/Dispositivo.model.js';
import { sendPasswordResetEmail } from '../services/mailer.service.js';
import { getJwtPrivateKey, getJwtPublicKey, jwtSignOptions, jwtVerifyOptions } from '../config/jwt.js';
import { verifyTotpCode } from '../utils/totp.js';

const getFrontendUrl = () => {
  const configuredUrl = process.env.FRONTEND_URL?.trim();
  if (configuredUrl) {
    try {
      const hostname = new URL(configuredUrl).hostname;
      const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
      if (!(process.env.NODE_ENV === 'production' && isLocalhost)) {
        return configuredUrl.replace(/\/$/, '');
      }
    } catch {
      if (process.env.NODE_ENV !== 'production') return configuredUrl.replace(/\/$/, '');
    }
  }
  return process.env.NODE_ENV === 'production' ? 'https://ecultivo.xyz' : 'http://localhost:3001';
};
const OAUTH_MFA_COOKIE_NAME = 'oauthMfaToken';

const getSharedCookieDomain = () => {
  if (process.env.COOKIE_DOMAIN) return process.env.COOKIE_DOMAIN;

  try {
    const hostname = new URL(getFrontendUrl()).hostname.replace(/^www\./, '');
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
    return new URL(getFrontendUrl()).protocol === 'https:';
  } catch {
    return false;
  }
};

const getCookieOptions = () => ({
  secure: shouldUseSecureCookies(),
  sameSite: 'strict' as const,
  maxAge: 24 * 60 * 60 * 1000,
  domain: getSharedCookieDomain()
});

const getClearCookieOptions = () => {
  const { maxAge, ...options } = getCookieOptions();
  return options;
};

const setOAuthMfaCookie = (res: Response, user: any) => {
  const token = jwt.sign(
    { id: user.id, email: user.email, type: 'oauth_mfa' },
    getJwtPrivateKey(),
    { ...jwtSignOptions, expiresIn: '5m' }
  );

  res.cookie(OAUTH_MFA_COOKIE_NAME, token, {
    ...getCookieOptions(),
    maxAge: 5 * 60 * 1000,
    httpOnly: true
  });
};

const clearOAuthMfaCookie = (res: Response) => {
  res.clearCookie(OAUTH_MFA_COOKIE_NAME, getClearCookieOptions());
};

const setSessionCookies = async (res: Response, user: any) => {
  const token = jwt.sign(
    { id: user.id, email: user.email },
    getJwtPrivateKey(),
    { ...jwtSignOptions, expiresIn: '24h' }
  );

  const dispositivos = await DispositivoModel.listarPorUsuario(user.id);
  const firstDeviceId = dispositivos.length > 0 ? dispositivos[0].id : null;
  const cookieOptions = getCookieOptions();

  res.cookie('token', token, { ...cookieOptions, httpOnly: true });
  res.cookie('usuarioId', user.id, { ...cookieOptions, httpOnly: true });
  if (firstDeviceId) {
    res.cookie('dispositivoId', firstDeviceId, { ...cookieOptions, httpOnly: true });
  }

  return { token, firstDeviceId };
};

const getGoogleRedirectUri = () => process.env.GOOGLE_REDIRECT_URI || `${getFrontendUrl()}/api/auth/google/callback`;
const getOAuthStateSecret = () => process.env.OAUTH_STATE_SECRET;

const signOAuthStatePayload = (encodedPayload: string, secret: string) =>
  crypto.createHmac('sha256', secret).update(encodedPayload).digest('base64url');

const createSignedOAuthState = () => {
  const secret = getOAuthStateSecret();
  if (!secret) return null;

  const payload = {
    nonce: crypto.randomBytes(24).toString('hex'),
    iat: Date.now(),
    exp: Date.now() + 10 * 60 * 1000
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = signOAuthStatePayload(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
};

const isValidSignedOAuthState = (state: unknown) => {
  const secret = getOAuthStateSecret();
  if (!secret || typeof state !== 'string') return false;

  const [encodedPayload, signature, extra] = state.split('.');
  if (!encodedPayload || !signature || extra !== undefined) return false;

  const expectedSignature = signOAuthStatePayload(encodedPayload, secret);
  const signatureBuffer = Buffer.from(signature, 'base64url');
  const expectedBuffer = Buffer.from(expectedSignature, 'base64url');

  if (signatureBuffer.length !== expectedBuffer.length) return false;
  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) return false;

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as { exp?: number };
    return typeof payload.exp === 'number' && Date.now() <= payload.exp;
  } catch {
    return false;
  }
};

const splitMexicanLastNames = (familyName?: string) => {
  const normalized = familyName?.trim().replace(/\s+/g, ' ') || '';
  if (!normalized) {
    return { apellidoPaterno: 'Sin apellido', apellidoMaterno: '' };
  }

  const parts = normalized.split(' ');
  if (parts.length === 1) {
    return { apellidoPaterno: parts[0], apellidoMaterno: '' };
  }

  const lowercaseParticles = new Set(['de', 'del', 'la', 'las', 'los', 'y']);
  const firstLastNameParts = [parts[0]];
  let nextIndex = 1;

  while (
    nextIndex < parts.length - 1 &&
    lowercaseParticles.has(parts[nextIndex].toLocaleLowerCase('es-MX'))
  ) {
    firstLastNameParts.push(parts[nextIndex], parts[nextIndex + 1]);
    nextIndex += 2;
  }

  return {
    apellidoPaterno: firstLastNameParts.join(' '),
    apellidoMaterno: parts.slice(nextIndex).join(' ')
  };
};

export const loginUsuario = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, mfaCode } = req.body;

    // 0. Validar campos obligatorios
    if (!email || !password) {
      res.status(400).json({ success: false, mensaje: 'El correo y la contraseña son obligatorios' });
      return;
    }

    // 1. Verificar si el usuario existe
    const user = await UserModel.buscarPorCorreo(email);
    if (!user) {
      res.status(401).json({ success: false, mensaje: 'Credenciales inválidas' });
      return;
    }

    // 2. Comparar la contraseña ingresada con el hash de la base de datos
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      res.status(401).json({ success: false, mensaje: 'Credenciales inválidas' });
      return;
    }

    if (user.mfa_enabled) {
      if (!mfaCode) {
        res.status(200).json({
          success: true,
          mfaRequired: true,
          mensaje: 'Se requiere codigo de autenticacion'
        });
        return;
      }

      if (!user.mfa_secret || !verifyTotpCode(user.mfa_secret, mfaCode)) {
        res.status(401).json({ success: false, mensaje: 'Codigo de autenticacion invalido' });
        return;
      }
    }

    const { token, firstDeviceId } = await setSessionCookies(res, user);

    // 6. Enviar respuesta al frontend (token para clientes nativos sin cookies)
    res.status(200).json({
      success: true,
      mensaje: 'Inicio de sesión exitoso',
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        dispositivoId: firstDeviceId
      }
    });

  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const iniciarLoginGoogle = (req: Request, res: Response): void => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const state = createSignedOAuthState();

  if (!clientId || !state) {
    res.redirect(`${getFrontendUrl()}/login?error=google_config`);
    return;
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getGoogleRedirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account',
    state
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
};

export const callbackGoogle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code, state } = req.query;

    if (!code || !isValidSignedOAuthState(state)) {
      res.redirect(`${getFrontendUrl()}/login?error=google_state`);
      return;
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      res.redirect(`${getFrontendUrl()}/login?error=google_config`);
      return;
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: getGoogleRedirectUri(),
        grant_type: 'authorization_code'
      })
    });

    if (!tokenResponse.ok) {
      res.redirect(`${getFrontendUrl()}/login?error=google_token`);
      return;
    }

    const tokenData = await tokenResponse.json() as { access_token?: string };
    if (!tokenData.access_token) {
      res.redirect(`${getFrontendUrl()}/login?error=google_token`);
      return;
    }

    const profileResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });

    if (!profileResponse.ok) {
      res.redirect(`${getFrontendUrl()}/login?error=google_profile`);
      return;
    }

    const googleProfile = await profileResponse.json() as {
      email?: string;
      email_verified?: boolean;
      given_name?: string;
      family_name?: string;
      name?: string;
    };

    if (!googleProfile.email || googleProfile.email_verified === false) {
      res.redirect(`${getFrontendUrl()}/login?error=google_email`);
      return;
    }

    let user = await UserModel.buscarPorCorreo(googleProfile.email);
    if (!user) {
      const temporaryPasswordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
      const { apellidoPaterno, apellidoMaterno } = splitMexicanLastNames(googleProfile.family_name);
      user = await UserModel.crearUsuarioOAuth(
        googleProfile.given_name || googleProfile.name || 'Usuario',
        apellidoPaterno,
        apellidoMaterno,
        googleProfile.email,
        temporaryPasswordHash
      );
    }

    if (user.mfa_enabled) {
      if (!user.mfa_secret) {
        res.redirect(`${getFrontendUrl()}/login?error=google_auth`);
        return;
      }

      setOAuthMfaCookie(res, user);
      res.redirect(`${getFrontendUrl()}/auth/mfa`);
      return;
    }

    await setSessionCookies(res, user);
    res.redirect(`${getFrontendUrl()}/auth/oauth-complete`);
  } catch (error) {
    console.error('Error en Google OAuth:', error);
    res.redirect(`${getFrontendUrl()}/login?error=google_auth`);
  }
};

export const completarMfaGoogle = async (req: Request, res: Response): Promise<void> => {
  try {
    const { code } = req.body;
    const pendingToken = req.cookies?.[OAUTH_MFA_COOKIE_NAME];

    if (!pendingToken) {
      res.status(401).json({ success: false, mensaje: 'La verificacion de Google expiro. Inicia sesion de nuevo.' });
      return;
    }

    let decoded: any;
    try {
      decoded = jwt.verify(pendingToken, getJwtPublicKey(), jwtVerifyOptions);
    } catch {
      clearOAuthMfaCookie(res);
      res.status(401).json({ success: false, mensaje: 'La verificacion de Google expiro. Inicia sesion de nuevo.' });
      return;
    }

    if (decoded.type !== 'oauth_mfa' || !decoded.id) {
      clearOAuthMfaCookie(res);
      res.status(401).json({ success: false, mensaje: 'Verificacion MFA invalida' });
      return;
    }

    const user = await UserModel.buscarPorIdFull(decoded.id);
    if (!user?.mfa_enabled || !user.mfa_secret) {
      clearOAuthMfaCookie(res);
      res.status(401).json({ success: false, mensaje: 'Verificacion MFA invalida' });
      return;
    }

    if (!verifyTotpCode(user.mfa_secret, code)) {
      res.status(401).json({ success: false, mensaje: 'Codigo de autenticacion invalido' });
      return;
    }

    const firstDeviceId = await setSessionCookies(res, user);
    clearOAuthMfaCookie(res);
    res.status(200).json({
      success: true,
      mensaje: 'Inicio de sesion exitoso',
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        dispositivoId: firstDeviceId
      }
    });
  } catch (error) {
    console.error('Error completando MFA de Google:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const solicitarCambioPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.body;
    const user = await UserModel.buscarPorCorreo(email);
    if (!user) {
      res.status(200).json({ success: true, mensaje: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.' });
      return;
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, type: 'reset' },
      getJwtPrivateKey(),
      { ...jwtSignOptions, expiresIn: '1h' }
    );
    await sendPasswordResetEmail(user.email, user.nombre, token);
    res.status(200).json({ success: true, mensaje: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.' });
  } catch (error) {
    console.error('Error en solicitarCambioPassword:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const restablecerPassword = async (req: Request, res: Response): Promise<void> => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      res.status(400).json({ success: false, mensaje: 'Token y nueva contraseña son requeridos' });
      return;
    }
    let decoded: any;
    try {
      decoded = jwt.verify(token, getJwtPublicKey(), jwtVerifyOptions);
    } catch (err) {
      res.status(401).json({ success: false, mensaje: 'Enlace inválido o expirado' });
      return;
    }
    if (decoded.type !== 'reset') {
      res.status(401).json({ success: false, mensaje: 'Token inválido' });
      return;
    }

    // Validar seguridad de la nueva contraseña (igual que en registro)
    const isValidPassword = (password: string): boolean => {
      if (password.length < 10) return false;
      if (!/[A-Z]/.test(password)) return false;
      if (!/[a-z]/.test(password)) return false;
      if (!/[0-9]/.test(password)) return false;
      if (!/[^A-Za-z0-9]/.test(password)) return false;
      if (/(.)\1{3,}/.test(password)) return false;
      return true;
    };

    if (!isValidPassword(newPassword)) {
      res.status(400).json({ success: false, mensaje: 'La nueva contraseña no cumple con los requisitos de seguridad' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHashed = await bcrypt.hash(newPassword, salt);
    await UserModel.actualizarPassword(decoded.id, passwordHashed);
    res.status(200).json({ success: true, mensaje: 'Contraseña actualizada exitosamente' });
  } catch (error) {
    console.error('Error en restablecerPassword:', error);
    res.status(500).json({ success: false, mensaje: 'Error interno del servidor' });
  }
};

export const logoutUsuario = (req: Request, res: Response): void => {
  const cookieOptions = getClearCookieOptions();
  res.clearCookie('token', cookieOptions);
  res.clearCookie('usuarioId', cookieOptions);
  res.clearCookie('dispositivoId', cookieOptions);
  clearOAuthMfaCookie(res);
  res.status(200).json({ success: true, mensaje: 'Sesión cerrada exitosamente' });
};
