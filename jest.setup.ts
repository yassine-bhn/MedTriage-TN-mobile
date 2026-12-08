/* Jest setup for MedTriage-TN mobile (synthetic only; no PII; no real patient data). */

jest.mock('expo-secure-store', () => {
  const store = new Map();
  return {
    setItemAsync: jest.fn(async (key, value) => {
      store.set(key, value);
    }),
    getItemAsync: jest.fn(async (key) => store.get(key) ?? null),
    deleteItemAsync: jest.fn(async (key) => {
      store.delete(key);
    }),
    __clearMockStore: () => store.clear(),
  };
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
  selectionAsync: jest.fn(async () => undefined),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-audio', () => {
  const mockRecorder = {
    prepareToRecordAsync: jest.fn(async () => undefined),
    record: jest.fn(() => undefined),
    stop: jest.fn(async () => undefined),
    uri: 'synthetic://local-only-recording',
    isRecording: false,
  };
  return {
    useAudioRecorder: jest.fn(() => mockRecorder),
    useAudioRecorderState: jest.fn(() => ({ isRecording: false, durationMillis: 0 })),
    AudioModule: {
      requestRecordingPermissionsAsync: jest.fn(async () => ({ granted: true })),
      getRecordingPermissionsAsync: jest.fn(async () => ({ granted: true })),
    },
    setAudioModeAsync: jest.fn(async () => undefined),
    RecordingPresets: {
      HIGH_QUALITY: { extension: 'synthetic' },
    },
  };
});

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestMediaLibraryPermissionsAsync: jest.fn(async () => ({ granted: true })),
  launchCameraAsync: jest.fn(async () => ({ canceled: true, assets: [] })),
  launchImageLibraryAsync: jest.fn(async () => ({ canceled: true, assets: [] })),
}));

jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => () => undefined),
  fetch: jest.fn(async () => ({ isConnected: true, isInternetReachable: true })),
}));

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      version: '1.0.0',
      extra: {},
    },
  },
}));

jest.mock('expo-speech', () => ({
  speak: jest.fn((_text: string, options?: { onStart?: () => void; onDone?: () => void }) => {
    options?.onStart?.();
    options?.onDone?.();
  }),
  stop: jest.fn(async () => undefined),
  isSpeakingAsync: jest.fn(async () => false),
  getAvailableVoicesAsync: jest.fn(async () => [
    { identifier: 'voice-ar', name: 'Arabic', quality: 'Default', language: 'ar-TN' },
    { identifier: 'voice-fr', name: 'French', quality: 'Default', language: 'fr-FR' },
    { identifier: 'voice-en', name: 'English', quality: 'Default', language: 'en-US' },
  ]),
}));

jest.mock('expo-speech-recognition', () => {
  const listeners = new Map<string, Set<(event: unknown) => void>>();
  return {
    ExpoSpeechRecognitionModule: {
      isRecognitionAvailable: jest.fn(() => true),
      requestPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
      getPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
      start: jest.fn(() => undefined),
      stop: jest.fn(() => undefined),
      abort: jest.fn(() => undefined),
      addListener: jest.fn((event: string, cb: (payload: unknown) => void) => {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(cb);
        return { remove: () => listeners.get(event)?.delete(cb) };
      }),
      __emitMockEvent: (event: string, payload: unknown) => {
        listeners.get(event)?.forEach((cb) => cb(payload));
      },
      __clearListeners: () => listeners.clear(),
    },
    useSpeechRecognitionEvent: jest.fn((eventName: string, listener: (ev: unknown) => void) => {
      const React = require('react');
      React.useEffect(() => {
        if (!listeners.has(eventName)) listeners.set(eventName, new Set());
        listeners.get(eventName)!.add(listener);
        return () => {
          listeners.get(eventName)?.delete(listener);
        };
      }, [eventName, listener]);
    }),
  };
});

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: ({ children }: { children?: unknown }) => children ?? null,
}));

jest.mock('@expo/vector-icons', () => ({
  Ionicons: () => null,
  MaterialIcons: () => null,
}));

jest.mock('react-native-reanimated', () => {
  const React = require('react') as typeof import('react');
  const { View } = require('react-native');
  const noop = () => undefined;
  const identity = <T>(value: T): T => value;

  return {
    __esModule: true,
    default: {
      View,
      Text: View,
      createAnimatedComponent: <T>(component: T): T => component,
    },
    Easing: {
      linear: noop,
      ease: noop,
      sin: noop,
      inOut: () => noop,
    },
    cancelAnimation: noop,
    runOnJS: identity,
    runOnUI: identity,
    useReducedMotion: jest.fn(() => false),
    useSharedValue: <T>(initial: T): { value: T } => {
      const ref = React.useRef<{ value: T } | null>(null);
      if (ref.current == null) {
        ref.current = { value: initial };
      }
      return ref.current;
    },
    useAnimatedStyle: (updater: () => unknown): unknown => updater(),
    useDerivedValue: (updater: () => unknown): { value: unknown } => ({ value: updater() }),
    withDelay: <T>(_delay: number, next: T): T => next,
    withRepeat: identity,
    withSequence: (...values: unknown[]): unknown => values[0],
    withSpring: <T>(toValue: T): T => toValue,
    withTiming: <T>(toValue: T): T => toValue,
  };
});

jest.mock('react-native-worklets', () => ({
  __esModule: true,
}));
