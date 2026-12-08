import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const BASE_KEY = 'medtriage_provider_base';
const SECRET_KEY = 'medtriage_provider_secret';
const MODEL_KEY = 'medtriage_provider_model';

export interface ProviderCredentials {
  baseUrl: string;
  apiKey: string;
  model: string;
}

const webMemoryStore = new Map<string, string>();
let cache: ProviderCredentials | null = null;
let generation = 0;
const listeners = new Set<() => void>();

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
    // Keystore may already be empty.
  }
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

export function getCachedProviderCredentials(): ProviderCredentials | null {
  return cache;
}

export function subscribeProviderCredentials(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function loadProviderCredentials(): Promise<ProviderCredentials | null> {
  const gen = generation;
  const baseUrl = await getItem(BASE_KEY);
  const apiKey = await getItem(SECRET_KEY);
  const model = await getItem(MODEL_KEY);
  if (gen !== generation) return cache;
  if (!baseUrl || !apiKey || !model) {
    cache = null;
    notify();
    return null;
  }
  cache = { baseUrl, apiKey, model };
  notify();
  return cache;
}

export async function saveProviderCredentials(credentials: ProviderCredentials): Promise<void> {
  generation += 1;
  cache = credentials;
  await setItem(BASE_KEY, credentials.baseUrl);
  await setItem(SECRET_KEY, credentials.apiKey);
  await setItem(MODEL_KEY, credentials.model);
  notify();
}

export async function clearProviderCredentials(): Promise<void> {
  generation += 1;
  cache = null;
  await deleteItem(BASE_KEY);
  await deleteItem(SECRET_KEY);
  await deleteItem(MODEL_KEY);
  notify();
}

void loadProviderCredentials();
