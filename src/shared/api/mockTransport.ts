import {
  CASE_STATES,
  CaseDTO,
  CaseState,
  CaseStatesListDTO,
  CommandName,
  CommandResult,
  ConfirmTranscriptPayload,
  DEFAULT_EMERGENCY_CONTACTS,
  DoctorQueueDTO,
  IMAGING_LIMITATION_TEXT,
  IMAGING_SLOT,
  JwtBlacklistPayload,
  JwtObtainPairPayload,
  JwtRefreshPayload,
  JwtRefreshResponseDTO,
  JwtTokenPairDTO,
  JwtVerifyPayload,
  MeDTO,
  ModelVersion,
  ModelVersionsDTO,
  OpenApiSchemaDTO,
  PROTOTYPE_COMMANDS,
  PrototypeAnalysisStatusDTO,
  PrototypeCommandName,
  PrototypeCommandResult,
  PrototypeModeDTO,
  PrototypeReportDTO,
  PrototypeReportLanguage,
  PrototypeSafetyFlags,
  RejectReportPayload,
  ReportDTO,
  ReserveVoiceAnalysisDTO,
  ReuploadImagingPayload,
  RetryFailedPayload,
  Role,
  RoleCheckDTO,
  SAFETY_WORDING,
  SCHEMA_VERSION,
  SubmitCasePayload,
  Urgency,
  ValidateReportPayload,
} from '@/shared/config/contract';

const SYNTHETIC_CASE_ID = 'case-synthetic-0001';

const MOCK_MODEL_VERSIONS: ModelVersion[] = [
  { slot: IMAGING_SLOT, adapter: 'mock', version: 'TBD' },
];

const ROUTINE_URGENCY: Urgency = {
  emergency: false,
  urgency_label: 'ROUTINE',
  emergency_contact: { ...DEFAULT_EMERGENCY_CONTACTS },
  doctor_always_in_loop: true,
  wording: { ...SAFETY_WORDING },
};

const EMERGENCY_URGENCY: Urgency = {
  emergency: true,
  urgency_label: 'EMERGENCY',
  emergency_contact: { ...DEFAULT_EMERGENCY_CONTACTS },
  doctor_always_in_loop: true,
  wording: { ...SAFETY_WORDING },
};

const COMMAND_STATE: Record<CommandName, CaseState> = {
  SubmitCase: 'NEEDS_CONFIRMATION',
  ConfirmTranscript: 'DOCTOR_REVIEW',
  ReuploadImaging: 'NEEDS_REUPLOAD',
  ValidateReport: 'VALIDATED',
  RejectReport: 'DOCTOR_REVIEW',
  RetryFailed: 'CREATED',
};

const RED_FLAG_KEYWORDS = [
  'chest pain',
  'shortness of breath',
  'syncope',
  'bleeding',
  'unconscious',
  'douleur thoracique',
  'essoufflement',
  'souffle',
  'hémorragie',
  'hemorragie',
  'inconscient',
  'صدري يوجع',
  'وجيعة في الصدر',
  'ألم في الصدر',
  'ضيق نفس',
  'ما نجمش نتنفس',
  'نقص نفس',
  'سخفة',
  'نزيف',
  'sadri youja3',
  'wji3a fi sadri',
  'dhi9 nafas',
  'manajamch netnafes',
  'sakfa',
];

interface MockCaseRecord {
  caseDto: CaseDTO;
  reportDto: ReportDTO;
  transcript?: string;
}

const mockStore = new Map<string, MockCaseRecord>();
const blacklistedRefreshTokens = new Set<string>();
const issuedMockTokens = new Map<string, { id: number; role: Role }>();
let mockTokenCounter = 0;

function deriveMockRole(username: string): Role {
  const low = username.toLowerCase();
  if (low.includes('admin')) return 'admin-ml';
  if (low.includes('doctor') || low.startsWith('dr')) return 'doctor';
  return 'patient';
}

const PROTOTYPE_SAFETY: PrototypeSafetyFlags = {
  not_a_diagnosis: true,
  rules_before_models: true,
  red_flag_yaml_no_ml: true,
  emergency_samu_190: true,
  emergency_police_197: true,
  emergency_civil_protection_198: true,
  emergency_synchronous_vs_eventual: true,
  doctor_review_then_validated: true,
  real_doctor_confirms_including_medicine: true,
  no_medical_claims_from_voice: true,
  transcript_confirmation_mandatory: true,
  no_pii: true,
  no_silent_drop: true,
  schema_version: SCHEMA_VERSION,
  patient_wording_possible_causes: 'possible causes to discuss with a doctor',
  patient_wording_findings_for_review: 'findings for the doctor to review',
  prototype_cannot_downgrade_safety: true,
  prototype_excluded_from_training_and_promotion: true,
  medication_only_via_doctor_confirmed_medicines_slot: true,
  no_medication_in_prototype: true,
  no_invented_dosage: true,
};

function ensureRecord(caseId: string): MockCaseRecord {
  const id = caseId || SYNTHETIC_CASE_ID;
  const existing = mockStore.get(id);
  if (existing) return existing;

  const created: MockCaseRecord = {
    caseDto: {
      schema_version: SCHEMA_VERSION,
      case_id: id,
      state: 'DOCTOR_REVIEW',
      urgency: ROUTINE_URGENCY,
      model_versions: MOCK_MODEL_VERSIONS,
      created_at: '2026-12-01T00:00:00Z',
      updated_at: '2026-12-01T00:00:00Z',
      partial: false,
    },
    reportDto: {
      schema_version: SCHEMA_VERSION,
      case_id: id,
      state: 'DOCTOR_REVIEW',
      urgency: ROUTINE_URGENCY,
      wording: { ...SAFETY_WORDING },
      possible_causes: ['Respiratory irritation (synthetic mock example to discuss with a doctor)'],
      findings: ['Synthetic triage summary for doctor review; not a diagnosis'],
      partial: false,
      warnings: [],
      model_versions: MOCK_MODEL_VERSIONS,
      reviewed_by: 'pending',
      calibrated_confidence: 0.72,
      grad_cam_available: true,
      grad_cam_note: IMAGING_LIMITATION_TEXT,
    },
  };
  mockStore.set(id, created);
  return created;
}

function hasRedFlag(transcript?: string): boolean {
  if (!transcript) return false;
  const low = transcript.toLowerCase();
  return RED_FLAG_KEYWORDS.some((kw) => low.includes(kw));
}

export function resetMockStore(): void {
  mockStore.clear();
  blacklistedRefreshTokens.clear();
  issuedMockTokens.clear();
  mockTokenCounter = 0;
}

export function handleMockCommand(
  command: CommandName,
  payload:
    | SubmitCasePayload
    | ConfirmTranscriptPayload
    | ReuploadImagingPayload
    | ValidateReportPayload
    | RejectReportPayload
    | RetryFailedPayload
): CommandResult {
  const caseId = payload.case_id || SYNTHETIC_CASE_ID;
  const record = ensureRecord(caseId);
  let nextState: CaseState = COMMAND_STATE[command];

  if (command === 'SubmitCase') {
    const p = payload as SubmitCasePayload;
    record.transcript = p.transcript;
    if (hasRedFlag(p.transcript)) {
      nextState = 'EMERGENCY';
      record.caseDto.urgency = EMERGENCY_URGENCY;
      record.reportDto.urgency = EMERGENCY_URGENCY;
    } else {
      nextState = p.transcript ? 'NEEDS_CONFIRMATION' : 'INPUT_READY';
    }
  } else if (command === 'ConfirmTranscript') {
    const p = payload as ConfirmTranscriptPayload;
    record.transcript = p.transcript ?? record.transcript;
    if (hasRedFlag(record.transcript)) {
      nextState = 'EMERGENCY';
      record.caseDto.urgency = EMERGENCY_URGENCY;
      record.reportDto.urgency = EMERGENCY_URGENCY;
    } else {
      nextState = p.confirmed ? 'DOCTOR_REVIEW' : 'NEEDS_CONFIRMATION';
    }
  } else if (command === 'ReuploadImaging') {
    const p = payload as ReuploadImagingPayload;
    nextState = 'NEEDS_REUPLOAD';
    record.caseDto.partial = true;
    record.reportDto.partial = true;
    record.reportDto.reupload_reason = p.reason || 'Image quality check requires re-upload';
    record.reportDto.warnings = ['Imaging pending re-upload; triage delivered with partial results.'];
  } else if (command === 'ValidateReport') {
    const p = payload as ValidateReportPayload;
    nextState = 'VALIDATED';
    record.reportDto.reviewed_by = p.reviewed_by || p.actor_id || 'actor-synthetic-doctor-0001';
    if (p.final_label) {
      record.reportDto.findings = [`Doctor validated label: ${p.final_label}`];
    }
  } else if (command === 'RejectReport') {
    const p = payload as RejectReportPayload;
    nextState = 'DOCTOR_REVIEW';
    record.reportDto.warnings = [
      p.reason ? `Doctor follow-up requested: ${p.reason}` : 'Doctor requested follow-up review.',
    ];
  } else if (command === 'RetryFailed') {
    nextState = 'CREATED';
    record.reportDto.partial = true;
  }

  record.caseDto.state = CASE_STATES.includes(nextState) ? nextState : 'REPORT_READY';
  record.reportDto.state = record.caseDto.state;
  record.caseDto.updated_at = new Date().toISOString();

  const emitted_events: Array<'FUSION_RESULT' | 'DOCTOR_VALIDATED'> | undefined =
    command === 'ValidateReport'
      ? ['DOCTOR_VALIDATED']
      : command === 'RetryFailed'
        ? ['FUSION_RESULT']
        : undefined;

  return {
    schema_version: SCHEMA_VERSION,
    case_id: caseId,
    state: record.caseDto.state,
    accepted: true,
    correlation_id: 'corr-synthetic-0001',
    idempotency_key: payload.idempotency_key || `synthetic-${command}-0001`,
    model_versions: MOCK_MODEL_VERSIONS,
    ...(emitted_events ? { emitted_events } : {}),
  };
}

export function handleMockObtainJwtPair(payload: JwtObtainPairPayload): JwtTokenPairDTO {
  if (!payload.username?.trim() || !payload.password) {
    throw new Error('401 Unauthorized: invalid synthetic credentials');
  }
  mockTokenCounter += 1;
  const role = deriveMockRole(payload.username);
  const access = `synthetic-jwt-access-${role}-${mockTokenCounter}`;
  const refresh = `synthetic-jwt-refresh-${role}-${mockTokenCounter}`;
  issuedMockTokens.set(access, { id: mockTokenCounter, role });
  issuedMockTokens.set(refresh, { id: mockTokenCounter, role });
  return { access, refresh };
}

export function handleMockRefreshJwtToken(payload: JwtRefreshPayload): JwtRefreshResponseDTO {
  if (!payload.refresh?.trim() || blacklistedRefreshTokens.has(payload.refresh)) {
    throw new Error('401 Unauthorized: refresh token invalid or blacklisted');
  }
  mockTokenCounter += 1;
  const meta = issuedMockTokens.get(payload.refresh) ?? { id: mockTokenCounter, role: 'patient' as Role };
  const access = `synthetic-jwt-access-${meta.role}-${mockTokenCounter}`;
  issuedMockTokens.set(access, meta);
  return { access };
}

export function handleMockVerifyJwtToken(payload: JwtVerifyPayload): Record<string, never> {
  if (!payload.token?.trim() || blacklistedRefreshTokens.has(payload.token)) {
    throw new Error('401 Unauthorized: token is invalid or expired');
  }
  return {};
}

export function handleMockBlacklistJwtToken(payload: JwtBlacklistPayload): Record<string, never> {
  if (!payload.refresh?.trim() || blacklistedRefreshTokens.has(payload.refresh)) {
    throw new Error('401 Unauthorized: refresh token invalid or already blacklisted');
  }
  blacklistedRefreshTokens.add(payload.refresh);
  return {};
}

export function handleMockReserveVoiceAnalysis(): ReserveVoiceAnalysisDTO {
  return {
    schema_version: SCHEMA_VERSION,
    accepted: true,
    noop: true,
    status: 'BIENTOT',
    no_clinical_output: true,
    no_medical_claims_from_voice: true,
    non_trained: true,
    no_silent_drop: true,
  };
}

export function handleMockPrototypeCommand(
  kind: PrototypeCommandName,
  _payload?: Record<string, unknown>
): PrototypeCommandResult {
  if (!PROTOTYPE_COMMANDS.includes(kind)) {
    throw new Error(`400 Bad Request: unknown prototype command (no_silent_drop)`);
  }
  return {
    schema_version: SCHEMA_VERSION,
    prototype_mode: true,
    command: kind,
    accepted: true,
    noop_prototype: true,
    no_clinical_output: true,
    no_pii: true,
    no_medical_claims_from_voice:
      kind === 'RecordTranscription' ||
      kind === 'RequestReportTts' ||
      kind === 'ReserveVoiceAnalysis' ||
      kind === 'EndVoiceCall',
    transcript_confirmation_mandatory: kind === 'RecordTranscription' || kind === 'StartAnalysis',
    red_flag_first_synchronous_samu_190: true,
    emergency_samu_190: true,
    doctor_review_then_validated: kind === 'ValidateCase' || kind === 'StartAnalysis',
    not_fed_to_training_or_promotion: true,
    no_silent_drop: true,
    note_real_validation:
      'Use existing ValidateReport for real DOCTOR_REVIEW->VALIDATED; prototype cannot auto-validate.',
  };
}

function buildPrototypeReportDto(langParam?: string): PrototypeReportDTO {
  const upper = (langParam || 'DERJA_TN').toUpperCase();
  const lang: PrototypeReportLanguage =
    upper === 'FR' || upper === 'EN' || upper === 'DERJA_TN' ? upper : 'DERJA_TN';
  const reports: Record<PrototypeReportLanguage, PrototypeReportDTO['report']> = {
    DERJA_TN: {
      title: 'تقرير أوّلي',
      intro: 'مثال تجريبي. هذا موش تشخيص: لازم طبيب يأكّد.',
      possible: 'ممكن: فيروس في المجاري التنفسية.',
      confirm: 'لازم نثبتو: التهاب في الرية. يلزم طبيب يفحصك ويقرا الراديو.',
      samu: 'وجيعة في صدرك ولا ضيقة في النفس: كلّم 190.',
    },
    FR: {
      title: 'Rapport préliminaire',
      intro: 'Exemple synthétique. Ce n’est pas un diagnostic : un médecin doit confirmer.',
      possible: 'Possible : virus respiratoire.',
      confirm: 'À confirmer : pneumopathie. Un médecin doit examiner et lire la radio.',
      samu: 'Douleur thoracique ou gêne respiratoire : appelez le 190.',
    },
    EN: {
      title: 'Preliminary report',
      intro: 'Synthetic example. This is not a diagnosis: a doctor must confirm.',
      possible: 'Possible: respiratory virus.',
      confirm: 'To confirm: pneumonia. A doctor must examine and read the X-ray.',
      samu: 'Chest pain or breathing difficulty: call 190.',
    },
  };
  return {
    schema_version: SCHEMA_VERSION,
    prototype_mode: true,
    synthetic: true,
    not_a_diagnosis: true,
    validation_state: 'DOCTOR_REVIEW',
    language: lang,
    languages: ['DERJA_TN', 'FR', 'EN'],
    report: reports[lang],
    safety: PROTOTYPE_SAFETY,
  };
}

function roleFromToken(token?: string, fallbackRole: Role = 'patient'): Role {
  if (!token) return fallbackRole;
  const issued = issuedMockTokens.get(token);
  if (issued) return issued.role;
  if (token.includes('admin-ml')) return 'admin-ml';
  if (token.includes('doctor')) return 'doctor';
  if (token.includes('patient')) return 'patient';
  return fallbackRole;
}

export function handleMockQuery(
  path: string,
  context?: { token?: string; role?: Role }
):
  | CaseDTO
  | ReportDTO
  | DoctorQueueDTO
  | ModelVersionsDTO
  | CaseStatesListDTO
  | MeDTO
  | RoleCheckDTO
  | PrototypeModeDTO
  | PrototypeReportDTO
  | PrototypeAnalysisStatusDTO
  | OpenApiSchemaDTO {
  const [pathname, rawQuery = ''] = path.split('?', 2);
  if (pathname === '/api/v1/models') {
    return {
      schema_version: SCHEMA_VERSION,
      model_versions: MOCK_MODEL_VERSIONS,
      imaging_slot: IMAGING_SLOT,
      no_hardcoded_model: true,
    };
  }
  if (pathname === '/api/v1/cases') {
    return {
      schema_version: SCHEMA_VERSION,
      states: [...CASE_STATES],
    };
  }
  if (pathname === '/api/accounts/me/') {
    const role = roleFromToken(context?.token, context?.role ?? 'patient');
    const id = (context?.token && issuedMockTokens.get(context.token)?.id) ?? 1;
    return { id, role, is_active: true };
  }
  if (pathname === '/api/accounts/admin-ml-only/') {
    const role = roleFromToken(context?.token, context?.role ?? 'patient');
    if (role !== 'admin-ml') {
      throw new Error('403 Forbidden: admin-ml role required');
    }
    return { ok: true, role: 'admin-ml' };
  }
  if (pathname === '/api/accounts/doctor-only/') {
    const role = roleFromToken(context?.token, context?.role ?? 'patient');
    if (role !== 'doctor') {
      throw new Error('403 Forbidden: doctor role required');
    }
    return { ok: true, role: 'doctor' };
  }
  if (pathname === '/api/accounts/patient-only/') {
    const role = roleFromToken(context?.token, context?.role ?? 'patient');
    if (role !== 'patient') {
      throw new Error('403 Forbidden: patient role required');
    }
    return { ok: true, role: 'patient' };
  }
  if (pathname === '/api/v1/prototype') {
    return {
      schema_version: SCHEMA_VERSION,
      prototype_mode: true,
      safety: PROTOTYPE_SAFETY,
      prototype: {
        synthetic: true,
        clearly_labeled: true,
        no_real_clinical_output: true,
        not_mistakable_for_real_result: true,
        label_fr: 'Environnement synthétique · relu par un médecin',
        label_ar_tn: 'بيئة تجريبية · تُراجع من طبيب',
        label_en: 'Synthetic environment · reviewed by a doctor',
      },
      retained_screens_safety: [
        'red_flag_path',
        'EMERGENCY_SAMU_190',
        'transcript_confirm',
        'DoctorQueuePage',
        'DoctorReviewPage',
        'DoctorValidationCard',
        'DOCTOR_REVIEW->VALIDATED',
        'FAILED_retry',
        'NEEDS_CONFIRMATION',
        'NEEDS_REUPLOAD',
        'no_pii',
        'burned_in_id_check',
        'image_quality_gate',
        'audit',
        'medicines_doctor_confirm',
      ],
    };
  }
  if (pathname === '/api/v1/prototype/report' || pathname.startsWith('/api/v1/prototype/report/')) {
    const params = new URLSearchParams(rawQuery);
    return buildPrototypeReportDto(params.get('language') ?? undefined);
  }
  if (pathname.startsWith('/api/v1/prototype/analysis-status/')) {
    return {
      schema_version: SCHEMA_VERSION,
      prototype_mode: true,
      synthetic: true,
      steps: [
        { key: 'transcription', done: true, label_fr: 'Transcription de la discussion' },
        { key: 'image', done: true, label_fr: 'Image reçue' },
        { key: 'report', done: false, label_fr: 'Rédaction du rapport' },
      ],
      partial_results_valid: true,
      state: 'PARTIAL',
      failed: false,
      retry: { safe: true, manual: true },
      no_silent_drop: true,
    };
  }
  if (pathname === '/api/schema/') {
    return {
      openapi: '3.0.3',
      info: {
        title: 'MedTriage-TN',
        version: SCHEMA_VERSION,
        description: 'Synthetic contract mock OpenAPI schema',
      },
      paths: {
        '/api/v1/commands/SubmitCase': {},
        '/api/v1/commands/ConfirmTranscript': {},
        '/api/v1/commands/ReuploadImaging': {},
        '/api/v1/commands/ValidateReport': {},
        '/api/v1/commands/RejectReport': {},
        '/api/v1/commands/RetryFailed': {},
        '/api/v1/cases': {},
        '/api/v1/cases/{case_id}': {},
        '/api/v1/cases/{case_id}/report': {},
        '/api/v1/doctor/queue': {},
        '/api/v1/models': {},
        '/api/accounts/token/': {},
        '/api/accounts/token/refresh/': {},
        '/api/accounts/token/verify/': {},
        '/api/accounts/token/blacklist/': {},
        '/api/accounts/me/': {},
        '/api/accounts/admin-ml-only/': {},
        '/api/accounts/doctor-only/': {},
        '/api/accounts/patient-only/': {},
        '/api/v1/prototype': {},
        '/api/v1/prototype/report': {},
        '/api/v1/prototype/analysis-status/{case_id}': {},
        '/api/v1/prototype/voice-analysis': {},
        '/api/v1/prototype/commands/{kind}': {},
      },
    };
  }
  if (pathname === '/api/v1/doctor/queue') {
    ensureRecord(SYNTHETIC_CASE_ID);
    const items = Array.from(mockStore.values())
      .filter((r) => r.caseDto.state === 'DOCTOR_REVIEW' || r.caseDto.state === 'EMERGENCY')
      .map((r) => ({
        case_id: r.caseDto.case_id,
        state: r.caseDto.state,
        urgency: r.caseDto.urgency,
        model_versions: r.caseDto.model_versions,
      }));
    return {
      schema_version: SCHEMA_VERSION,
      items,
    };
  }
  if (pathname.startsWith('/api/v1/cases/')) {
    const rest = pathname.slice('/api/v1/cases/'.length);
    if (rest.endsWith('/report')) {
      const caseId = rest.slice(0, -'/report'.length);
      return { ...ensureRecord(caseId).reportDto };
    }
    return { ...ensureRecord(rest).caseDto };
  }
  throw new Error(`Unknown mock query path: ${path}`);
}
