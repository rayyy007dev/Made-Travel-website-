const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001/api'
).replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, errors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(endpoint, { method = 'GET', body, token } = {}) {
  const headers = {};

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}/${endpoint.replace(/^\/+/, '')}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Check that the PHP backend is running and try again.'
    );
  }

  const responseText = await response.text();
  let result;

  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new ApiError(
      response.ok
        ? 'The server returned an unreadable response.'
        : `The server could not complete the request (${response.status}).`,
      { status: response.status }
    );
  }

  if (!response.ok) {
    throw new ApiError(
      result.message || `Request failed (${response.status}).`,
      { status: response.status, errors: result.errors || null }
    );
  }

  return result;
}

export function getJson(endpoint, token) {
  return request(endpoint, { method: 'GET', token });
}

export function postJson(endpoint, data, token) {
  return request(endpoint, { method: 'POST', body: data, token });
}

export function putJson(endpoint, data, token) {
  return request(endpoint, { method: 'PUT', body: data, token });
}

export function patchJson(endpoint, data, token) {
  return request(endpoint, { method: 'PATCH', body: data, token });
}

export function deleteJson(endpoint, data, token) {
  return request(endpoint, { method: 'DELETE', body: data, token });
}
