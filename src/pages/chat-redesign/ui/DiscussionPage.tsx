import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Path } from 'react-native-svg';
import { getRuntimeConfig } from '@/shared/config';
import { recordSafeEvent } from '@/shared/lib';
import { useReducedMotion } from '@/shared/ui';
import { useOptionalAuthSession } from '@/features/auth-session';
import { directProviderReply, getCachedProviderCredentials } from '@/features/provider-fallback';
import { useChatTheme } from './chatTheme';

export type DiscussionImageKind = 'xray' | 'photo';

interface PendingImage {
  uri: string;
}

type StepStatus = 'pending' | 'on' | 'done';

interface AnalysisStep {
  label: string;
  status: StepStatus;
}

interface ChatMessage {
  id: string;
  role: 'bot' | 'me' | 'emergency';
  text?: string;
  image?: { uri: string; kind: DiscussionImageKind };
  steps?: AnalysisStep[];
}

const CHIPS = [
  'J’ai de la fièvre et une toux légère',
  'Depuis 2 jours, sans douleur thoracique',
  'Douleur thoracique et essoufflement',
];

const ANALYSIS_LABELS: Record<DiscussionImageKind, string[]> = {
  xray: [
    'Contrôle de la qualité de l’image',
    'Vérification des identifiants incrustés',
    'Lecture de la radio',
  ],
  photo: [
    'Contrôle de la qualité de l’image',
    'Vérification des identifiants incrustés',
    'Examen de la photo',
  ],
};

function hasRedFlagText(input: string): boolean {
  const normalized = input.toLowerCase().replace(/’/g, "'");
  const negatedChest = /(sans|pas de|aucune|no|without)\s+douleur thoracique/.test(normalized) ||
    /(no|without)\s+chest pain/.test(normalized);
  const chestPain = !negatedChest && (normalized.includes('douleur thoracique') || normalized.includes('chest pain') || normalized.includes('وجيعة في صدر'));
  const breathing = normalized.includes('essoufflement') ||
    normalized.includes('gêne respiratoire') ||
    normalized.includes('mal à respirer') ||
    normalized.includes('shortness of breath') ||
    normalized.includes('ضيقة في النفس');
  return chestPain || breathing;
}

function StepDot({ status, reduceMotion, color }: { status: StepStatus; reduceMotion: boolean; color: string }) {
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (status !== 'on' || reduceMotion) {
      spin.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 800, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [status, reduceMotion, spin]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          borderColor: color,
          backgroundColor: status === 'done' ? color : 'transparent',
          borderRightColor: status === 'on' ? 'transparent' : color,
          transform: status === 'on' && !reduceMotion ? [{ rotate }] : [],
        },
      ]}
    />
  );
}

export function DiscussionPage({
  onSend,
  initialAttachMenuOpen = false,
}: {
  onSend?: (text: string, image?: { kind: DiscussionImageKind; uri: string } | null) => void;
  initialAttachMenuOpen?: boolean;
}) {
  const { c } = useChatTheme();
  const auth = useOptionalAuthSession();
  const reduceMotion = useReducedMotion();
  const [text, setText] = useState('');
  const [kind, setKind] = useState<DiscussionImageKind>('xray');
  const [menuOpen, setMenuOpen] = useState(initialAttachMenuOpen);
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null);
  const [chipsHidden, setChipsHidden] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const nextIdRef = useRef(1);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (initialAttachMenuOpen) {
      setMenuOpen(true);
    }
  }, [initialAttachMenuOpen]);

  const makeId = (prefix: string) => {
    const id = `${prefix}-${nextIdRef.current}`;
    nextIdRef.current += 1;
    return id;
  };

  const schedule = (fn: () => void, delayMs: number) => {
    const timer = setTimeout(fn, delayMs);
    timersRef.current.push(timer);
  };

  const clearPending = () => {
    setPendingImage(null);
  };

  const handlePickImage = async (selectedKind: DiscussionImageKind) => {
    setKind(selectedKind);
    setMenuOpen(false);
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      recordSafeEvent('image_picker_permission_denied', {});
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      setPendingImage({ uri: asset.uri });
      recordSafeEvent('synthetic_image_staged', { kind: selectedKind });
      inputRef.current?.focus();
    }
  };

  const startInlineAnalysis = (imageKind: DiscussionImageKind) => {
    const labels = ANALYSIS_LABELS[imageKind];
    const analysisId = makeId('analysis');

    setMessages((prev) => [
      ...prev,
      {
        id: analysisId,
        role: 'bot',
        text: 'Analyse en cours…',
        steps: labels.map((label) => ({ label, status: 'pending' })),
      },
    ]);

    labels.forEach((_, idx) => {
      schedule(() => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === analysisId && m.steps
              ? {
                  ...m,
                  steps: m.steps.map((s, sIdx) => (sIdx === idx ? { ...s, status: 'on' } : s)),
                }
              : m,
          ),
        );
      }, idx * 900);

      schedule(() => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === analysisId && m.steps
              ? {
                  ...m,
                  steps: m.steps.map((s, sIdx) => (sIdx === idx ? { ...s, status: 'done' } : s)),
                }
              : m,
          ),
        );
      }, idx * 900 + 800);
    });

    schedule(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('bot'),
          role: 'bot',
          text: 'Analyse terminée (démo). Causes possibles à discuter avec un médecin : à confirmer par un professionnel. Pouvez-vous me dire depuis quand vous avez des symptômes ?',
        },
      ]);
    }, labels.length * 900 + 200);
  };

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed && !pendingImage) return;

    setChipsHidden(true);
    setMenuOpen(false);
    const img = pendingImage;
    const imgKind = kind;

    const userMsg: ChatMessage = {
      id: makeId('me'),
      role: 'me',
      text: trimmed || undefined,
      image: img ? { uri: img.uri, kind: imgKind } : undefined,
    };

    setMessages((prev) => [...prev, userMsg]);
    setText('');
    clearPending();
    onSend?.(trimmed, img ? { kind: imgKind, uri: img.uri } : null);

    if (auth?.session && auth.apiClient) {
      if (trimmed) {
        void auth.apiClient
          .sendPrototypeCommand('SubmitChatMessage', { text_length: trimmed.length })
          .catch(() => undefined);
      }
      if (img) {
        const protoKind = imgKind === 'xray' ? 'RADIO_XRAY' : 'PHOTO_NORMAL';
        void auth.apiClient
          .sendPrototypeCommand('AttachImage', { kind: protoKind })
          .catch(() => undefined);
        void auth.apiClient
          .sendPrototypeCommand('StartAnalysis', { kind: protoKind })
          .catch(() => undefined);
      }
    }

    // Rules before models: red-flag symptoms immediately surface SAMU 190 even in prototype mode.
    if (trimmed && hasRedFlagText(trimmed)) {
      setMessages((prev) => [
        ...prev,
        {
          id: makeId('emergency'),
          role: 'emergency',
          text: 'Urgence possible détectée (douleur thoracique ou essoufflement). Appelez immédiatement le SAMU 190 (ou 197 / 198).',
        },
      ]);
    }

    if (img) {
      startInlineAnalysis(imgKind);
    } else if (!hasRedFlagText(trimmed)) {
      if (getCachedProviderCredentials()) {
        void directProviderReply({
          apiBaseUrl: getRuntimeConfig().apiBaseUrl,
          task: 'chat',
          text: trimmed,
        })
          .then((reply) => {
            setMessages((prev) => [
              ...prev,
              {
                id: makeId('bot'),
                role: 'bot',
                text: reply ?? 'Merci. Depuis quand avez-vous ces symptômes, et avez-vous de la fièvre ?',
              },
            ]);
          })
          .catch(() => {
            setMessages((prev) => [
              ...prev,
              {
                id: makeId('bot'),
                role: 'bot',
                text: 'Merci. Depuis quand avez-vous ces symptômes, et avez-vous de la fièvre ?',
              },
            ]);
          });
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: makeId('bot'),
            role: 'bot',
            text: 'Merci. Depuis quand avez-vous ces symptômes, et avez-vous de la fièvre ?',
          },
        ]);
      }
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: c.fg }]}>MedTriage-TN</Text>
          <Text style={[styles.subtitle, { color: c.muted }]}>Environnement synthétique · relu par un médecin</Text>
        </View>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel="Appeler le SAMU 190"
          onPress={() => { void Linking.openURL('tel:190'); }}
          style={[styles.samu, { backgroundColor: c.dangerBg }]}
        >
          <Text style={[styles.samuText, { color: c.dangerFg }]}>SAMU 190</Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: !reduceMotion })}
      >
        <View style={[styles.botBubble, { backgroundColor: c.surface, borderColor: c.border }]}>
          <Text style={[styles.botText, { color: c.fg }]}>
            Bonjour, je suis votre assistant de triage. Décrivez vos symptômes en derja, français ou anglais, par écrit
            ou à la voix. Vous pouvez aussi joindre une radio ou une photo avec le bouton +.
          </Text>
        </View>
        <Text style={[styles.note, { color: c.muted }]}>
          Ce n’est pas un diagnostic. Vous aurez des causes possibles à discuter avec un médecin. L’urgence reste SAMU
          190 (197 / 198).
        </Text>

        {messages.map((msg) => {
          if (msg.role === 'me') {
            return (
              <View key={msg.id} style={[styles.meBubble, { backgroundColor: c.accent }]}>
                {msg.image ? (
                  <>
                    <Text style={styles.meTag}>{msg.image.kind === 'xray' ? 'Radio' : 'Photo'}</Text>
                    <Image
                      source={{ uri: msg.image.uri }}
                      accessibilityLabel={msg.image.kind === 'xray' ? 'Radio jointe' : 'Photo jointe'}
                      style={[styles.meImg, msg.text ? styles.meImgMargin : null]}
                      resizeMode="cover"
                    />
                  </>
                ) : null}
                {msg.text ? <Text style={styles.meText}>{msg.text}</Text> : null}
              </View>
            );
          }

          if (msg.role === 'emergency') {
            return (
              <View
                key={msg.id}
                accessibilityRole="alert"
                style={[styles.botBubble, { backgroundColor: c.dangerBg, borderColor: c.dangerFg }]}
              >
                <Text style={[styles.botText, styles.boldText, { color: c.dangerFg2 }]}>{msg.text}</Text>
              </View>
            );
          }

          return (
            <View key={msg.id} style={[styles.botBubble, { backgroundColor: c.surface, borderColor: c.border }]}>
              {msg.text ? <Text style={[styles.botText, { color: c.fg }]}>{msg.text}</Text> : null}
              {msg.steps ? (
                <View style={styles.stepsList}>
                  {msg.steps.map((step, sIdx) => {
                    const stepColor = step.status === 'done' ? c.ok : step.status === 'on' ? c.fg : c.muted;
                    return (
                      <View key={`${msg.id}-step-${sIdx}`} style={styles.stepRow}>
                        <StepDot status={step.status} reduceMotion={reduceMotion} color={stepColor} />
                        <Text style={[styles.stepText, { color: stepColor }]}>{step.label}</Text>
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>

      {!chipsHidden ? (
        <View style={styles.chips}>
          {CHIPS.map((chip) => (
            <Pressable
              key={chip}
              accessibilityRole="button"
              accessibilityLabel={chip}
              onPress={() => {
                setText(chip);
                inputRef.current?.focus();
              }}
              style={[styles.chip, { borderColor: c.border, backgroundColor: c.surface }]}
            >
              <Text style={[styles.chipText, { color: c.fg }]}>{chip}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={[styles.composer, { backgroundColor: c.surface, borderColor: c.border }]}>
        {menuOpen ? (
          <View
            style={[styles.menu, { backgroundColor: c.bubble, borderColor: c.border }]}
            testID="discussion-attach-menu"
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Radio (X-ray)"
              onPress={() => { void handlePickImage('xray'); }}
              style={styles.menuBtn}
            >
              <Text style={[styles.menuBtnText, { color: c.fg }]}>Radio (X-ray)</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Photo normale"
              onPress={() => { void handlePickImage('photo'); }}
              style={styles.menuBtn}
            >
              <Text style={[styles.menuBtnText, { color: c.fg }]}>Photo normale</Text>
            </Pressable>
          </View>
        ) : null}

        {pendingImage ? (
          <>
            <View style={styles.kindRow}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: kind === 'xray' }}
                onPress={() => setKind('xray')}
                style={[
                  styles.kindBtn,
                  {
                    backgroundColor: c.bubble,
                    borderColor: kind === 'xray' ? c.accent : c.border,
                    borderWidth: kind === 'xray' ? 2 : 1,
                  },
                ]}
              >
                <Text style={[styles.kindBtnText, { color: c.fg }]}>Radio</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: kind === 'photo' }}
                onPress={() => setKind('photo')}
                style={[
                  styles.kindBtn,
                  {
                    backgroundColor: c.bubble,
                    borderColor: kind === 'photo' ? c.accent : c.border,
                    borderWidth: kind === 'photo' ? 2 : 1,
                  },
                ]}
              >
                <Text style={[styles.kindBtnText, { color: c.fg }]}>Photo</Text>
              </Pressable>
            </View>

            <View style={styles.previewRow}>
              <View style={[styles.thumb, { borderColor: c.border }]}>
                <Image
                  source={{ uri: pendingImage.uri }}
                  accessibilityLabel="Image jointe"
                  style={styles.thumbImg}
                  resizeMode="cover"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Retirer"
                  hitSlop={12}
                  onPress={clearPending}
                  style={styles.removeBtn}
                >
                  <Text style={styles.removeBtnText}>×</Text>
                </Pressable>
              </View>
            </View>
          </>
        ) : null}

        <TextInput
          ref={inputRef}
          accessibilityLabel="Votre message"
          placeholder="Décrivez vos symptômes…"
          placeholderTextColor={c.muted}
          value={text}
          onChangeText={setText}
          style={[styles.input, { color: c.fg }]}
          multiline
        />
        <View style={styles.composerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Joindre une image"
            onPress={() => setMenuOpen((prev) => !prev)}
            hitSlop={6}
            style={styles.attach}
          >
            <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={c.icon} strokeWidth={1.8} strokeLinecap="round">
              <Path d="M12 5v14M5 12h14" />
            </Svg>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Envoyer"
            onPress={handleSend}
            style={[styles.send, { backgroundColor: c.accent }]}
          >
            <Svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
              <Path d="M12 19V5M6 11l6-6 6 6" />
            </Svg>
          </Pressable>
        </View>
      </View>

      <Text style={[styles.disc, { color: c.muted }]}>
        Maquette : images synthétiques uniquement. Aucun fichier n’est analysé.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 14, paddingHorizontal: 16, paddingBottom: 8 },
  headerText: { flex: 1, gap: 2 },
  title: { fontSize: 19, fontWeight: '700' },
  subtitle: { fontSize: 12 },
  samu: { height: 44, paddingHorizontal: 16, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  samuText: { fontSize: 13, fontWeight: '700' },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, gap: 10, paddingHorizontal: 16, paddingVertical: 8 },
  botBubble: {
    alignSelf: 'flex-start',
    maxWidth: '88%',
    borderWidth: 1,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  botText: { fontSize: 15, lineHeight: 22 },
  boldText: { fontWeight: '700' },
  note: { fontSize: 12, lineHeight: 17 },
  meBubble: {
    alignSelf: 'flex-end',
    maxWidth: '85%',
    borderRadius: 16,
    borderBottomRightRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  meTag: { color: '#FFFFFF', fontSize: 12, opacity: 0.85, marginBottom: 4 },
  meImg: { width: 200, height: 150, borderRadius: 10 },
  meImgMargin: { marginBottom: 6 },
  meText: { color: '#FFFFFF', fontSize: 15, lineHeight: 21 },
  stepsList: { marginTop: 6, gap: 4 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 2 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  stepText: { fontSize: 14 },
  chips: { gap: 8, alignItems: 'flex-start', paddingHorizontal: 16, paddingBottom: 8 },
  chip: { minHeight: 44, paddingVertical: 9, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, justifyContent: 'center' },
  chipText: { fontSize: 15, textAlign: 'left' },
  composer: {
    marginHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 12,
    position: 'relative',
  },
  menu: {
    position: 'absolute',
    left: 8,
    bottom: 60,
    borderWidth: 1,
    borderRadius: 14,
    padding: 6,
    minWidth: 200,
    zIndex: 10,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  menuBtn: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10 },
  menuBtnText: { fontSize: 15 },
  kindRow: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  kindBtn: { flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  kindBtnText: { fontSize: 13, fontWeight: '600' },
  previewRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  thumb: { position: 'relative', width: 64, height: 64, borderRadius: 10, overflow: 'hidden', borderWidth: 1 },
  thumbImg: { width: '100%', height: '100%' },
  removeBtn: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnText: { color: '#FFFFFF', fontSize: 13, lineHeight: 15 },
  input: { fontSize: 15, minHeight: 28, maxHeight: 96, padding: 0 },
  composerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  attach: { width: 44, height: 44, marginLeft: -6, alignItems: 'center', justifyContent: 'center' },
  send: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  disc: { fontSize: 11, paddingHorizontal: 18, paddingBottom: 8 },
});
