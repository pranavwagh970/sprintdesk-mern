export class ApiError extends Error {
  constructor(message, fields = {}) {
    super(message);
    this.fields = fields;
  }
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch('/api' + path, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    });
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.');
  }
  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    throw new ApiError(body?.error?.message || 'The request could not be completed.', body?.error?.fields);
  }
  return body.data;
}

export const tasksApi = {
  list: () => request('/tasks'),
  create: (task) => request('/tasks', { method: 'POST', body: JSON.stringify(task) }),
  update: (id, task) => request('/tasks/' + id, { method: 'PATCH', body: JSON.stringify(task) }),
  remove: (id) => request('/tasks/' + id, { method: 'DELETE' }),
};

