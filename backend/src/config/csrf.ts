export const getCsrfSecret = () => {
  const secret = process.env.CSRF_SECRET;

  if (!secret) {
    throw new Error('CSRF_SECRET no esta configurado');
  }

  return secret;
};
