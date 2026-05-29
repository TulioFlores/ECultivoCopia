import crypto from 'node:crypto';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const TIME_STEP_SECONDS = 30;
const CODE_DIGITS = 6;

export const generateTotpSecret = () => base32Encode(crypto.randomBytes(20));

export const buildTotpUri = ({
  issuer,
  accountName,
  secret
}: {
  issuer: string;
  accountName: string;
  secret: string;
}) => {
  const label = encodeURIComponent(`${issuer}:${accountName}`);
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: String(CODE_DIGITS),
    period: String(TIME_STEP_SECONDS)
  });

  return `otpauth://totp/${label}?${params.toString()}`;
};

export const verifyTotpCode = (secret: string, code: unknown, window = 1) => {
  if (typeof code !== 'string' && typeof code !== 'number') return false;

  const normalizedCode = String(code).replace(/\s/g, '');
  if (!/^\d{6}$/.test(normalizedCode)) return false;

  const currentCounter = Math.floor(Date.now() / 1000 / TIME_STEP_SECONDS);
  for (let offset = -window; offset <= window; offset += 1) {
    const expectedCode = generateTotpCode(secret, currentCounter + offset);
    if (crypto.timingSafeEqual(Buffer.from(normalizedCode), Buffer.from(expectedCode))) {
      return true;
    }
  }

  return false;
};

const generateTotpCode = (secret: string, counter: number) => {
  const key = base32Decode(secret);
  const counterBuffer = Buffer.alloc(8);
  counterBuffer.writeBigUInt64BE(BigInt(counter));

  const hmac = crypto.createHmac('sha1', key).update(counterBuffer).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return String(binary % 10 ** CODE_DIGITS).padStart(CODE_DIGITS, '0');
};

const base32Encode = (buffer: Buffer) => {
  let bits = 0;
  let value = 0;
  let output = '';

  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;

    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
};

const base32Decode = (value: string) => {
  const normalized = value.toUpperCase().replace(/=|\s/g, '');
  let bits = 0;
  let current = 0;
  const bytes: number[] = [];

  for (const char of normalized) {
    const index = BASE32_ALPHABET.indexOf(char);
    if (index === -1) {
      throw new Error('Secreto TOTP invalido');
    }

    current = (current << 5) | index;
    bits += 5;

    if (bits >= 8) {
      bytes.push((current >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
};
