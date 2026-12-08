import React, { useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from '@/shared/i18n';
import {
  AmenaIcon,
  AmenaIconName,
  MIN_TOUCH_TARGET,
  SPACING,
  TouchButton,
  useAppTheme,
  useResponsiveLayout,
  MedTriageBar,
  MedTriageShell,
} from '@/shared/ui';
import { useAuthSession } from '@/features/auth-session';
import { caseOpened, selectCreatedCaseIds } from '@/entities/case';
import { useAppDispatch, useAppSelector } from './model';
import { RoleSelectPage } from '@/pages/role-select';
import { PatientTriagePage } from '@/pages/patient-triage';
import { PatientCasesPage } from '@/pages/patient-cases';
import { CaseReportPage } from '@/pages/case-report';
import { DoctorQueuePage } from '@/pages/doctor-queue';
import { DoctorReviewPage } from '@/pages/doctor-review';
import { AboutAttributionPage } from '@/pages/about-attribution';
import { TermsOfUsePage } from '@/pages/terms-of-use';
import { AppelVocalPage, ChatRedesignFlow } from '@/pages/chat-redesign';

type PatientStackParamList = {
  PatientTabs: undefined;
  CaseReport: { caseId: string };
  TermsOfUse: undefined;
  AppelVocal: undefined;
};

type DoctorStackParamList = {
  DoctorTabs: undefined;
  DoctorReview: { caseId: string };
};

const PatientTab = createBottomTabNavigator();
const PatientStack = createNativeStackNavigator<PatientStackParamList>();
const DoctorTab = createBottomTabNavigator();
const DoctorStack = createNativeStackNavigator<DoctorStackParamList>();

function AmenaTabIcon({
  icon,
  focused,
  color,
  indicatorColor,
}: {
  icon: AmenaIconName;
  focused: boolean;
  color: string;
  indicatorColor: string;
}) {
  return (
    <View style={styles.tabIconWrap}>
      {focused ? <View style={[styles.tabIndicator, { backgroundColor: indicatorColor }]} /> : null}
      <AmenaIcon name={icon} size={21} color={color} />
    </View>
  );
}

function TabletRail({
  destinations,
  activeKey,
  onSelect,
}: {
  destinations: Array<{ key: string; label: string; icon: AmenaIconName }>;
  activeKey: string;
  onSelect: (key: string) => void;
}) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.rail, { backgroundColor: colors.surface, borderRightColor: colors.border }]}>
      {destinations.map((dest) => {
        const active = dest.key === activeKey;
        return (
          <Pressable
            key={dest.key}
            accessibilityRole="button"
            accessibilityLabel={dest.label}
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(dest.key)}
            android_ripple={{ color: 'rgba(14,124,192,0.12)' }}
            style={({ pressed }) => [
              styles.railItem,
              {
                backgroundColor: active ? colors.primary : 'transparent',
                opacity: pressed && Platform.OS === 'ios' ? 0.85 : 1,
              },
            ]}
          >
            <AmenaIcon
              name={dest.icon}
              size={20}
              color={active ? colors.onPrimary : colors.textMuted}
            />
            <Text
              style={[
                styles.railLabel,
                { color: active ? colors.onPrimary : colors.text },
              ]}
            >
              {dest.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}


function activePatientTab(routeNames: string[], index: number): 'triage' | 'discuss' | 'dossiers' | 'about' | null {
  const name = routeNames[index];
  if (name === 'TriageTab') return 'triage';
  if (name === 'DiscussTab') return 'discuss';
  if (name === 'CasesTab') return 'dossiers';
  if (name === 'AboutTab') return 'about';
  return null;
}

function patientRouteFor(tab: string): string {
  if (tab === 'triage') return 'TriageTab';
  if (tab === 'discuss') return 'DiscussTab';
  if (tab === 'dossiers') return 'CasesTab';
  return 'AboutTab';
}

function PatientFlow() {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const { useRail } = useResponsiveLayout();
  // Patient-created case ids persist across tab switches / remounts via Redux Toolkit.
  const dispatch = useAppDispatch();
  const caseIds = useAppSelector(selectCreatedCaseIds);
  const [railTab, setRailTab] = useState<'triage' | 'cases' | 'about'>('triage');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  const openCase = (id: string | null) => {
    if (id) dispatch(caseOpened(id));
    setSelectedCaseId(id);
  };

  if (useRail) {
    return (
      <View style={styles.railLayout}>
        <TabletRail
          destinations={[
            { key: 'triage', label: t.nav.triage, icon: 'home' },
            { key: 'cases', label: t.nav.cases, icon: 'cases' },
            { key: 'about', label: t.nav.about, icon: 'profile' },
          ]}
          activeKey={railTab}
          onSelect={(key) => {
            setSelectedCaseId(null);
            setRailTab(key as 'triage' | 'cases' | 'about');
          }}
        />
        <View style={styles.railContent}>
          {railTab === 'triage' ? <PatientTriagePage /> : null}
          {railTab === 'cases' ? (
            selectedCaseId ? (
              <View style={styles.railDetail}>
                <View style={styles.railBackBar}>
                  <TouchButton
                    label={`← ${t.nav.cases}`}
                    variant="outline"
                    compact
                    onPress={() => setSelectedCaseId(null)}
                  />
                </View>
                <CaseReportPage caseId={selectedCaseId} />
              </View>
            ) : (
              <PatientCasesPage caseIds={caseIds} onOpenCase={openCase} />
            )
          ) : null}
          {railTab === 'about' ? <AboutAttributionPage /> : null}
        </View>
      </View>
    );
  }

  return (
    <PatientStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700', fontSize: 16 },
        headerShadowVisible: false,
      }}
    >
      <PatientStack.Screen name="PatientTabs" options={{ headerShown: false }}>
        {({ navigation }) => (
          <PatientTab.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.text,
              headerTitleStyle: { fontWeight: '700', fontSize: 16 },
              headerShadowVisible: false,
            }}
            tabBar={({ state, navigation: tabNavigation }) => (
              <MedTriageBar
                activeTab={activePatientTab(state.routes.map((r) => r.name), state.index)}
                onTabPress={(tab) => tabNavigation.navigate(patientRouteFor(tab))}
                onVoicePress={() => navigation.navigate('AppelVocal')}
              />
            )}
          >
            <PatientTab.Screen
              name="TriageTab"
              options={{
                title: t.nav.triage,
                headerShown: false,
                tabBarIcon: ({ focused, color }) => (
                  <AmenaTabIcon
                    icon="home"
                    focused={focused}
                    color={color}
                    indicatorColor={colors.primary}
                  />
                ),
              }}
            >
              {() => <PatientTriagePage />}
            </PatientTab.Screen>
            <PatientTab.Screen
              name="DiscussTab"
              options={{
                title: 'Discuss',
                headerShown: false,
              }}
            >
              {() => <ChatRedesignFlow />}
            </PatientTab.Screen>
            <PatientTab.Screen
              name="CasesTab"
              options={{
                title: t.nav.cases,
                headerShown: false,
                tabBarIcon: ({ focused, color }) => (
                  <AmenaTabIcon
                    icon="cases"
                    focused={focused}
                    color={color}
                    indicatorColor={colors.primary}
                  />
                ),
              }}
            >
              {() => (
                <PatientCasesPage
                  caseIds={caseIds}
                  onOpenCase={(caseId) => { dispatch(caseOpened(caseId)); navigation.navigate('CaseReport', { caseId }); }}
                />
              )}
            </PatientTab.Screen>
            <PatientTab.Screen
              name="AboutTab"
              component={AboutAttributionPage}
              options={{
                title: t.nav.about,
                tabBarIcon: ({ focused, color }) => (
                  <AmenaTabIcon
                    icon="profile"
                    focused={focused}
                    color={color}
                    indicatorColor={colors.primary}
                  />
                ),
              }}
            />
          </PatientTab.Navigator>
        )}
      </PatientStack.Screen>
      <PatientStack.Screen name="CaseReport" options={{ title: t.nav.cases }}>
        {({ navigation, route }) => (
          <MedTriageShell
            activeTab="dossiers"
            onTabPress={(tab) => navigation.navigate('PatientTabs', { screen: patientRouteFor(tab) })}
            onVoicePress={() => navigation.navigate('AppelVocal')}
          >
            <CaseReportPage caseId={route.params.caseId} />
          </MedTriageShell>
        )}
      </PatientStack.Screen>
      <PatientStack.Screen name="AppelVocal" options={{ headerShown: false }}>
        {({ navigation }) => (
          <MedTriageShell
            activeTab="discuss"
            onTabPress={(tab) => navigation.navigate('PatientTabs', { screen: patientRouteFor(tab) })}
            onVoicePress={() => undefined}
          >
            <AppelVocalPage onHangUp={() => navigation.goBack()} />
          </MedTriageShell>
        )}
      </PatientStack.Screen>
      <PatientStack.Screen name="TermsOfUse" options={{ title: 'Contrat d’utilisation' }}>
        {({ navigation }) => (
          <MedTriageShell
            activeTab="about"
            onTabPress={(tab) => navigation.navigate('PatientTabs', { screen: patientRouteFor(tab) })}
            onVoicePress={() => navigation.navigate('AppelVocal')}
          >
            <TermsOfUsePage />
          </MedTriageShell>
        )}
      </PatientStack.Screen>
    </PatientStack.Navigator>
  );
}


function activeDoctorTab(routeNames: string[], index: number): 'triage' | 'discuss' | 'dossiers' | 'about' | null {
  const name = routeNames[index];
  if (name === 'QueueTab') return 'discuss';
  if (name === 'DoctorAboutTab') return 'about';
  return null;
}

function doctorRouteFor(tab: string): string {
  if (tab === 'about') return 'DoctorAboutTab';
  return 'QueueTab';
}

function DoctorFlow() {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const { useRail } = useResponsiveLayout();
  const [railTab, setRailTab] = useState<'queue' | 'about'>('queue');
  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);

  if (useRail) {
    return (
      <View style={styles.railLayout}>
        <TabletRail
          destinations={[
            { key: 'queue', label: t.nav.queue, icon: 'stethoscope' },
            { key: 'about', label: t.nav.about, icon: 'profile' },
          ]}
          activeKey={railTab}
          onSelect={(key) => {
            setSelectedCaseId(null);
            setRailTab(key as 'queue' | 'about');
          }}
        />
        <View style={styles.railContent}>
          {railTab === 'queue' ? (
            selectedCaseId ? (
              <View style={styles.railDetail}>
                <View style={styles.railBackBar}>
                  <TouchButton
                    label={`← ${t.nav.queue}`}
                    variant="outline"
                    compact
                    onPress={() => setSelectedCaseId(null)}
                  />
                </View>
                <DoctorReviewPage caseId={selectedCaseId} />
              </View>
            ) : (
              <DoctorQueuePage onSelectCase={setSelectedCaseId} />
            )
          ) : null}
          {railTab === 'about' ? <AboutAttributionPage /> : null}
        </View>
      </View>
    );
  }

  return (
    <DoctorStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: '700', fontSize: 16 },
        headerShadowVisible: false,
      }}
    >
      <DoctorStack.Screen name="DoctorTabs" options={{ headerShown: false }}>
        {({ navigation }) => (
          <DoctorTab.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: colors.background },
              headerTintColor: colors.text,
              headerTitleStyle: { fontWeight: '700', fontSize: 16 },
              headerShadowVisible: false,
            }}
            tabBar={({ state, navigation }) => (
              <MedTriageBar
                activeTab={activeDoctorTab(state.routes.map((r) => r.name), state.index)}
                onTabPress={(tab) => navigation.navigate(doctorRouteFor(tab))}
                onVoicePress={() => navigation.navigate(doctorRouteFor('discuss'))}
              />
            )}
          >
            <DoctorTab.Screen
              name="QueueTab"
              options={{
                title: t.nav.queue,
                headerShown: false,
                tabBarIcon: ({ focused, color }) => (
                  <AmenaTabIcon
                    icon="stethoscope"
                    focused={focused}
                    color={color}
                    indicatorColor={colors.primary}
                  />
                ),
              }}
            >
              {() => (
                <DoctorQueuePage
                  onSelectCase={(caseId) => navigation.navigate('DoctorReview', { caseId })}
                />
              )}
            </DoctorTab.Screen>
            <DoctorTab.Screen
              name="DoctorAboutTab"
              component={AboutAttributionPage}
              options={{
                title: t.nav.about,
                tabBarIcon: ({ focused, color }) => (
                  <AmenaTabIcon
                    icon="profile"
                    focused={focused}
                    color={color}
                    indicatorColor={colors.primary}
                  />
                ),
              }}
            />
          </DoctorTab.Navigator>
        )}
      </DoctorStack.Screen>
      <DoctorStack.Screen name="DoctorReview" options={{ title: t.nav.queue }}>
        {({ navigation, route }) => (
          <MedTriageShell
            activeTab="discuss"
            onTabPress={(tab) => navigation.navigate('DoctorTabs', { screen: doctorRouteFor(tab) })}
            onVoicePress={() => navigation.navigate('DoctorTabs', { screen: 'QueueTab' })}
          >
            <DoctorReviewPage caseId={route.params.caseId} />
          </MedTriageShell>
        )}
      </DoctorStack.Screen>
    </DoctorStack.Navigator>
  );
}

export function RootNavigator() {
  const { session, loading } = useAuthSession();
  const { colors, isDark } = useAppTheme();

  const navTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      };

  if (loading) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      {!session ? (
        <RoleSelectPage />
      ) : session.role === 'doctor' ? (
        <DoctorFlow />
      ) : (
        <PatientFlow />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingTop: 2,
  },
  tabIndicator: {
    position: 'absolute',
    top: -8,
    width: 36,
    height: 3,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
  railLayout: {
    flex: 1,
    flexDirection: 'row',
  },
  rail: {
    width: 112,
    borderRightWidth: 1,
    padding: SPACING.sm,
    gap: SPACING.sm,
  },
  railItem: {
    minHeight: MIN_TOUCH_TARGET,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 10,
    gap: 4,
  },
  railLabel: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  railContent: {
    flex: 1,
  },
  railDetail: {
    flex: 1,
  },
  railBackBar: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    alignItems: 'flex-start',
  },
});
