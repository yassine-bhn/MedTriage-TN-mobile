export interface ProviderPreset {
  baseUrl: string;
  apiKey: string;
  model: string;
}

/** Local app config only. A real key stays out of git. */
export function readEnvProviderPreset(
  env: Record<string, string | undefined> = process.env
): ProviderPreset | null {
  const baseUrl = (env.EXPO_PUBLIC_AI_BASE_URL ?? '').trim();
  const apiKey = (env.EXPO_PUBLIC_AI_API_KEY ?? '').trim();
  const model = (env.EXPO_PUBLIC_AI_MODEL ?? '').trim();
  if (!baseUrl || !apiKey || !model) return null;
  return { baseUrl, apiKey, model };
}
