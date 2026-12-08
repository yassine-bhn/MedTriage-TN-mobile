import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Role } from '@/shared/config';
import {
  clearSession,
  createApiClient,
  ApiClient,
  getAuthToken,
  getRefreshToken,
  getSessionMeta,
  saveSession,
  updateAuthToken,
} from '@/shared/api';
import { getRuntimeConfig } from '@/shared/config';
import { recordSafeEvent, useNetworkStatus } from '@/shared/lib';

export interface ActiveSession {
  actorId: string;
  role: Role;
}

export interface AuthSessionContextValue {
  session: ActiveSession | null;
  loading: boolean;
  apiClient: ApiClient;
  signInAsRole: (role: 'patient' | 'doctor') => Promise<void>;
  signInWithCredentials: (username: string, password: string) => Promise<void>;
  refreshSession: () => Promise<boolean>;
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

  const signInWithCredentials = useCallback(
    async (username: string, password: string) => {
      const pair = await apiClient.obtainJwtPair({ username, password });
      await saveSession({
        token: pair.access,
        refreshToken: pair.refresh,
        actorId: 'pending',
        role: 'patient',
      });
      try {
        const me = await apiClient.getMe();
        const role: Role = me.role ?? 'patient';
        const actorId = String(me.id);
        await saveSession({
          token: pair.access,
          refreshToken: pair.refresh,
          actorId,
          role,
        });
        recordSafeEvent('session_started', { role, actor_id: actorId, auth_mode: 'jwt' });
        setSession({ actorId, role });
      } catch (err) {
        await clearSession();
        throw err;
      }
    },
    [apiClient]
  );

  const refreshSession = useCallback(async (): Promise<boolean> => {
    const refresh = await getRefreshToken();
    if (!refresh) return false;
    try {
      const next = await apiClient.refreshJwtToken({ refresh });
      if (!next.access) return false;
      await updateAuthToken(next.access);
      recordSafeEvent('session_refreshed', {});
      return true;
    } catch {
      return false;
    }
  }, [apiClient]);

  const signOut = useCallback(async () => {
    const refresh = await getRefreshToken();
    if (refresh) {
      await apiClient.blacklistJwtToken({ refresh }).catch(() => undefined);
    }
    await clearSession();
    recordSafeEvent('session_cleared', {});
    setSession(null);
  }, [apiClient]);

  return (
    <AuthSessionContext.Provider
      value={{
        session,
        loading,
        apiClient,
        signInAsRole,
        signInWithCredentials,
        refreshSession,
        signOut,
      }}
    >
      {children}
    </AuthSessionContext.Provider>
  );
}

export function useOptionalAuthSession(): AuthSessionContextValue | null {
  return useContext(AuthSessionContext);
}

export function useAuthSession(): AuthSessionContextValue {
  const ctx = useContext(AuthSessionContext);
  if (!ctx) {
    throw new Error('useAuthSession must be used inside AuthSessionProvider');
  }
  return ctx;
}
