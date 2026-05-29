import crypto from 'node:crypto';

const SIGNATURE_FIELDS = ['signature', 'hmac'];
const TIMESTAMP_FIELDS = ['timestamp_ms', 'timestamp'];
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000;

export const isMeasurementIntegrityEnabled = () => Boolean(process.env.MEASUREMENT_HMAC_SECRET);

const getMeasurementHmacSecret = () => process.env.MEASUREMENT_HMAC_SECRET || '';

const signMeasurementPayload = (timestamp: string, unsignedPayload: string) =>
  crypto
    .createHmac('sha256', getMeasurementHmacSecret())
    .update(`${timestamp}.${unsignedPayload}`)
    .digest('hex');

const getStringField = (payload: Record<string, unknown>, fields: string[]) => {
  for (const field of fields) {
    const value = payload[field];
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }
  }

  return null;
};

const stripSignatureField = (rawPayload: string) =>
  rawPayload.replace(/,\s*"(signature|hmac)"\s*:\s*"[^"]+"\s*(?=})/i, '');

const hasAcceptableTimestamp = (timestamp: string) => {
  const parsedTimestamp = Number(timestamp);
  if (!Number.isFinite(parsedTimestamp)) return false;

  if (parsedTimestamp > 1_000_000_000_000) {
    return Math.abs(Date.now() - parsedTimestamp) <= MAX_CLOCK_SKEW_MS;
  }

  return parsedTimestamp >= 0;
};

export const verifyMeasurementIntegrity = (rawPayload: string, payload: Record<string, unknown>) => {
  if (!isMeasurementIntegrityEnabled()) return { valid: true };

  const timestamp = getStringField(payload, TIMESTAMP_FIELDS);
  const signature = getStringField(payload, SIGNATURE_FIELDS);

  if (!timestamp || !signature) {
    return { valid: false, reason: 'Falta timestamp o firma HMAC de medicion' };
  }

  if (!hasAcceptableTimestamp(timestamp)) {
    return { valid: false, reason: 'Timestamp de medicion invalido o expirado' };
  }

  const unsignedPayload = stripSignatureField(rawPayload);
  const expectedSignature = signMeasurementPayload(timestamp, unsignedPayload);
  const signatureBuffer = Buffer.from(signature, 'hex');
  const expectedBuffer = Buffer.from(expectedSignature, 'hex');

  if (signatureBuffer.length !== expectedBuffer.length) {
    return { valid: false, reason: 'Firma HMAC de medicion invalida' };
  }

  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return { valid: false, reason: 'Firma HMAC de medicion invalida' };
  }

  return { valid: true };
};
