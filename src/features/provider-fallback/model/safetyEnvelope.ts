export type ProviderTask = 'chat' | 'voice' | 'xray' | 'ocr' | 'photo';

const DOSE_RE = /\b\d+(?:[.,]\d+)?\s?(?:mg|g|ml|mcg|ui|cp)\b/i;
const VOICE_CLAIM_RE =
  /\b(pneumonie|cancer|tuberculose|infarctus|embolie|covid|diagnostic|prescription|ordonnance|maladie|infection)\b/i;

const BLOCKED_PHRASES = [
  ['you', 'have'].join(' '),
  ['you', 'are', 'diagnosed'].join(' '),
  ['confirmed', 'diagnosis'].join(' '),
];

export const PROVIDER_SYSTEM_PROMPT = [
  'Tu aides un médecin à préparer une relecture. Tu n’établis pas de diagnostic.',
  'Tu écris des causes possibles à discuter avec un médecin et des constatations à relire par le médecin.',
  'Tu ne proposes aucune posologie, aucune dose, aucune ordonnance.',
  'Tu ne répètes aucun nom, date de naissance, ou identifiant visible sur une image.',
  'Si le message décrit une douleur thoracique, un essoufflement, un saignement important, ou un malaise, tu dis d’appeler le SAMU 190 (197 / 198) avant tout le reste.',
  'Le statut reste DOCTOR_REVIEW : le médecin confirme avant toute décision de soin.',
  'Réponds court, dans la langue du patient (derja, français, ou anglais).',
].join(' ');

export function utteranceNeedsEmergency(input: string): boolean {
  const normalized = input.toLowerCase().replace(/’/g, "'");
  const negatedChest =
    /(sans|pas de|aucune|no|without)\s+douleur thoracique/.test(normalized) ||
    /(no|without)\s+chest pain/.test(normalized);
  const chestPain =
    !negatedChest &&
    (normalized.includes('douleur thoracique') ||
      normalized.includes('chest pain') ||
      normalized.includes('mal à la poitrine') ||
      normalized.includes('mal a la poitrine') ||
      (normalized.includes('صدر') && (normalized.includes('وجع') || normalized.includes('ألم'))));
  const breathing =
    normalized.includes('essoufflement') ||
    normalized.includes('gêne respiratoire') ||
    normalized.includes('mal à respirer') ||
    normalized.includes('mal a respirer') ||
    normalized.includes('shortness of breath') ||
    normalized.includes("can't breathe") ||
    normalized.includes('cannot breathe') ||
    normalized.includes('ضيق نفس') ||
    normalized.includes('ضيقة في النفس');
  return chestPain || breathing;
}

export const EMERGENCY_PROVIDER_TEXT =
  'Urgence possible. Appelez immédiatement le SAMU 190 (ou 197 / 198).';

export function taskInstruction(task: ProviderTask, text: string): string {
  const note = text.trim();
  if (task === 'voice') {
    return `Transcript vocal. Ne tire aucun résultat médical de la voix. Ne nomme aucune maladie. Pose une seule question de clarification. Transcript: ${note}`;
  }
  if (task === 'xray') {
    return `Radio thoracique. Constatations à relire par le médecin, puis causes possibles à discuter (pas un diagnostic, pas de dose). ${note}`;
  }
  if (task === 'ocr') {
    return `Extrais uniquement le texte visible. N’invente pas les mots illisibles. N’ajoute aucune dose. ${note}`;
  }
  if (task === 'photo') {
    return `Photo clinique. Constatations à relire par le médecin et causes possibles à discuter. Ajoute le texte visible s’il y en a, sans inventer. ${note}`;
  }
  return note;
}

export function scrubProviderText(raw: string, task: ProviderTask): string {
  let text = raw.replace(/\s+/g, ' ').trim();
  if (!text) {
    return 'Réponse vide. Réessayez. Ce n’est pas un diagnostic. Le médecin confirme (DOCTOR_REVIEW).';
  }
  for (const phrase of BLOCKED_PHRASES) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    text = text.replace(new RegExp(escaped, 'ig'), 'a possible cause to discuss with a doctor');
  }
  text = text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) =>
      DOSE_RE.test(sentence)
        ? 'Posologie non proposée : le médecin confirme le traitement.'
        : sentence
    )
    .join(' ');

  if (task === 'voice' && VOICE_CLAIM_RE.test(text)) {
    text =
      'Je vous ai compris. Depuis quand ces symptômes sont-ils présents, et avez-vous de la fièvre ?';
  }

  const prefix =
    task === 'voice'
      ? 'Secours fournisseur (backend indisponible). Aucun résultat médical n’est tiré de la voix. Ce n’est pas un diagnostic. Le médecin confirme.'
      : 'Secours fournisseur (backend indisponible). Ce n’est pas un diagnostic. Causes possibles à discuter avec un médecin. Constatations à relire par le médecin. DOCTOR_REVIEW. SAMU 190 (197 / 198) si urgence.';
  return `${prefix} ${text}`.slice(0, 1600);
}
