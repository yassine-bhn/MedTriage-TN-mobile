export {
  buildConfirmationPrompt,
  buildEmergencySpokenReply,
  buildFollowUpPrompt,
  buildReportSpokenSummary,
  detectSpokenLanguage,
  detectVoiceIntent,
  hasDurationContext,
  hasMultilingualRedFlag,
} from './model/voiceDialogue';
export type { VoiceIntent, VoicePhase, VoiceTurnMessage } from './model/voiceDialogue';
export { useVoiceAssistant } from './model/useVoiceAssistant';
export { VoiceOrb } from './ui/VoiceOrb';
export { VoiceConversationStage } from './ui/VoiceConversationStage';
export type { VoiceConversationStageProps } from './ui/VoiceConversationStage';
