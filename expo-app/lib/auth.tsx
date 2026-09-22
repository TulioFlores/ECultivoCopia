import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";
import * as api from "./api";
import { unregisterPush } from './push';
import {
  getStoredToken,
  setStoredToken,
  getStoredUser,
  setStoredUser,
  clearStoredToken,
} from "./auth-token";
import type { AuthUser } from "./types";

export type SignInResult =
  | { mfaRequired: true }
  | { mfaRequired: false; user: AuthUser };

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  hydrated: boolean;
  signIn: (email: string, password: string, mfaCode?: string) => Promise<SignInResult>;
  signUp: (data: {
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
    email: string;
    password: string;
  }) => Promise<string>;
  signOut: () => Promise<void>;
  refreshUser: (user: AuthUser) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      const [storedToken, storedUser] = await Promise.all([
        getStoredToken(),
        getStoredUser(),
      ]);
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(storedUser);
      }
      setHydrated(true);
    })();
  }, []);

  const signIn = useCallback(
    async (email: string, password: string, mfaCode?: string): Promise<SignInResult> => {
      const res = await api.login(email, password, mfaCode);
      if (!res.success) {
        throw new Error(res.mensaje ?? "No se pudo iniciar sesión");
      }
      if (res.mfaRequired || !res.user || !res.token) {
        return { mfaRequired: true };
      }
      await setStoredToken(res.token);
      await setStoredUser(res.user);
      setToken(res.token);
      setUser(res.user);
      return { mfaRequired: false, user: res.user };
    },
    []
  );

  const signUp = useCallback(async (data: {
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
    email: string;
    password: string;
  }) => {
    const res = await api.registrar({
      nombre: data.nombre,
      apellido_paterno: data.apellido_paterno,
      apellido_materno: data.apellido_materno,
      email: data.email,
      password_hash: data.password,
    });
    return res.mensaje;
  }, []);

  const signOut = useCallback(async () => {
    await unregisterPush();
    try {
      await api.logout();
    } catch {
      // ignorar errores de red al cerrar sesión
    }
    await clearStoredToken();
    await setStoredUser(null);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (u: AuthUser) => {
    setUser(u);
    await setStoredUser(u);
  }, []);

  const value = useMemo(
    () => ({ user, token, hydrated, signIn, signUp, signOut, refreshUser }),
    [user, token, hydrated, signIn, signUp, signOut, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
