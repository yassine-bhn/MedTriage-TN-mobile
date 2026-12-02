import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import {
  CASE_STATES,
  COMMANDS,
  DEFAULT_EMERGENCY_CONTACTS,
  IMAGING_LIMITATION_TEXT,
  IMAGING_SLOT,
  ROLES,
  SAFETY_WORDING,
  SCHEMA_VERSION,
} from '@/shared/config/contract';

const OPENAPI_PATH = path.resolve(
  __dirname,
  '../../../backend/contracts/openapi/medtriage.openapi.yaml'
);

interface OpenApiDoc {
  schema_version?: string;
  paths: Record<string, Record<string, { operationId?: string }>>;
  components: {
    schemas: {
      CaseState: { enum: string[] };
      Role: { enum: string[] };
      Wording: {
        properties: {
          possible_causes_label: { const: string };
          findings_label: { const: string };
        };
      };
      SamuEmergencyContact: {
        properties: {
          number: { default: string };
          police: { example: string };
          civil_protection: { example: string };
        };
      };
    };
  };
}

function loadOpenApi(): OpenApiDoc {
  const raw = fs.readFileSync(OPENAPI_PATH, 'utf-8');
  return yaml.load(raw) as OpenApiDoc;
}

describe('Frozen OpenAPI contract alignment (mobile <-> backend)', () => {
  it('matches schema_version 1.0.0', () => {
    const doc = loadOpenApi();
    expect(SCHEMA_VERSION).toBe(doc.schema_version);
  });

  it('matches the exact 13 persisted CaseState values in order (no invented 14th)', () => {
    const doc = loadOpenApi();
    expect(CASE_STATES).toEqual(doc.components.schemas.CaseState.enum);
    expect(CASE_STATES).toHaveLength(13);
  });

  it('matches all 6 CQRS commands from OpenAPI paths', () => {
    const doc = loadOpenApi();
    const operationIds = Object.values(doc.paths)
      .map((item) => item.post?.operationId)
      .filter((id): id is string => Boolean(id));
    expect(COMMANDS).toEqual(operationIds);
  });

  it('matches the 3 frozen roles (patient, doctor, admin-ml)', () => {
    const doc = loadOpenApi();
    expect(ROLES).toEqual(doc.components.schemas.Role.enum);
  });

  it('enforces exact safety wording constants (never diagnosis)', () => {
    const doc = loadOpenApi();
    const wordingProps = doc.components.schemas.Wording.properties;
    expect(SAFETY_WORDING.possible_causes_label).toBe(
      wordingProps.possible_causes_label.const
    );
    expect(SAFETY_WORDING.findings_label).toBe(wordingProps.findings_label.const);
    expect(SAFETY_WORDING.no_diagnosis).toBe(true);
    expect(SAFETY_WORDING.doctor_always_in_loop).toBe(true);
    expect(SAFETY_WORDING.emergency_samu_190).toBe(true);
    expect(SAFETY_WORDING.not_a_medical_device).toBe(true);
  });

  it('matches configurable emergency SAMU 190, police 197, civil protection 198', () => {
    const doc = loadOpenApi();
    const samuProps = doc.components.schemas.SamuEmergencyContact.properties;
    expect(DEFAULT_EMERGENCY_CONTACTS.service).toBe('SAMU');
    expect(DEFAULT_EMERGENCY_CONTACTS.number).toBe(samuProps.number.default);
    expect(DEFAULT_EMERGENCY_CONTACTS.police).toBe(samuProps.police.example);
    expect(DEFAULT_EMERGENCY_CONTACTS.civil_protection).toBe(
      samuProps.civil_protection.example
    );
    expect(DEFAULT_EMERGENCY_CONTACTS.configurable).toBe(true);
  });

  it('keeps imaging slot fixed and uses exact limitation text', () => {
    expect(IMAGING_SLOT).toBe('imaging');
    expect(IMAGING_LIMITATION_TEXT).toBe(
      'Trained on public 2D slices from a few sources; not clinically validated.'
    );
  });
});
