import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { Role } from '@/shared/config/contract';

const TOKEN_KEY = 'medtriage_jwt_token';
const REFRESH_TOKEN_KEY = 'medtriage_jwt_refresh_token';
const ACTOR_ID_KEY = 'medtriage_actor_id';
const ROLE_KEY = 'medtriage_actor_role';

export interface SessionData {
  token: string;
  refreshToken?: string;
  actorId: string;
  role: Role;
}

// Ephemeral in-memory store for web (never persisted in browser storage for JWTs).
const webMemoryStore = new Map<string, string>();

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryStore.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return webMemoryStore.get(key) ?? null;
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryStore.delete(key);
    return;
  }
  try {
    await SecureStore.deleteItemAsync(key);
  } catch {
    // Ignore cleanup errors when Keychain/Keystore is unavailable
  }
}

export async function saveSession(session: SessionData): Promise<void> {
  await setItem(TOKEN_KEY, session.token);
  if (session.refreshToken !== undefined) {
    await setItem(REFRESH_TOKEN_KEY, session.refreshToken);
  } else {
    await deleteItem(REFRESH_TOKEN_KEY);
  }
  await setItem(ACTOR_ID_KEY, session.actorId);
  await setItem(ROLE_KEY, session.role);
}

export async function updateAuthToken(token: string): Promise<void> {
  await setItem(TOKEN_KEY, token);
}

export async function getAuthToken(): Promise<string | null> {
  return getItem(TOKEN_KEY);
}

export async function getRefreshToken(): Promise<string | null> {
  return getItem(REFRESH_TOKEN_KEY);
}

export async function getSessionMeta(): Promise<{ actorId: string; role: Role } | null> {
  const actorId = await getItem(ACTOR_ID_KEY);
  const role = await getItem(ROLE_KEY);
  if (!actorId || !role) return null;
  if (role !== 'patient' && role !== 'doctor' && role !== 'admin-ml') return null;
  return { actorId, role };
}

export async function clearSession(): Promise<void> {
  await deleteItem(TOKEN_KEY);
  await deleteItem(REFRESH_TOKEN_KEY);
  await deleteItem(ACTOR_ID_KEY);
  await deleteItem(ROLE_KEY);
}
