export async function probeBackend(
  apiBaseUrl: string,
  options?: { fetchImpl?: typeof fetch; timeoutMs?: number }
): Promise<boolean> {
  const fetchImpl = options?.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? 2000);
  try {
    const root = apiBaseUrl.trim().replace(/\/+$/, '');
    await fetchImpl(`${root}/api/v1/prototype`, {
      method: 'GET',
      signal: controller.signal,
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
