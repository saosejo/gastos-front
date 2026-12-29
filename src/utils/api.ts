/** A response the server answered with a non-OK status. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** The server's explanation: `message`, or `error` on the routes that answer with that. */
async function errorMessage(response: Response): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  const fields = typeof body === 'object' && body !== null ? body : {};
  const candidates = [
    'message' in fields ? fields.message : undefined,
    'error' in fields ? fields.error : undefined,
  ];
  const message = candidates.find(
    (candidate): candidate is string => typeof candidate === 'string' && candidate !== ''
  );
  return message ?? 'API request failed';
}

export async function fetchWithAuth<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('auth_token');
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/auth';
    }
    throw new ApiError(await errorMessage(response), response.status);
  }

  const body = await response.text();
  return (body ? JSON.parse(body) : undefined) as T;
}
