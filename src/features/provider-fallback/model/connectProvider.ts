import { recordSafeEvent } from '@/shared/lib';
import { completeChat, normalizeChatBase } from './compatibleClient';
import { ProviderCredentials, saveProviderCredentials } from './credentials';

export async function connectProvider(
  input: { baseUrl: string; apiKey: string; model: string },
  options?: { fetchImpl?: typeof fetch }
): Promise<ProviderCredentials> {
  const apiKey = input.apiKey.trim();
  const model = input.model.trim();
  if (apiKey.length < 8) {
    throw new Error('La clef est trop courte.');
  }
  if (!model || model.length > 120) {
    throw new Error('Indiquez l’identifiant du modèle fourni par votre compte.');
  }
  const credentials: ProviderCredentials = {
    baseUrl: normalizeChatBase(input.baseUrl),
    apiKey,
    model,
  };
  await completeChat(
    credentials,
    [{ role: 'user', content: 'Réponds uniquement par ok.' }],
    { fetchImpl: options?.fetchImpl, maxTokens: 8, timeoutMs: 15000 }
  );
  await saveProviderCredentials(credentials);
  let host = 'configured';
  try {
    host = new URL(credentials.baseUrl).host;
  } catch {
    host = 'configured';
  }
  recordSafeEvent('provider_connected', { host });
  return credentials;
}
