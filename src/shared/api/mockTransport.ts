import {
  CASE_STATES,
  CaseDTO,
  CaseState,
  CommandName,
  CommandResult,
  ConfirmTranscriptPayload,
  DEFAULT_EMERGENCY_CONTACTS,
  DoctorQueueDTO,
  IMAGING_LIMITATION_TEXT,
  IMAGING_SLOT,
  ModelVersion,
  ModelVersionsDTO,
  RejectReportPayload,
  ReportDTO,
  ReuploadImagingPayload,
  RetryFailedPayload,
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

export function handleMockQuery(path: string): CaseDTO | ReportDTO | DoctorQueueDTO | ModelVersionsDTO {
  if (path === '/api/v1/models') {
    return {
      schema_version: SCHEMA_VERSION,
      model_versions: MOCK_MODEL_VERSIONS,
      imaging_slot: IMAGING_SLOT,
      no_hardcoded_model: true,
    };
  }
  if (path === '/api/v1/doctor/queue') {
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
  if (path.startsWith('/api/v1/cases/')) {
    const rest = path.slice('/api/v1/cases/'.length);
    if (rest.endsWith('/report')) {
      const caseId = rest.slice(0, -'/report'.length);
      return { ...ensureRecord(caseId).reportDto };
    }
    return { ...ensureRecord(rest).caseDto };
  }
  throw new Error(`Unknown mock query path: ${path}`);
}
