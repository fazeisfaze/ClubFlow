const localOrigin = 'https://clubflow.invalid';

function validatePath(path) {
  if (typeof path !== 'string' || !path.startsWith('/api/') || /[\\#\x00-\x20]/.test(path)) {
    throw new TypeError('Use a relative /api/ path.');
  }

  const url = new URL(path, localOrigin);
  if (url.origin !== localOrigin || !url.pathname.startsWith('/api/') || /%2f|%5c/i.test(url.pathname)) {
    throw new TypeError('Use a relative /api/ path.');
  }
}

export class ApiError extends Error {
  constructor(status, error = {}) {
    super(error.message || `API request failed (${status}).`);
    this.name = 'ApiError';
    this.status = status;
    this.code = error.code || 'HTTP_ERROR';
    this.fields = error.fields || {};
    this.details = error.details || {};
  }
}

function readError(response) {
  if (!response.headers.get('content-type')?.includes('json')) return {};
  return response.json().then((data) => data?.error ?? {}, (error) => {
    if (error instanceof SyntaxError) return {};
    throw error;
  });
}

export function createApiClient({ fetchImpl = globalThis.fetch } = {}) {
  return async function request(path, {
    method = 'GET', token, body, signal, responseType = 'json',
  } = {}) {
    validatePath(path);

    const headers = new Headers();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    let payload = body;
    if (body !== undefined && !(body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
      payload = JSON.stringify(body);
    }

    const response = await fetchImpl(path, {
      method, headers, body: payload, signal, redirect: 'error',
    });
    if (!response.ok) throw new ApiError(response.status, await readError(response));
    if (response.status === 204 || method.toUpperCase() === 'HEAD') return null;
    if (responseType === 'blob') return response.blob();
    if (responseType === 'text') return response.text();
    return response.json();
  };
}

export const request = createApiClient();
