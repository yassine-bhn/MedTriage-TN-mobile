import { recordSafeEvent } from '@/shared/lib';
import { probeBackend } from './backendProbe';
import { assertImagePayload, ChatContentPart, ChatMessage, completeChat } from './compatibleClient';
import { getCachedProviderCredentials, loadProviderCredentials } from './credentials';
import {
  EMERGENCY_PROVIDER_TEXT,
  PROVIDER_SYSTEM_PROMPT,
  ProviderTask,
  scrubProviderText,
  taskInstruction,
  utteranceNeedsEmergency,
} from './safetyEnvelope';

export interface DirectReplyRequest {
  apiBaseUrl: string;
  task: ProviderTask;
  text: string;
  imageBase64?: string;
  mimeType?: string;
  fetchImpl?: typeof fetch;
}

const VISION_TASKS = new Set<ProviderTask>(['xray', 'ocr', 'photo']);

export async function directProviderReply(request: DirectReplyRequest): Promise<string | null> {
  if (utteranceNeedsEmergency(request.text)) {
    recordSafeEvent('provider_emergency_short_circuit', { task: request.task });
    return EMERGENCY_PROVIDER_TEXT;
  }

  const credentials = getCachedProviderCredentials() ?? (await loadProviderCredentials());
  if (!credentials) return null;

  const backendUp = await probeBackend(request.apiBaseUrl, { fetchImpl: request.fetchImpl });
  if (backendUp) return null;

  const instruction = taskInstruction(request.task, request.text);
  let userContent: string | ChatContentPart[] = instruction;
  if (VISION_TASKS.has(request.task)) {
    const mimeType = request.mimeType || 'image/jpeg';
    assertImagePayload(mimeType, request.imageBase64 ?? '');
    userContent = [
      { type: 'text', text: instruction },
      { type: 'image_url', image_url: { url: `data:${mimeType};base64,${request.imageBase64}` } },
    ];
  }

  const messages: ChatMessage[] = [
    { role: 'system', content: PROVIDER_SYSTEM_PROMPT },
    { role: 'user', content: userContent },
  ];

  const raw = await completeChat(credentials, messages, {
    fetchImpl: request.fetchImpl,
    timeoutMs: VISION_TASKS.has(request.task) ? 45000 : 25000,
  });
  recordSafeEvent('provider_reply', { task: request.task });
  return scrubProviderText(raw, request.task);
}
