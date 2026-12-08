import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getRuntimeConfig } from '@/shared/config';
import { AmenaCard, AmenaInput, TouchButton, useAppTheme } from '@/shared/ui';
import { probeBackend } from '../model/backendProbe';
import { connectProvider } from '../model/connectProvider';
import {
  clearProviderCredentials,
  getCachedProviderCredentials,
  loadProviderCredentials,
  subscribeProviderCredentials,
} from '../model/credentials';
import { readEnvProviderPreset } from '../model/envPreset';

export function ProviderConnectCard() {
  const { colors } = useAppTheme();
  const preset = readEnvProviderPreset();
  const [baseUrl, setBaseUrl] = useState(preset?.baseUrl ?? '');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(preset?.model ?? '');
  const [connected, setConnected] = useState(false);
  const [backendUp, setBackendUp] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void loadProviderCredentials().then((saved) => {
      if (!active) return;
      setConnected(Boolean(saved));
      if (saved) {
        setBaseUrl(saved.baseUrl);
        setModel(saved.model);
        setMessage('Fournisseur connecté sur cet appareil.');
      }
    });
    void probeBackend(getRuntimeConfig().apiBaseUrl).then((up) => {
      if (active) setBackendUp(up);
    });
    const unsubscribe = subscribeProviderCredentials(() => {
      setConnected(Boolean(getCachedProviderCredentials()));
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const onConnect = async (source: { baseUrl: string; apiKey: string; model: string }) => {
    setBusy(true);
    setError(null);
    try {
      await connectProvider(source);
      setApiKey('');
      setConnected(true);
      setMessage('Connecté. Le fournisseur répond seulement si le backend est arrêté.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connexion impossible.');
    } finally {
      setBusy(false);
    }
  };

  const backendLabel =
    backendUp === null
      ? 'Vérification du backend…'
      : backendUp
        ? 'Backend joignable. Le fournisseur reste en secours.'
        : 'Backend indisponible. Chat, voix, radio et OCR passent par le fournisseur connecté.';

  return (
    <AmenaCard>
      <Text style={[styles.heading, { color: colors.text }]}>Secours fournisseur</Text>
      <Text style={[styles.body, { color: colors.textMuted }]}>{backendLabel}</Text>
      <Text style={[styles.body, { color: colors.textMuted }]}>
        Collez l’adresse se terminant par /v1, la clef, et l’identifiant du modèle. La clef reste dans le coffre de
        l’appareil. Ce n’est pas un diagnostic. Le médecin confirme. Aucune dose n’est proposée. SAMU 190 si urgence.
      </Text>
      <AmenaInput
        label="Adresse du fournisseur"
        accessibilityLabel="Adresse du fournisseur"
        autoCapitalize="none"
        autoCorrect={false}
        value={baseUrl}
        onChangeText={setBaseUrl}
        placeholder="https://exemple.tld/v1"
      />
      <AmenaInput
        label="Clef"
        accessibilityLabel="Clef du fournisseur"
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
        value={apiKey}
        onChangeText={setApiKey}
        placeholder={connected ? 'Clef déjà enregistrée' : 'Collez la clef'}
      />
      <AmenaInput
        label="Identifiant du modèle"
        accessibilityLabel="Identifiant du modèle"
        autoCapitalize="none"
        autoCorrect={false}
        value={model}
        onChangeText={setModel}
        placeholder="identifiant fourni par le compte"
      />
      {message ? <Text style={[styles.body, { color: colors.text }]}>{message}</Text> : null}
      {error ? <Text style={[styles.body, { color: colors.danger }]}>{error}</Text> : null}
      <View style={styles.actions}>
        <TouchButton
          label="Connecter"
          loading={busy}
          disabled={busy}
          onPress={() => void onConnect({ baseUrl, apiKey, model })}
        />
        {preset ? (
          <TouchButton
            label="Connecter en un clic"
            variant="outline"
            loading={busy}
            disabled={busy}
            onPress={() => void onConnect(preset)}
          />
        ) : null}
        {connected ? (
          <TouchButton
            label="Déconnecter"
            variant="dangerOutline"
            disabled={busy}
            onPress={() => {
              void clearProviderCredentials().then(() => {
                setConnected(false);
                setApiKey('');
                setMessage('Fournisseur retiré de cet appareil.');
              });
            }}
          />
        ) : null}
      </View>
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 15, fontWeight: '700' },
  body: { fontSize: 13, lineHeight: 19 },
  actions: { gap: 8 },
});
