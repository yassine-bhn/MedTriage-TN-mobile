/**
 * Regression: phone throws `Uncaught Error: Cannot find native module 'ExpoSpeechRecognition'`
 * at requireNativeModule.js. useSafeSpeechRecognitionEvent must never let a native-module
 * failure escape, and must safely no-op when the native speech module is unavailable.
 */
import { renderHook } from '@testing-library/react-native';

jest.mock('expo-speech-recognition', () => ({
  ExpoSpeechRecognitionModule: {
    // Native side not linked in this build:
    addListener: () => {
      throw new Error("Cannot find native module 'ExpoSpeechRecognition'");
    },
    isRecognitionAvailable: () => {
      throw new Error("Cannot find native module 'ExpoSpeechRecognition'");
    },
  },
}));

import { isSpeechRecognitionAvailable, useSafeSpeechRecognitionEvent } from '@/shared/lib';

describe('expo-speech-recognition native module missing', () => {
  it('useSafeSpeechRecognitionEvent does not throw when addListener hits a missing native module', () => {
    expect(() => {
      renderHook(() => useSafeSpeechRecognitionEvent('result', () => undefined));
    }).not.toThrow();
  });

  it('isSpeechRecognitionAvailable returns false instead of throwing', () => {
    expect(() => isSpeechRecognitionAvailable()).not.toThrow();
    expect(isSpeechRecognitionAvailable()).toBe(false);
  });
});
