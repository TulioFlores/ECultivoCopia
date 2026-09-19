import { NextFunction, Request, Response } from 'express';

const BLOCKED_KEYS = new Set(['__proto__', 'prototype', 'constructor']);
const MAX_STRING_LENGTH = 5000;
const MAX_DEPTH = 8;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

const executablePatterns = [
  /<\s*script\b/i,
  /<\s*\/\s*script\s*>/i,
  /<\s*(iframe|object|embed|svg|math|meta|link)\b/i,
  /\bon[a-z]+\s*=/i,
  /\bjavascript\s*:/i,
  /\bvbscript\s*:/i,
  /\bdata\s*:\s*text\/html/i,
  /\0/
];

const sqlPatternsForUrlInput = [
  /\bunion\s+select\b/i,
  /\bselect\b.+\bfrom\b/i,
  /\binsert\s+into\b/i,
  /\bupdate\b.+\bset\b/i,
  /\bdelete\s+from\b/i,
  /\bdrop\s+table\b/i,
  /\balter\s+table\b/i,
  /--/,
  /\/\*/,
  /\*\//,
  /;/
];

type ValidationResult = {
  valid: boolean;
  reason?: string;
};

const hasBlockedPattern = (value: string, patterns: RegExp[]) =>
  patterns.some((pattern) => pattern.test(value));

const validateValue = (
  value: unknown,
  options: { checkSqlPatterns: boolean },
  depth = 0,
  parentKey = ''
): ValidationResult => {
  if (depth > MAX_DEPTH) {
    return { valid: false, reason: 'La estructura enviada es demasiado profunda' };
  }

  if (typeof value === 'string') {
    if (value.length > MAX_STRING_LENGTH) {
      // Permitir datos de imagen en base64 (charset seguro, sin HTML/SQL)
      const isImageData = parentKey === 'data' && BASE64_PATTERN.test(value);
      if (!isImageData) {
        return { valid: false, reason: 'Uno de los campos excede la longitud permitida' };
      }
    }

    if (hasBlockedPattern(value, executablePatterns)) {
      return { valid: false, reason: 'La solicitud contiene codigo ejecutable no permitido' };
    }

    if (options.checkSqlPatterns && hasBlockedPattern(value, sqlPatternsForUrlInput)) {
      return { valid: false, reason: 'La solicitud contiene patrones SQL no permitidos' };
    }

    return { valid: true };
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const result = validateValue(item, options, depth + 1, parentKey);
      if (!result.valid) return result;
    }
    return { valid: true };
  }

  if (value && typeof value === 'object') {
    for (const [key, item] of Object.entries(value)) {
      if (BLOCKED_KEYS.has(key)) {
        return { valid: false, reason: 'La solicitud contiene una clave no permitida' };
      }

      const result = validateValue(item, options, depth + 1, key);
      if (!result.valid) return result;
    }
  }

  return { valid: true };
};

export const validateRequestInput = (req: Request, res: Response, next: NextFunction): void => {
  const queryResult = validateValue(req.query, { checkSqlPatterns: true });
  if (!queryResult.valid) {
    res.status(400).json({ success: false, mensaje: queryResult.reason });
    return;
  }

  const bodyResult = validateValue(req.body, { checkSqlPatterns: false });
  if (!bodyResult.valid) {
    res.status(400).json({ success: false, mensaje: bodyResult.reason });
    return;
  }

  next();
};

export const validateUuidParam = (paramName: string) =>
  (req: Request, res: Response, next: NextFunction): void => {
    const value = req.params[paramName];

    if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
      res.status(400).json({
        success: false,
        mensaje: `Parametro ${paramName} no valido`
      });
      return;
    }

    next();
  };
