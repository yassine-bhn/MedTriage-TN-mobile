import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useOptionalAuthSession } from '@/features/auth-session';
import { useChatTheme } from './chatTheme';

const SPECIALITIES = ['طب عام', 'أمراض الرية'];
const WILAYAS = ['بنزرت', 'تونس', 'سوسة', 'صفاقس'];
// synthetic placeholder doctors; real list comes from the doctors database
const DOCTORS = [
  { id: 'a', name: 'د. [اسم الطبيب أ]', speciality: 'طب عام', wilaya: 'بنزرت' },
  { id: 'b', name: 'د. [اسم الطبيب ب]', speciality: 'طب عام', wilaya: 'بنزرت' },
];

export function MedecinsPage({ onBack }: { onBack?: () => void }) {
  const { c } = useChatTheme();
  const auth = useOptionalAuthSession();
  const [speciality, setSpeciality] = useState(SPECIALITIES[0]);
  const [wilaya, setWilaya] = useState(WILAYAS[0]);
  const [doctors, setDoctors] = useState(DOCTORS);

  useEffect(() => {
    if (!auth?.session || !auth.apiClient?.getDoctors) return;
    let active = true;
    auth.apiClient
      .getDoctors()
      .then((list) => {
        if (!active || !Array.isArray(list) || list.length === 0) return;
        setDoctors(
          list.map((d) => ({
            id: d.doctor_id,
            name: d.name,
            speciality: d.specialty,
            wilaya: d.city,
          }))
        );
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [auth]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }} contentContainerStyle={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="الرجوع إلى التقرير"
        onPress={() => onBack?.()}
        style={styles.back}
      >
        <Text style={{ color: c.accentText, fontWeight: '600' }}>→ التقرير</Text>
      </Pressable>

      <Text style={[styles.h, { color: c.fg }]}>الأطباء المقترحين</Text>

      <View style={styles.group} accessibilityRole="none" accessibilityLabel="الاختصاص">
        {SPECIALITIES.map((s) => {
          const selected = speciality === s;
          return (
            <Pressable
              key={s}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setSpeciality(s)}
              style={[styles.spec, { backgroundColor: selected ? c.accent : c.surface }]}
            >
              <Text style={{ color: selected ? '#FFFFFF' : c.fg, fontWeight: '700' }}>{s}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.wilayaBlock}>
        <Text style={[styles.wilayaLabel, { color: c.fg }]}>الولاية</Text>
        <View style={styles.group} accessibilityRole="none" accessibilityLabel="الولاية">
          {WILAYAS.map((w) => {
            const selected = wilaya === w;
            return (
              <Pressable
                key={w}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setWilaya(w)}
                style={[styles.wilaya, { backgroundColor: c.surface, borderColor: selected ? c.accent : c.border }]}
              >
                <Text style={{ color: selected ? c.accentText : c.fg, fontWeight: selected ? '700' : '400' }}>{w}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {doctors.map((d) => (
        <View key={d.id} style={[styles.card, { backgroundColor: c.surface }]}>
          <Text style={[styles.doctorName, { color: c.fg }]}>{d.name}</Text>
          <Text style={[styles.doctorMeta, { color: c.fg }]}>{d.speciality} · {d.wilaya}</Text>
          <Text style={[styles.doctorMeta, { color: c.muted }]}>العنوان: [العنوان] · الهاتف: [رقم الهاتف]</Text>
        </View>
      ))}

      <Text style={[styles.note, { color: c.muted }]}>أسماء تجريبية. القائمة الحقيقية تجي من قاعدة بيانات الأطباء.</Text>

      <View style={[styles.danger, { backgroundColor: c.dangerBg }]}>
        <Text style={{ color: c.dangerFg2, fontWeight: '700' }}>حالة مستعجلة؟ كلّم 190.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flexGrow: 1, padding: 20, gap: 14, direction: 'rtl' },
  back: { minHeight: 44, justifyContent: 'center' },
  h: { fontSize: 20, fontWeight: '800', textAlign: 'right' },
  group: { flexDirection: 'row-reverse', gap: 8, flexWrap: 'wrap' },
  spec: { flexGrow: 1, flexBasis: 0, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  wilayaBlock: { gap: 6 },
  wilayaLabel: { fontWeight: '600', textAlign: 'right' },
  wilaya: { minHeight: 40, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  card: { padding: 16, borderRadius: 18, gap: 4 },
  doctorName: { fontSize: 16, fontWeight: '700', textAlign: 'right' },
  doctorMeta: { fontSize: 14, textAlign: 'right' },
  note: { fontSize: 14, textAlign: 'right' },
  danger: { marginTop: 'auto', padding: 14, borderRadius: 18 },
});
