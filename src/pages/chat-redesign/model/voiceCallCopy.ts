import { hasMultilingualRedFlag } from '@/features/voice-assistant';
import { AppLocale } from '@/shared/i18n';

/** Languages of the voice-call maquette. Mapped from the app locale. */
export type VoiceCallLang = 'ar-TN' | 'fr-FR' | 'en-US';

export interface VoiceCallStrings {
  listen: string;
  think: string;
  speak: string;
  mute: string;
  tap: string;
  hi: string;
  fallback: string;
  emergency: string;
}

export const VOICE_CALL_STRINGS: Record<VoiceCallLang, VoiceCallStrings> = {
  'ar-TN': {
    listen: 'نسمعك…',
    think: 'نفكّر…',
    speak: 'نجاوب…',
    mute: 'الميكرو مطفي',
    tap: 'المس الدائرة و احكي',
    hi: 'مرحبا، أنا مساعد الفرز الطبي. شنوّة اللي يوجعك؟',
    fallback: 'فهمتك. من وقتاش بدات الأعراض، و عندك سخانة؟',
    emergency: 'علامة خطيرة. اتصل بالـ SAMU 190 توا (197 / 198).',
  },
  'fr-FR': {
    listen: 'J’écoute…',
    think: 'Je réfléchis…',
    speak: 'Je réponds…',
    mute: 'Micro coupé',
    tap: 'Touchez la bulle pour parler',
    hi: 'Bonjour, je suis votre assistant de triage. Qu’est-ce qui ne va pas ?',
    fallback: 'Je vous ai compris. Depuis quand avez-vous ces symptômes, et avez-vous de la fièvre ?',
    emergency: 'Signe grave. Appelez le SAMU 190 tout de suite (197 / 198).',
  },
  'en-US': {
    listen: 'Listening…',
    think: 'Thinking…',
    speak: 'Speaking…',
    mute: 'Mic off',
    tap: 'Tap the orb to talk',
    hi: 'Hello, I’m your triage assistant. What symptoms are you experiencing?',
    fallback: 'I understand. Since when have these symptoms been present, and is there any fever?',
    emergency: 'This is a serious sign. Call SAMU 190 right now (197 / 198).',
  },
};

export const VOICE_CALL_HINT = 'Maquette : voix et réponses simulées. Aucun audio n’est enregistré.';

export const VOICE_CALL_HINT_NO_TN_VOICE =
  'Aucune voix tunisienne installée sur cet appareil : voix arabe la plus proche. Sur Edge, les voix Hedi et Reem (Arabic, Tunisia) sont disponibles.';

export const VOICE_CALL_SR_UNAVAILABLE = 'Reconnaissance vocale indisponible dans ce navigateur.';

export function voiceCallLang(locale: AppLocale): VoiceCallLang {
  if (locale === 'ar-TN') return 'ar-TN';
  if (locale === 'en') return 'en-US';
  return 'fr-FR';
}

/** Simulated reply: red-flag rule speaks SAMU 190; otherwise one clarifying question. No diagnosis. */
export function voiceCallReply(lang: VoiceCallLang, heard: string): string {
  const copy = VOICE_CALL_STRINGS[lang];
  if (hasMultilingualRedFlag(heard)) return copy.emergency;
  return copy.fallback;
}
