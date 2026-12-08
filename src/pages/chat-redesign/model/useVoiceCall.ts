import { useCallback, useEffect, useRef, useState } from 'react';
import { AppLocale, useTranslation } from '@/shared/i18n';
import {
  isSpeechRecognitionAvailable,
  requestVoicePermissions,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
  stopSpeechRecognition,
  useSafeSpeechRecognitionEvent,
} from '@/shared/lib';
import {
  VOICE_CALL_SR_UNAVAILABLE,
  VOICE_CALL_STRINGS,
  voiceCallLang,
  voiceCallReply,
  VoiceCallLang,
} from './voiceCallCopy';

export type VoiceCallPhase = 'listen' | 'think' | 'speak';

const THINK_MS = 450;

function localeFor(lang: VoiceCallLang): AppLocale {
  if (lang === 'ar-TN') return 'ar-TN';
  if (lang === 'en-US') return 'en';
  return 'fr';
}

export function useVoiceCall() {
  const { locale } = useTranslation();
  const lang = voiceCallLang(locale);
  const copy = VOICE_CALL_STRINGS[lang];
  const speechLocale = localeFor(lang);

  const [phase, setPhase] = useState<VoiceCallPhase>('speak');
  const [status, setStatus] = useState(copy.speak);
  const [caption, setCaption] = useState(copy.hi);
  const [captionMine, setCaptionMine] = useState(false);
  const [muted, setMuted] = useState(false);
  const [clock, setClock] = useState('00:00');
  const [recognitionSupported] = useState(() => isSpeechRecognitionAvailable());

  const gen = useRef(0);
  const alive = useRef(true);
  const mutedRef = useRef(false);
  const phaseRef = useRef<VoiceCallPhase>('speak');
  const langRef = useRef(lang);
  const copyRef = useRef(copy);
  const speechLocaleRef = useRef(speechLocale);
  const recognitionRef = useRef(recognitionSupported);

  langRef.current = lang;
  copyRef.current = copy;
  speechLocaleRef.current = speechLocale;
  recognitionRef.current = recognitionSupported;

  const setPhaseSafe = useCallback((next: VoiceCallPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const listen = useCallback(async () => {
    stopSpeechRecognition();
    const strings = copyRef.current;
    setCaption('');
    setCaptionMine(true);
    setPhaseSafe('listen');
    if (mutedRef.current) {
      setStatus(strings.mute);
      return;
    }
    if (!recognitionRef.current) {
      setStatus(strings.tap);
      setCaption(VOICE_CALL_SR_UNAVAILABLE);
      return;
    }
    setStatus(strings.listen);
    const granted = await requestVoicePermissions();
    if (!alive.current || phaseRef.current !== 'listen' || mutedRef.current) return;
    if (!granted) {
      setStatus(strings.tap);
      setCaption('Micro refusé.');
      return;
    }
    startSpeechRecognition({
      lang: langRef.current,
      interimResults: true,
      continuous: false,
    });
  }, [setPhaseSafe]);

  const speak = useCallback(
    (text: string, token: number) => {
      if (!alive.current || gen.current !== token) return;
      const strings = copyRef.current;
      setPhaseSafe('speak');
      setStatus(strings.speak);
      setCaption(text);
      setCaptionMine(false);
      void speakText(text, speechLocaleRef.current, {
        onDone: () => {
          if (alive.current && gen.current === token && phaseRef.current === 'speak') void listen();
        },
        onStopped: () => undefined,
        onError: () => {
          if (alive.current && gen.current === token && phaseRef.current === 'speak') void listen();
        },
      });
    },
    [listen, setPhaseSafe],
  );

  const think = useCallback(
    (heard: string) => {
      stopSpeechRecognition();
      const token = ++gen.current;
      const strings = copyRef.current;
      setPhaseSafe('think');
      setStatus(strings.think);
      setCaption(heard);
      setCaptionMine(true);
      setTimeout(() => {
        if (!alive.current || gen.current !== token) return;
        speak(voiceCallReply(langRef.current, heard), token);
      }, THINK_MS);
    },
    [setPhaseSafe, speak],
  );

  const thinkRef = useRef(think);
  thinkRef.current = think;

  useSafeSpeechRecognitionEvent('result', (raw) => {
    if (phaseRef.current !== 'listen' || mutedRef.current) return;
    const event = raw as { isFinal?: boolean; results?: Array<{ transcript?: string }> };
    const transcript = event.results?.[0]?.transcript ?? '';
    if (transcript) {
      setCaption(transcript);
      setCaptionMine(true);
    }
    if (event.isFinal && transcript.trim()) thinkRef.current(transcript.trim());
  });

  useSafeSpeechRecognitionEvent('error', () => {
    if (phaseRef.current !== 'listen') return;
    recognitionRef.current = false;
    setStatus(copyRef.current.tap);
    setCaption(VOICE_CALL_SR_UNAVAILABLE);
  });

  useEffect(() => {
    alive.current = true;
    const started = Date.now();
    const clockId = setInterval(() => {
      const s = Math.floor((Date.now() - started) / 1000);
      setClock(`${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`);
    }, 500);

    const token = ++gen.current;
    setPhaseSafe('speak');
    setStatus(copyRef.current.speak);
    setCaption(copyRef.current.hi);
    setCaptionMine(false);
    void speakText(copyRef.current.hi, speechLocaleRef.current, {
      onDone: () => {
        if (alive.current && gen.current === token) void listen();
      },
      onError: () => {
        if (alive.current && gen.current === token) void listen();
      },
    });

    return () => {
      alive.current = false;
      gen.current += 1;
      clearInterval(clockId);
      void stopSpeaking();
      stopSpeechRecognition();
    };
  }, [listen, setPhaseSafe]);

  const onOrbPress = useCallback(() => {
    if (phaseRef.current === 'speak') {
      gen.current += 1;
      void stopSpeaking();
      void listen();
      return;
    }
    if (phaseRef.current === 'think') {
      gen.current += 1;
      void listen();
      return;
    }
    if (phaseRef.current === 'listen' && !recognitionRef.current && !mutedRef.current) {
      setCaption(VOICE_CALL_SR_UNAVAILABLE);
    }
  }, [listen]);

  const onToggleMute = useCallback(() => {
    mutedRef.current = !mutedRef.current;
    setMuted(mutedRef.current);
    if (phaseRef.current === 'listen') {
      stopSpeechRecognition();
      void listen();
    }
  }, [listen]);

  const stopCall = useCallback(() => {
    gen.current += 1;
    alive.current = false;
    void stopSpeaking();
    stopSpeechRecognition();
  }, []);

  return {
    lang,
    phase,
    status,
    caption,
    captionMine,
    muted,
    clock,
    onOrbPress,
    onToggleMute,
    stopCall,
  };
}
