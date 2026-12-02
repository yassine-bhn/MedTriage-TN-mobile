import { CommandName } from '@/shared/config/contract';

let counter = 0;

function nextSuffix(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${counter.toString(36)}`;
}

export function createSyntheticCaseId(): string {
  return `case-synthetic-${nextSuffix()}`;
}

export function createIdempotencyKey(command: CommandName): string {
  return `idem-${command}-${nextSuffix()}`;
}
