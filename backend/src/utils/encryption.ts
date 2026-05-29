import crypto from 'node:crypto';

const ENCRYPTION_PREFIX = 'enc:v1:';
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

export const isDataEncryptionConfigured = () => Boolean(process.env.DATA_ENCRYPTION_KEY);

const getDataEncryptionKey = () => {
  const rawKey = process.env.DATA_ENCRYPTION_KEY;

  if (!rawKey) {
    throw new Error('DATA_ENCRYPTION_KEY no esta configurada');
  }

  const key = Buffer.from(rawKey, 'base64');
  if (key.length !== 32) {
    throw new Error('DATA_ENCRYPTION_KEY debe ser una clave base64 de 32 bytes');
  }

  return key;
};

export const isEncryptedValue = (value: unknown) =>
  typeof value === 'string' && value.startsWith(ENCRYPTION_PREFIX);

export const encryptText = (value: string | null | undefined) => {
  if (value === null || value === undefined || value === '') return value ?? null;
  if (isEncryptedValue(value)) return value;

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', getDataEncryptionKey(), iv, {
    authTagLength: AUTH_TAG_LENGTH
  });

  const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [
    ENCRYPTION_PREFIX,
    iv.toString('base64url'),
    authTag.toString('base64url'),
    encrypted.toString('base64url')
  ].join('.');
};

export const decryptText = (value: string | null | undefined) => {
  if (value === null || value === undefined || value === '') return value ?? null;
  if (!isEncryptedValue(value)) return value;

  const [, ivBase64, authTagBase64, encryptedBase64] = value.split('.');
  if (!ivBase64 || !authTagBase64 || !encryptedBase64) {
    throw new Error('Dato cifrado invalido');
  }

  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    getDataEncryptionKey(),
    Buffer.from(ivBase64, 'base64url'),
    { authTagLength: AUTH_TAG_LENGTH }
  );

  decipher.setAuthTag(Buffer.from(authTagBase64, 'base64url'));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedBase64, 'base64url')),
    decipher.final()
  ]).toString('utf8');
};

export const decryptUserPersonalData = <T extends {
  nombre?: string | null;
  apellido_paterno?: string | null;
  apellido_materno?: string | null;
}>(user: T | undefined) => {
  if (!user) return user;

  return {
    ...user,
    nombre: decryptText(user.nombre) || '',
    apellido_paterno: decryptText(user.apellido_paterno) || '',
    apellido_materno: decryptText(user.apellido_materno) || ''
  };
};
