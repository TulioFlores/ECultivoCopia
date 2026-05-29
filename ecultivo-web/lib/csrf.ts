let csrfTokenPromise: Promise<string> | null = null;

async function requestCsrfToken(): Promise<string> {
  const response = await fetch('/api/csrf-token', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });

  const data = await response.json();
  if (!response.ok || !data.csrfToken) {
    throw new Error(data.mensaje || 'No se pudo obtener el token CSRF');
  }

  return data.csrfToken;
}

export function getCsrfToken(): Promise<string> {
  if (!csrfTokenPromise) {
    csrfTokenPromise = requestCsrfToken();
  }

  return csrfTokenPromise;
}

function clearCsrfToken() {
  csrfTokenPromise = null;
}

export async function csrfFetch(input: RequestInfo | URL, init: RequestInit = {}) {
  const method = (init.method || 'GET').toUpperCase();

  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
    return fetch(input, init);
  }

  const token = await getCsrfToken();
  const headers = new Headers(init.headers);
  headers.set('X-CSRF-Token', token);

  const requestInit = {
    ...init,
    method,
    headers,
    credentials: init.credentials || 'include',
  };

  const response = await fetch(input, requestInit);
  if (response.status !== 403) return response;

  clearCsrfToken();
  const freshToken = await getCsrfToken();
  const retryHeaders = new Headers(init.headers);
  retryHeaders.set('X-CSRF-Token', freshToken);

  return fetch(input, {
    ...requestInit,
    headers: retryHeaders,
  });
}
