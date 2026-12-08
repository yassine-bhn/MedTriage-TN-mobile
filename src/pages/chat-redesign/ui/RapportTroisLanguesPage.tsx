import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrototypeReportContent, PrototypeReportLanguage } from '@/shared/config';
import { useOptionalAuthSession } from '@/features/auth-session';
import { useChatTheme } from './chatTheme';

type Lang = PrototypeReportLanguage;

// synthetic prototype example; production wording is canonical + doctor-signed
const REPORTS: Record<
  Lang,
  { title: string; intro: string; possible: string; possibleWhy: string; confirm: string; confirmWhy: string; consult: string; samu: string }
> = {
  DERJA_TN: {
    title: 'تقرير أوّلي',
    intro: 'مثال تجريبي. هذا موش تشخيص: لازم طبيب يأكّد.',
    possible: 'ممكن: فيروس في المجاري التنفسية.',
    possibleWhy: 'علاش: عندك سخانة وكحّة وتعب من يومين.',
    confirm: 'لازم نثبتو: التهاب في الرية.',
    confirmWhy: 'علاش: السخانة والكحّة ينجمو يدلّو عليه زادة. يلزم طبيب يفحصك ويقرا الراديو.',
    consult: 'شوف طبيب',
    samu: 'وجيعة في صدرك ولا ضيقة في النفس: كلّم 190.',
  },
  FR: {
    title: 'Rapport préliminaire',
    intro: 'Exemple synthétique. Ce n’est pas un diagnostic : un médecin doit confirmer.',
    possible: 'Possible : virus respiratoire.',
    possibleWhy: 'Pourquoi : fièvre, toux et fatigue depuis deux jours.',
    confirm: 'À confirmer : pneumopathie.',
    confirmWhy: 'Un médecin doit examiner et lire la radio.',
    consult: 'À consulter',
    samu: 'Douleur thoracique ou gêne respiratoire : appelez le 190.',
  },
  EN: {
    title: 'Preliminary report',
    intro: 'Synthetic example. This is not a diagnosis: a doctor must confirm.',
    possible: 'Possible: respiratory virus.',
    possibleWhy: 'Why: fever, cough and fatigue for two days.',
    confirm: 'To confirm: pneumonia.',
    confirmWhy: 'A doctor must examine you and read the X-ray.',
    consult: 'To consult',
    samu: 'Chest pain or breathing difficulty: call 190.',
  },
};

const LANGS: Array<{ key: Lang; label: string }> = [
  { key: 'DERJA_TN', label: 'تونسي' },
  { key: 'FR', label: 'Français' },
  { key: 'EN', label: 'English' },
];

export function RapportTroisLanguesPage({
  onBack,
  onVoiceAnalysis,
  onListen,
  onFindDoctor,
}: {
  onBack?: () => void;
  onVoiceAnalysis?: () => void;
  onListen?: (lang: Lang) => void;
  onFindDoctor?: () => void;
}) {
  const { c } = useChatTheme();
  const auth = useOptionalAuthSession();
  const [lang, setLang] = useState<Lang>('DERJA_TN');
  const [remoteReport, setRemoteReport] = useState<Partial<Record<Lang, PrototypeReportContent>>>({});

  useEffect(() => {
    if (!auth?.session || !auth.apiClient?.getPrototypeReport) return;
    let active = true;
    auth.apiClient
      .getPrototypeReport(lang)
      .then((dto) => {
        if (!active) return;
        setRemoteReport((prev) => ({ ...prev, [lang]: dto.report }));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [auth, lang]);

  const fallback = REPORTS[lang];
  const synced = remoteReport[lang];
  const r = synced
    ? {
        ...fallback,
        title: synced.title,
        intro: synced.intro,
        possible: synced.possible,
        confirm: synced.confirm,
        samu: synced.samu,
      }
    : fallback;
  const rtl = lang === 'DERJA_TN';
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Discuter du rapport"
        onPress={() => onBack?.()}
        style={styles.back}
      >
        <Text style={{ color: c.accentText, fontWeight: '600' }}>← Discussion</Text>
      </Pressable>

      <View style={styles.langs} accessibilityRole="none" accessibilityLabel="Langue du rapport">
        {LANGS.map((l) => {
          const selected = lang === l.key;
          return (
            <Pressable
              key={l.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => {
                setLang(l.key);
                if (auth?.session && auth.apiClient?.sendPrototypeCommand) {
                  void auth.apiClient
                    .sendPrototypeCommand('SetReportLanguage', { language: l.key })
                    .catch(() => undefined);
                }
              }}
              style={[styles.lang, { backgroundColor: selected ? c.fg : c.surface }]}
            >
              <Text style={{ color: selected ? c.bg : c.fg, fontWeight: '700' }}>{l.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={rtl ? styles.rtl : undefined}>
        <Text style={[styles.h, { color: c.fg }]}>{r.title}</Text>
        <Text style={[styles.intro, { color: c.muted }]}>{r.intro}</Text>

        <View style={[styles.section, { backgroundColor: c.surface }]}>
          <Text style={[styles.sectionTitle, { color: c.fg }]}>{r.possible}</Text>
          <Text style={[styles.why, { color: c.muted }]}>{r.possibleWhy}</Text>
          <Text style={[styles.consult, { color: c.accentText }]}>{r.consult} : {r.possible}</Text>
        </View>

        <View style={[styles.section, { backgroundColor: c.surface }]}>
          <Text style={[styles.sectionTitle, { color: c.fg }]}>{r.confirm}</Text>
          <Text style={[styles.why, { color: c.muted }]}>{r.confirmWhy}</Text>
          <Text style={[styles.consult, { color: c.accentText }]}>{r.consult} : {r.confirm}</Text>
        </View>

        <View style={[styles.danger, { backgroundColor: c.dangerBg }]}>
          <Text style={{ color: c.dangerFg2, fontSize: 14, lineHeight: 20, fontWeight: '700' }}>{r.samu}</Text>
        </View>
      </View>

      {/* no diagnosis-as-fact; not medical claims from voice; DOCTOR_REVIEW→VALIDATED */}
      <Text style={[styles.note, { color: c.muted }]}>
        Causes possibles à discuter avec un médecin / résultats à faire revoir. Statut : revue médicale requise avant toute décision.
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Trouver un médecin"
        onPress={() => onFindDoctor?.()}
        style={[styles.secondary, { backgroundColor: c.surface }]}
      >
        <Text style={{ color: c.fg, fontWeight: '700' }}>Trouver un médecin</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={lang === 'DERJA_TN' ? 'اسمع التقرير' : 'Écouter le rapport'}
        onPress={() => {
          if (auth?.session && auth.apiClient?.sendPrototypeCommand) {
            void auth.apiClient
              .sendPrototypeCommand('RequestReportTts', { language: lang })
              .catch(() => undefined);
          }
          onListen?.(lang);
        }}
        style={[styles.primary, { backgroundColor: c.accent }]}
      >
        <Text style={styles.primaryText}>{lang === 'DERJA_TN' ? 'اسمع التقرير' : 'Écouter le rapport'}</Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Analyse de la voix (bientôt)"
        onPress={() => onVoiceAnalysis?.()}
        style={styles.soon}
      >
        <Text style={{ color: c.accentText, fontWeight: '600' }}>Analyse de la voix (bientôt)</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { paddingTop: 20, paddingHorizontal: 20, paddingBottom: 24, gap: 12 },
  back: { minHeight: 44, justifyContent: 'center' },
  langs: { flexDirection: 'row', gap: 8 },
  lang: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  rtl: { direction: 'rtl' },
  h: { fontSize: 20, fontWeight: '800', marginTop: 8 },
  intro: { fontSize: 12, lineHeight: 17, marginTop: 4 },
  section: { padding: 14, borderRadius: 18, marginTop: 12, gap: 6 },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  why: { fontSize: 14, lineHeight: 20 },
  consult: { fontSize: 14, fontWeight: '700', lineHeight: 20 },
  danger: { padding: 14, borderRadius: 18, marginTop: 12 },
  note: { fontSize: 12, lineHeight: 17, marginTop: 12 },
  secondary: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  primary: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  primaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  soon: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});
