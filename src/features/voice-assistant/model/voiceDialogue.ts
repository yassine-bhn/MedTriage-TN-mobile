import { ReportDTO } from '@/shared/config';
import { AppLocale } from '@/shared/i18n';

export type VoiceIntent = 'confirm' | 'cancel' | 'symptom';
export type VoicePhase = 'idle' | 'listening' | 'thinking' | 'speaking' | 'emergency';

export interface VoiceTurnMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  locale: AppLocale;
  isEmergency?: boolean;
}

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;
const ARABIZI_TOKENS_RE =
  /\b(3andi|andi|skhana|ka7a|kaha|wji3a|sadri|youja3|youjaa|dhi9|nafas|barcha|barsha|behi|labes|mouch|tawa|kifeh|ay|ey|3la|9albi|rassi|rasi|nhar|nharin|ayem|na3am|manajamch|netnafes|sakfa|daw5a|mwafe9|aslema|marhba|3awed)\b/i;
const FRENCH_HINT_RE =
  /\b(bonjour|salut|j'ai|jai|fi[eè]vre|douleur|thoracique|essoufflement|gorge|toux|oui|confirme|confirmer|annuler|depuis|merci|m[eé]decin|souffle|mal)\b/i;
const ENGLISH_HINT_RE =
  /\b(hello|hi|i have|fever|sore throat|headache|cough|chest pain|shortness of breath|yes|confirm|cancel|since|days|please|doctor|mild)\b/i;

const RED_FLAG_PATTERNS = [
  /صدر|نتنفس|ضيق\s*نفس|نقص\s*نفس|سخفة|دوخة\s*قوية|إغماء|نزيف|دم/,
  /\b(sadri|wji3a\s*fi\s*sadri|dhi9\s*nafas|manajamch\s*netnafes|tnafas|sakfa|nzif|ghaybouba)\b/i,
  /(?<!\bpas de\s)(?<!\bsans\s)\b(douleur\s+thoracique|mal\s+[àa]\s+la\s+poitrine|essoufflement|mal\s+[àa]\s+respirer|ne\s+peux\s+plus\s+respirer|crache\s+du\s+sang|h[ée]morragie|malaise|syncope|inconscient)\b/i,
  /(?<!\bno\s)(?<!\bwithout\s)(?<!\bdenied\s)\b(chest\s+pain|shortness\s+of\s+breath|can'?t\s+breathe|cannot\s+breathe|severe\s+bleeding|bleeding|fainting|syncope|unconscious)\b/i,
];

const CONFIRM_INTENT_RE =
  /^(نعم(\s+(موافق|أكيد))?|موافق|أكيد|إيه|إي|أي|اي|باهي|ay(\s+behi)?|ey|behi|na3am|mwafe9|oui(\s+je\s+confirme)?|je\s+confirme|confirme[rz]?|d'accord|yes(\s+confirm(\s+please)?)?|confirm|ok|okay)$/i;

const CANCEL_INTENT_RE =
  /(عاود\s*من\s*الأول|عاود|إلغاء|الغاء|الغي|annuler|recommencer|cancel|start\s*over|reset)/i;

const DURATION_HINT_RE =
  /\b(day|days|week|hour|hours|yesterday|since|jour|jours|semaine|heure|heures|hier|depuis|nhar|nharin|ayem|jom3a)\b|(نهار|نهارين|أيام|ايام|جمعة|ساعة|البارح|من)/i;

export function detectSpokenLanguage(text: string, fallback: AppLocale): AppLocale {
  const trimmed = text.trim();
  if (!trimmed) return fallback;
  if (ARABIC_SCRIPT_RE.test(trimmed) || ARABIZI_TOKENS_RE.test(trimmed)) {
    return 'ar-TN';
  }
  if (FRENCH_HINT_RE.test(trimmed)) {
    return 'fr';
  }
  if (ENGLISH_HINT_RE.test(trimmed)) {
    return 'en';
  }
  return fallback;
}

export function hasMultilingualRedFlag(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  return RED_FLAG_PATTERNS.some((pattern) => pattern.test(trimmed));
}

export function detectVoiceIntent(text: string): VoiceIntent {
  const trimmed = text.trim();
  if (!trimmed) return 'symptom';
  if (CANCEL_INTENT_RE.test(trimmed)) return 'cancel';
  if (CONFIRM_INTENT_RE.test(trimmed)) return 'confirm';
  return 'symptom';
}

export function hasDurationContext(text: string): boolean {
  return DURATION_HINT_RE.test(text.trim());
}

export function buildFollowUpPrompt(transcript: string, locale: AppLocale): string {
  const hasDuration = hasDurationContext(transcript);
  if (locale === 'ar-TN') {
    return hasDuration
      ? 'فهمتك. هل فما وجيعة في الصدر، ضيق نفس، أو دوخة قوية؟'
      : 'فهمتك. من قداش من نهار عندك الأعراض، وهل فما وجيعة في الصدر أو ضيق نفس؟';
  }
  if (locale === 'fr') {
    return hasDuration
      ? 'J’ai bien noté. Ressentez-vous une douleur thoracique, un essoufflement ou un malaise ?'
      : 'J’ai bien noté. Depuis combien de jours ces symptômes sont-ils présents, et y a-t-il une douleur thoracique ou un essoufflement ?';
  }
  return hasDuration
    ? 'Got it. Is there any chest pain, shortness of breath, or dizziness?'
    : 'Got it. How many days have these symptoms lasted, and is there any chest pain or trouble breathing?';
}

export function buildConfirmationPrompt(transcript: string, locale: AppLocale): string {
  if (locale === 'ar-TN') {
    return `فهمت: "${transcript}". قول "نعم موافق" بش تأكد ولا "عاود من الأول" بش تبدل.`;
  }
  if (locale === 'fr') {
    return `J'ai compris : « ${transcript} ». Dites « oui je confirme » pour continuer ou « annuler » pour recommencer.`;
  }
  return `I heard: "${transcript}". Say "yes confirm" to continue or "cancel" to start over.`;
}

export function buildEmergencySpokenReply(locale: AppLocale): string {
  if (locale === 'ar-TN') {
    return 'تنبيه استعجالي: اتصل فورا بالإسعاف SAMU 190 أو الحماية المدنية 198.';
  }
  if (locale === 'fr') {
    return 'Alerte d’urgence : appelez immédiatement le SAMU 190 (ou le 198 / 197).';
  }
  return 'Emergency alert: please contact SAMU 190 immediately (or 197 / 198).';
}

export function buildReportSpokenSummary(report: ReportDTO, locale: AppLocale): string {
  const isEmergency = report.urgency.emergency || report.urgency.urgency_label === 'EMERGENCY';
  if (isEmergency) {
    return buildEmergencySpokenReply(locale);
  }
  const causesCount = report.possible_causes?.length ?? 0;
  if (locale === 'ar-TN') {
    return `الملف محضر لمراجعة الطبيب (${causesCount} نقاط للمناقشة مع الطبيب، موش تشخيص).`;
  }
  if (locale === 'fr') {
    return `Synthèse prête pour le médecin (${causesCount} points à discuter avec un médecin, ceci n'est pas un diagnostic).`;
  }
  return `Triage summary ready for doctor review (${causesCount} items to discuss with a doctor; not a diagnosis).`;
}
