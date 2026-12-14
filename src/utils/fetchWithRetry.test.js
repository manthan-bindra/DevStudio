import { fetchJsonWithRetry } from './fetchWithRetry';

describe('fetchJsonWithRetry', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('returns JSON when the request succeeds', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    await expect(fetchJsonWithRetry('/api', {}, { fetchImpl })).resolves.toEqual({ ok: true });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  test('retries a transient server error and then succeeds', async () => {
    const fetchImpl = jest.fn()
      .mockResolvedValueOnce({ ok: false, status: 503 })
      .mockResolvedValueOnce({ ok: true, json: async () => ['repo'] });
    const promise = fetchJsonWithRetry('/api', {}, { fetchImpl, retries: 1, baseDelay: 1 });
    await jest.advanceTimersByTimeAsync(1);
    await expect(promise).resolves.toEqual(['repo']);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  test('does not retry a not-found response', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({ ok: false, status: 404 });
    await expect(fetchJsonWithRetry('/api', {}, { fetchImpl })).rejects.toThrow('not found');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});
