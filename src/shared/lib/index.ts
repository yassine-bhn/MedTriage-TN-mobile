export { getRecentSafeEvents, recordSafeEvent, sanitizeLogPayload } from './logger';
export type { SafeAuditEvent } from './logger';
export { createIdempotencyKey, createSyntheticCaseId } from './idempotency';
export { useNetworkStatus } from './network';
export {
  getSpeechRecognitionModule,
  isSpeechRecognitionAvailable,
  localeToSpeechTag,
  requestVoicePermissions,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
  stopSpeechRecognition,
  useSafeSpeechRecognitionEvent,
} from './speechService';
export type { SpeakCallbacks } from './speechService';
