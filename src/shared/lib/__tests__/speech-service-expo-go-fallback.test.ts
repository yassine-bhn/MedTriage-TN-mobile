/**
 * Regression: Expo Go does not link the custom `ExpoSpeechRecognition` native
 * module. getSpeechRecognitionModule must probe the native module and return
 * null WITHOUT requiring `expo-speech-recognition`, whose module factory throws
 * and is reported by Metro as a fatal error the caller's try/catch cannot hide.
 */
const mockRequireOptionalNativeModule = jest.fn();

jest.mock('expo', () => ({
  requireOptionalNativeModule: (name: string) => mockRequireOptionalNativeModule(name),
}));

describe('shared/lib speechService — Expo Go (native module absent)', () => {
  const originalNodeEnv = process.env.NODE_ENV;

  beforeEach(() => {
    jest.resetModules();
    mockRequireOptionalNativeModule.mockReset();
  });

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv;
  });

  it('returns null and never loads expo-speech-recognition when the native module is not linked', () => {
    process.env.NODE_ENV = 'production';
    mockRequireOptionalNativeModule.mockReturnValue(null);
    const requireSpeechRecognition = jest.fn(() => {
      throw new Error("Cannot find native module 'ExpoSpeechRecognition'");
    });
    jest.doMock('expo-speech-recognition', requireSpeechRecognition);

    const { getSpeechRecognitionModule, isSpeechRecognitionAvailable } =
      require('@/shared/lib/speechService') as typeof import('@/shared/lib/speechService');

    expect(getSpeechRecognitionModule()).toBeNull();
    expect(isSpeechRecognitionAvailable()).toBe(false);
    expect(requireSpeechRecognition).not.toHaveBeenCalled();
  });
});
