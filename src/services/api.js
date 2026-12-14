const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001/api'
).replace(/\/+$/, '');

async function request(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/${endpoint.replace(/^\/+/, '')}`, options);
  } catch {
    throw new Error(
      'Unable to reach the server. Check that the PHP backend is running and try again.'
    );
  }

  const responseText = await response.text();
  let result;

  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(
      response.ok
        ? 'The server returned an unreadable response.'
        : `The server could not complete the request (${response.status}).`
    );
  }

  if (!response.ok) {
    throw new Error(result.message || `Request failed (${response.status}).`);
  }

  return result;
}

export function getJson(endpoint) {
  return request(endpoint, { method: 'GET' });
}

export function postJson(endpoint, data) {
  return request(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}
