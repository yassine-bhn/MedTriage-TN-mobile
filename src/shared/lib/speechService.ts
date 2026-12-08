import { useEffect } from 'react';
import { requireOptionalNativeModule } from 'expo';
import * as Speech from 'expo-speech';
import { AudioModule } from 'expo-audio';
import { AppLocale } from '@/shared/i18n';
import { recordSafeEvent } from './logger';

export interface SpeakCallbacks {
  onStart?: () => void;
  onDone?: () => void;
  onStopped?: () => void;
  onError?: () => void;
}

interface SpeechRecognitionModuleLike {
  isRecognitionAvailable?: () => boolean;
  requestPermissionsAsync?: () => Promise<{ granted: boolean }>;
  start?: (options: Record<string, unknown>) => void;
  stop?: () => void;
  addListener?: (
    eventName: string,
    listener: (payload: unknown) => void
  ) => { remove?: () => void } | undefined;
}

const LOCALE_SPEECH_TAGS: Record<AppLocale, string> = {
  'ar-TN': 'ar-TN',
  fr: 'fr-FR',
  en: 'en-US',
};

let resolvedSpeechModule: SpeechRecognitionModuleLike | null | undefined;

/**
 * True only when the `ExpoSpeechRecognition` native module is actually linked
 * (i.e. a development/build binary). In Expo Go it is absent.
 */
function isNativeSpeechRecognitionLinked(): boolean {
  try {
    return Boolean(requireOptionalNativeModule('ExpoSpeechRecognition'));
  } catch {
    return false;
  }
}

/**
 * Lazily loads `expo-speech-recognition` so Expo Go (which lacks custom native
 * modules) falls back safely to `expo-audio` + text/quick prompts without crashing.
 *
 * The native module is probed first: requiring the JS package while the native
 * side is missing makes Metro report the module-factory failure as a FATAL
 * error that the `try/catch` below cannot suppress. Skipping the require when
 * the native module is absent keeps Expo Go free of that red error.
 */
export function getSpeechRecognitionModule(): SpeechRecognitionModuleLike | null {
  if (resolvedSpeechModule !== undefined && process.env.NODE_ENV !== 'test') {
    return resolvedSpeechModule;
  }
  try {
    if (process.env.NODE_ENV !== 'test' && !isNativeSpeechRecognitionLinked()) {
      resolvedSpeechModule = null;
      return resolvedSpeechModule;
    }
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pkg = require('expo-speech-recognition') as {
      ExpoSpeechRecognitionModule?: SpeechRecognitionModuleLike;
    };
    resolvedSpeechModule = pkg?.ExpoSpeechRecognitionModule ?? null;
  } catch {
    resolvedSpeechModule = null;
  }
  return resolvedSpeechModule;
}

export function localeToSpeechTag(locale: AppLocale): string {
  return LOCALE_SPEECH_TAGS[locale];
}

async function resolveVoiceIdentifier(tag: string): Promise<string | undefined> {
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const exact = voices.find((v) => v.language?.toLowerCase() === tag.toLowerCase());
    if (exact) return exact.identifier;

    const prefix = tag.split('-')[0].toLowerCase();
    const fallback = voices.find((v) => v.language?.toLowerCase().startsWith(prefix));
    return fallback?.identifier;
  } catch {
    return undefined;
  }
}

export async function stopSpeaking(): Promise<void> {
  try {
    await Speech.stop();
  } catch {
    // Ignore stop errors when engine is idle
  }
}

export async function speakText(
  text: string,
  locale: AppLocale,
  callbacks?: SpeakCallbacks
): Promise<void> {
  const trimmed = text.trim();
  if (!trimmed) {
    callbacks?.onDone?.();
    return;
  }

  try {
    const currentlySpeaking = await Speech.isSpeakingAsync();
    if (currentlySpeaking) {
      await Speech.stop();
    }
  } catch {
    await stopSpeaking();
  }

  const language = localeToSpeechTag(locale);
  const voice = await resolveVoiceIdentifier(language);

  recordSafeEvent('tts_speak', { locale, chars: trimmed.length });

  Speech.speak(trimmed, {
    language,
    voice,
    rate: 0.98,
    pitch: 1.0,
    onStart: callbacks?.onStart,
    onDone: callbacks?.onDone,
    onStopped: callbacks?.onStopped,
    onError: () => {
      callbacks?.onError?.();
    },
  });
}

export function isSpeechRecognitionAvailable(): boolean {
  try {
    return Boolean(getSpeechRecognitionModule()?.isRecognitionAvailable?.());
  } catch {
    return false;
  }
}

export function startSpeechRecognition(options: Record<string, unknown>): boolean {
  try {
    const mod = getSpeechRecognitionModule();
    if (!mod?.start) return false;
    mod.start(options);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeechRecognition(): void {
  try {
    getSpeechRecognitionModule()?.stop?.();
  } catch {
    // Ignore stop errors when recognition isn't active
  }
}

export function useSafeSpeechRecognitionEvent(
  eventName: string,
  listener: (payload: unknown) => void
): void {
  useEffect(() => {
    const mod = getSpeechRecognitionModule();
    if (!mod?.addListener) return;
    let sub: { remove?: () => void } | undefined;
    try {
      sub = mod.addListener(eventName, listener);
    } catch {
      // Native speech-recognition module unavailable (e.g. Expo Go / stale build):
      // safe no-op; callers fall back to expo-audio + text. Never let it escape.
      return;
    }
    return () => {
      try {
        sub?.remove?.();
      } catch {
        // Ignore native unsubscribe errors
      }
    };
  }, [eventName, listener]);
}

export async function requestVoicePermissions(): Promise<boolean> {
  try {
    const mod = getSpeechRecognitionModule();
    if (mod?.requestPermissionsAsync) {
      const res = await mod.requestPermissionsAsync();
      if (res.granted) return true;
    }
  } catch {
    // Fall back to expo-audio mic permission
  }
  try {
    const mic = await AudioModule.requestRecordingPermissionsAsync();
    return Boolean(mic.granted);
  } catch {
    return false;
  }
}
