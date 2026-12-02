import { spawn, ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { clearSession, createApiClient, saveSession } from '@/shared/api';

function nodeHttpFetch(
  input: string | URL | Request,
  init?: RequestInit
): Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
  text: () => Promise<string>;
}> {
  const url = typeof input === 'string' ? new URL(input) : input instanceof URL ? input : new URL(input.url);
  return new Promise((resolve, reject) => {
    const req = http.request(
      url,
      {
        method: init?.method ?? 'GET',
        headers: (init?.headers as Record<string, string>) ?? {},
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          const bodyText = Buffer.concat(chunks).toString('utf-8');
          const status = res.statusCode ?? 0;
          resolve({
            ok: status >= 200 && status < 300,
            status,
            json: async () => JSON.parse(bodyText),
            text: async () => bodyText,
          });
        });
      }
    );
    req.on('error', reject);
    if (typeof init?.body === 'string') {
      req.write(init.body);
    }
    req.end();
  });
}

const BACKEND_DIR = path.resolve(__dirname, '../../../backend');
const PYTHON_BIN = path.join(BACKEND_DIR, '.venv/bin/python');

function startBackendMockProcess(): Promise<{ proc: ChildProcess; baseUrl: string }> {
  return new Promise((resolve, reject) => {
    const code = [
      'import time',
      'from mock.server import start_mock_server',
      'srv, thr, url = start_mock_server("127.0.0.1", 0)',
      'print(url, flush=True)',
      'try:',
      '    while True: time.sleep(0.2)',
      'except KeyboardInterrupt:',
      '    srv.shutdown()',
    ].join('\n');

    const proc = spawn(PYTHON_BIN, ['-c', code], {
      cwd: BACKEND_DIR,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    let stderr = '';
    const timer = setTimeout(() => {
      proc.kill('SIGKILL');
      reject(new Error(`Timed out starting mock server: ${stderr}`));
    }, 8000);

    proc.stdout.on('data', (chunk: Buffer) => {
      const line = chunk.toString('utf-8').trim();
      if (line.startsWith('http://')) {
        clearTimeout(timer);
        resolve({ proc, baseUrl: line });
      }
    });

    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf-8');
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}

describe('Mobile ApiClient <-> live Python S0-06 contract mock server (HTTP)', () => {
  let proc: ChildProcess | null = null;
  let baseUrl = '';
  let originalFetch: typeof globalThis.fetch;
  const canRun = fs.existsSync(PYTHON_BIN);

  beforeAll(async () => {
    originalFetch = globalThis.fetch;
    globalThis.fetch = nodeHttpFetch as unknown as typeof globalThis.fetch;
    if (!canRun) return;
    const started = await startBackendMockProcess();
    proc = started.proc;
    baseUrl = started.baseUrl;
  });

  afterAll(() => {
    globalThis.fetch = originalFetch;
    if (proc) {
      proc.kill('SIGINT');
      proc = null;
    }
  });

  beforeEach(async () => {
    await clearSession();
  });

  it('executes all 6 CQRS commands and 4 read-only queries against live mock server over HTTP', async () => {
    if (!canRun) return;

    await saveSession({
      token: 'synthetic-http-jwt-token',
      actorId: 'actor-synthetic-doctor-0001',
      role: 'doctor',
    });

    const client = createApiClient({
      apiBaseUrl: baseUrl,
      useContractMock: false,
      isOnline: () => true,
    });

    const sub = await client.submitCase({
      case_id: 'case-synthetic-0001',
      idempotency_key: 'idem-http-submit-1',
      transcript: 'synthetic cough',
      language: 'fr',
      submitted_by_role: 'patient',
    });
    expect(sub.schema_version).toBe('1.0.0');
    expect(sub.accepted).toBe(true);

    const conf = await client.confirmTranscript({
      case_id: 'case-synthetic-0001',
      idempotency_key: 'idem-http-confirm-1',
      transcript: 'synthetic cough confirmed',
      confirmed: true,
    });
    expect(conf.state).toBe('TRIAGE_RUNNING');

    const reup = await client.reuploadImaging({
      case_id: 'case-synthetic-0001',
      idempotency_key: 'idem-http-reup-1',
      reason: 'synthetic quality check',
    });
    expect(reup.state).toBe('NEEDS_REUPLOAD');

    const val = await client.validateReport({
      case_id: 'case-synthetic-0001',
      idempotency_key: 'idem-http-val-1',
      actor_id: 'actor-synthetic-doctor-0001',
      actor_role: 'doctor',
      signature: 'synthetic-sig-0001',
      reviewed_by: 'actor-synthetic-doctor-0001',
      final_label: 'Synthetic non-urgent',
    });
    expect(val.state).toBe('VALIDATED');
    expect(val.emitted_events).toContain('DOCTOR_VALIDATED');

    const rej = await client.rejectReport({
      case_id: 'case-synthetic-0001',
      idempotency_key: 'idem-http-rej-1',
      actor_id: 'actor-synthetic-doctor-0001',
      actor_role: 'doctor',
      reason: 'synthetic follow-up',
    });
    expect(rej.state).toBe('DOCTOR_REVIEW');

    const ret = await client.retryFailed({
      case_id: 'case-synthetic-0001',
      idempotency_key: 'idem-http-ret-1',
    });
    expect(ret.state).toBe('CREATED');

    const caseDto = await client.getCase('case-synthetic-0001');
    expect(caseDto.case_id).toBe('case-synthetic-0001');

    const reportDto = await client.getReport('case-synthetic-0001');
    expect(reportDto.wording.no_diagnosis).toBe(true);
    expect(reportDto.urgency.emergency_contact.number).toBe('190');

    const queueDto = await client.getDoctorQueue();
    expect(queueDto.items.length).toBeGreaterThanOrEqual(1);

    const modelsDto = await client.getModelVersions();
    expect(modelsDto.imaging_slot).toBe('imaging');
    expect(modelsDto.no_hardcoded_model).toBe(true);
  });

  it('surfaces HTTP 404 from live mock server and 401 when Authorization header is absent', async () => {
    if (!canRun) return;

    const unauthResp = await fetch(`${baseUrl}/api/v1/models`);
    expect(unauthResp.status).toBe(401);

    await saveSession({
      token: 'synthetic-http-jwt-token',
      actorId: 'actor-synthetic-patient-0001',
      role: 'patient',
    });

    const notFoundResp = await fetch(`${baseUrl}/api/v1/unknown-endpoint`, {
      headers: { Authorization: 'Bearer synthetic-http-jwt-token' },
    });
    expect(notFoundResp.status).toBe(404);
  });
});
