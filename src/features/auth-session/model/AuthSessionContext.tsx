import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Role } from '@/shared/config';
import {
  clearSession,
  createApiClient,
  ApiClient,
  getAuthToken,
  getSessionMeta,
  saveSession,
} from '@/shared/api';
import { getRuntimeConfig } from '@/shared/config';
import { recordSafeEvent, useNetworkStatus } from '@/shared/lib';

export interface ActiveSession {
  actorId: string;
  role: Role;
}

interface AuthSessionContextValue {
  session: ActiveSession | null;
  loading: boolean;
  apiClient: ApiClient;
  signInAsRole: (role: 'patient' | 'doctor') => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthSessionContext = createContext<AuthSessionContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const { isOnline } = useNetworkStatus();

  const runtimeConfig = getRuntimeConfig();
  const apiClient = createApiClient({
    apiBaseUrl: runtimeConfig.apiBaseUrl,
    useContractMock: runtimeConfig.useContractMock,
    isOnline: () => isOnline,
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const token = await getAuthToken();
        const meta = await getSessionMeta();
        if (active && token && meta) {
          setSession(meta);
        }
      } catch {
        // Stay signed out if secure session lookup fails
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const signInAsRole = useCallback(async (role: 'patient' | 'doctor') => {
    const actorId =
      role === 'doctor' ? 'actor-synthetic-doctor-0001' : 'actor-synthetic-patient-0001';
    const syntheticJwt = `synthetic-jwt-${role}-session`;
    await saveSession({ token: syntheticJwt, actorId, role });
    recordSafeEvent('session_started', { role, actor_id: actorId });
    setSession({ actorId, role });
  }, []);

  const signOut = useCallback(async () => {
    await clearSession();
    recordSafeEvent('session_cleared', {});
    setSession(null);
  }, []);

  return (
    <AuthSessionContext.Provider
      value={{ session, loading, apiClient, signInAsRole, signOut }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useAuthSession(): AuthSessionContextValue {
  const ctx = useContext(AuthSessionContext);
  if (!ctx) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider');
  }
  return ctx;
}
