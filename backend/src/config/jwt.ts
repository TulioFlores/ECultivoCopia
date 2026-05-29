import type { SignOptions, VerifyOptions } from 'jsonwebtoken';

const normalizePem = (value: string) => value.replace(/\\n/g, '\n').trim();

export const getJwtPrivateKey = () => {
  const privateKey = process.env.JWT_PRIVATE_KEY;

  if (!privateKey) {
    throw new Error('JWT_PRIVATE_KEY no esta configurada');
  }

  return normalizePem(privateKey);
};

export const getJwtPublicKey = () => {
  const publicKey = process.env.JWT_PUBLIC_KEY;

  if (!publicKey) {
    throw new Error('JWT_PUBLIC_KEY no esta configurada');
  }

  return normalizePem(publicKey);
};

export const jwtSignOptions: Pick<SignOptions, 'algorithm'> = {
  algorithm: 'RS256'
};

export const jwtVerifyOptions: VerifyOptions = {
  algorithms: ['RS256']
};
