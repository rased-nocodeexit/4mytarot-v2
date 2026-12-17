import { ApiError, createApiClient, errorCodeFrom, type ClientDeps } from '@/api/client';

const json = (status: number, body: unknown) =>
  ({ ok: status >= 200 && status < 300, status, text: async () => JSON.stringify(body) }) as unknown as Response;

function client(over: Partial<ClientDeps> = {}) {
  const fetchMock = jest.fn(async () => json(200, { ok: true }));
  const deps: ClientDeps = {
    baseUrl: 'https://example.test',
    fetch: fetchMock as unknown as typeof fetch,
    getToken: async () => 'tok',
    isOnline: async () => true,
    ...over,
  };
  return { api: createApiClient(deps), fetchMock: (over.fetch as jest.Mock) ?? fetchMock };
}

async function failure(p: Promise<unknown>): Promise<ApiError> {
  try {
    await p;
  } catch (e) {
    return e as ApiError;
  }
  throw new Error('expected a failure');
}

describe('API client', () => {
  it('sends the bearer token and JSON body', async () => {
    const { api, fetchMock } = client();
    await api.request('/api/x', { method: 'POST', body: { a: 1 } });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://example.test/api/x');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok');
    expect(init.body).toBe('{"a":1}');
  });

  it('maps server error codes', async () => {
    for (const [status, error, code] of [
      [401, 'invalid_credentials', 'invalid_credentials'],
      [403, 'email_not_verified', 'email_not_verified'],
      [403, 'blocked', 'blocked'],
      [429, 'rate_limited', 'rate_limited'],
      [400, 'invalid_code', 'invalid_code'],
      [400, 'invalid_token', 'invalid_token'],
      [404, 'provider_disabled', 'provider_disabled'],
      [409, 'user_exists', 'user_exists'],
    ] as const) {
      const { api } = client({ fetch: jest.fn(async () => json(status, { error })) as unknown as typeof fetch });
      const e = await failure(api.request('/api/x'));
      expect(e).toBeInstanceOf(ApiError);
      expect(e.code).toBe(code);
      expect(e.status).toBe(status);
    }
  });

  it('maps unknown codes by status', () => {
    expect(errorCodeFrom(400, { error: 'cards_do_not_match_layout' })).toBe('invalid_input');
    expect(errorCodeFrom(401, null)).toBe('unauthorized');
    expect(errorCodeFrom(403, { error: 'cross_origin' })).toBe('forbidden');
    expect(errorCodeFrom(404, {})).toBe('not_found');
    expect(errorCodeFrom(503, 'oops')).toBe('server_error');
    expect(errorCodeFrom(418, null)).toBe('unknown');
  });

  it('reports offline without calling the server', async () => {
    const fetchMock = jest.fn();
    const { api } = client({ isOnline: async () => false, fetch: fetchMock as unknown as typeof fetch });
    expect((await failure(api.request('/api/x'))).code).toBe('offline');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('tells a network failure from going offline mid-request', async () => {
    const broken = jest.fn(async () => {
      throw new TypeError('Network request failed');
    }) as unknown as typeof fetch;
    expect((await failure(client({ fetch: broken }).api.request('/x'))).code).toBe('network');
    let calls = 0;
    const flaky = client({ fetch: broken, isOnline: async () => calls++ === 0 });
    expect((await failure(flaky.api.request('/x'))).code).toBe('offline');
  });

  it('times out', async () => {
    const hanging = jest.fn(
      (_url: string, init: RequestInit) =>
        new Promise<Response>((_, reject) => init.signal?.addEventListener('abort', () => reject(new Error('aborted')))),
    ) as unknown as typeof fetch;
    const { api } = client({ fetch: hanging });
    expect((await failure(api.request('/x', { timeoutMs: 20 }))).code).toBe('timeout');
  });

  it('signals 401 on an authenticated request', async () => {
    const onUnauthorized = jest.fn();
    const { api } = client({ onUnauthorized, fetch: jest.fn(async () => json(401, { error: 'unauthorized' })) as unknown as typeof fetch });
    expect((await failure(api.request('/api/me'))).code).toBe('unauthorized');
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not sign out on a failed login (no token sent)', async () => {
    const onUnauthorized = jest.fn();
    const { api } = client({
      getToken: async () => null,
      onUnauthorized,
      fetch: jest.fn(async () => json(401, { error: 'invalid_credentials' })) as unknown as typeof fetch,
    });
    expect((await failure(api.request('/api/app/v1/auth/login', { method: 'POST', body: {} }))).code).toBe('invalid_credentials');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});
