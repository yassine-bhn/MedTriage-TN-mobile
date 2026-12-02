import fs from 'node:fs';
import path from 'node:path';

const MOBILE_ROOT = path.resolve(__dirname, '../..');
const SRC_DIR = path.join(MOBILE_ROOT, 'src');

function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...listFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

const HARDCODED_MODEL_PATTERNS = [
  /\bgpt-?\d\b/i,
  /\bopenai\b/i,
  /\banthropic\b/i,
  /\bclaude\b/i,
  /\bllama\b/i,
  /\bmistral\b/i,
  /\bgemini\b/i,
  /\bgemma\b/i,
  /\bqwen\b/i,
  /\bwhisper\b/i,
  /\bdensenet\b/i,
  /\befficientnet\b/i,
  /\bmobilenet\b/i,
  /\btorchxrayvision\b/i,
  /\brad-dino\b/i,
];

const FORBIDDEN_DIAGNOSIS_PATTERNS = [
  /\byou have\b/i,
  /\byou are diagnosed\b/i,
  /\bconfirmed diagnosis\b/i,
];

const MEDIA_EXT_RE = /\.(wav|mp3|flac|ogg|m4a|aac|dcm|dicom|nii|png|jpe?g|webp)$/i;
const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

describe('Mobile safety, SDK58, no-PII, no-secrets invariants', () => {
  it('does not commit .env and has no real secrets in .env.example', () => {
    expect(fs.existsSync(path.join(MOBILE_ROOT, '.env'))).toBe(false);
    const envExample = fs.readFileSync(path.join(MOBILE_ROOT, '.env.example'), 'utf-8');
    expect(envExample).not.toMatch(/SECRET_KEY\s*=\s*(?!CHANGEME|TBD)\S+/i);
  });

  it('uses SDK 58 expo-audio and forbids removed expo-av', () => {
    const pkg = fs.readFileSync(path.join(MOBILE_ROOT, 'package.json'), 'utf-8');
    expect(pkg).toMatch(/"expo":\s*"[~^]?58\./);
    expect(pkg).toContain('"expo-audio"');
    expect(pkg).not.toContain('"expo-av"');

    for (const file of listFiles(SRC_DIR)) {
      const text = fs.readFileSync(file, 'utf-8');
      expect(text).not.toMatch(/expo-av/);
    }
  });

  it('requires src/ directory to exist with zero hard-coded models, zero PII, zero console.log', () => {
    const srcFiles = listFiles(SRC_DIR);
    expect(srcFiles.length).toBeGreaterThan(0);

    for (const file of srcFiles) {
      expect(MEDIA_EXT_RE.test(file)).toBe(false);
      if (file.endsWith('.test.ts') || file.endsWith('.test.tsx')) continue;
      const text = fs.readFileSync(file, 'utf-8');
      expect(text).not.toMatch(/\bconsole\.(log|info|debug|warn|error)\b/);
      expect(text).not.toMatch(EMAIL_RE);
      expect(text).not.toMatch(/AsyncStorage/);
      for (const modelPattern of HARDCODED_MODEL_PATTERNS) {
        expect(text).not.toMatch(modelPattern);
      }
      for (const diagPattern of FORBIDDEN_DIAGNOSIS_PATTERNS) {
        expect(text).not.toMatch(diagPattern);
      }
    }
  });
});
