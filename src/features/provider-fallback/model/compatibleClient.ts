import { assertSafeApiBaseUrl } from '@/shared/config';
import { ProviderCredentials } from './credentials';

export interface ChatContentPart {
  type: 'text' | 'image_url';
  text?: string;
  image_url?: { url: string };
}

export interface ChatMessage {
  role: 'system' | 'user';
  content: string | ChatContentPart[];
}

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_CHARS = 1_800_000;

export function normalizeChatBase(raw: string, isDev: boolean = typeof __DEV__ !== 'undefined' ? __DEV__ : true): string {
  let url = assertSafeApiBaseUrl(raw, isDev);
  url = url.replace(/\/chat\/completions$/i, '').replace(/\/+$/, '');
  if (!url.endsWith('/v1')) url = `${url}/v1`;
  return url;
}

export function assertImagePayload(mimeType: string, imageBase64: string): void {
  if (!ALLOWED_MIME.has(mimeType)) {
    throw new Error('Format d’image non accepté. Utilisez une photo JPEG, PNG, ou WebP.');
  }
  if (!imageBase64.trim()) {
    throw new Error('Image vide. Rejoignez le fichier.');
  }
  if (imageBase64.length > MAX_IMAGE_CHARS) {
    throw new Error('Image trop lourde. Choisissez un fichier plus petit.');
  }
}

function readContent(payload: unknown): string {
  if (!payload || typeof payload !== 'object') return '';
  const choices = (payload as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || !choices[0] || typeof choices[0] !== 'object') return '';
  const message = (choices[0] as { message?: { content?: unknown } }).message;
  const content = message?.content;
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => {
      if (!part || typeof part !== 'object' || !('text' in part)) return '';
      return String((part as { text?: unknown }).text ?? '');
    })
    .join('');
}

function publicError(status: number, body: string, apiKey: string): string {
  const redacted = apiKey ? body.split(apiKey).join('[clef]') : body;
  return `Le fournisseur a répondu HTTP ${status}. ${redacted.slice(0, 180)}`;
}

export async function completeChat(
  credentials: ProviderCredentials,
  messages: ChatMessage[],
  options?: { fetchImpl?: typeof fetch; maxTokens?: number; timeoutMs?: number }
): Promise<string> {
  const fetchImpl = options?.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? 30000);
  try {
    const response = await fetchImpl(`${credentials.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${credentials.apiKey}`,
      },
      body: JSON.stringify({
        model: credentials.model,
        temperature: 0.2,
        max_tokens: options?.maxTokens ?? 500,
        messages,
      }),
      signal: controller.signal,
    });
    const body = await response.text();
    if (!response.ok) {
      throw new Error(publicError(response.status, body, credentials.apiKey));
    }
    let parsed: unknown = {};
    try {
      parsed = JSON.parse(body) as unknown;
    } catch {
      throw new Error('Réponse du fournisseur illisible.');
    }
    return readContent(parsed);
  } catch (error) {
    if (error instanceof Error && error.message.includes(credentials.apiKey)) {
      throw new Error(error.message.split(credentials.apiKey).join('[clef]'));
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Le fournisseur n’a pas répondu à temps.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
