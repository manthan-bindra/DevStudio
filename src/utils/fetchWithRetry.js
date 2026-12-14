/** Fetch JSON with bounded exponential-backoff retries for transient failures. */
export async function fetchJsonWithRetry(url, options = {}, config = {}) {
  const { retries = 2, baseDelay = 350, fetchImpl = fetch } = config;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    let response;
    try {
      response = await fetchImpl(url, options);
    } catch (error) {
      if (error.name === 'AbortError' || attempt === retries) throw error;
      await new Promise(resolve => setTimeout(resolve, baseDelay * (2 ** attempt)));
      continue;
    }

    if (response.ok) return response.json();
    const retryable = response.status === 429 || response.status >= 500;
    const error = new Error(response.status === 404 ? 'The requested GitHub resource was not found.' : `Request failed (${response.status}).`);
    if (!retryable || attempt === retries) throw error;
    await new Promise(resolve => setTimeout(resolve, baseDelay * (2 ** attempt)));
  }
  throw new Error('Request failed after retrying.');
}
