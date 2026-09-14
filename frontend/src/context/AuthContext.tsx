// =================================================================
// Archivo: src/context/AuthContext.tsx
// Contexto global de sesión: login, logout y estado del usuario actual
// Usa sessionStorage para no persistir la sesión entre reinicios del navegador
// (buena práctica en equipos de laboratorio compartidos)
// =================================================================
import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/authService.ts';
import type { RolUsuario, Usuario } from '../types/index.ts';

interface AuthContextValue {
  user: Usuario | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  hasRole: (...roles: RolUsuario[]) => boolean;
  quickSwitchRole: () => Promise<void>;
}

// Credenciales de los dos usuarios demo, usadas únicamente por el switch
// rápido de rol (hace un login real contra la API, no simula nada)
const DEMO_APRENDIZ = { email: 'ana.fajardo@sena.edu.co', password: 'aprendiz123password' };
const DEMO_ADMIN = { email: 'roberto.gomez@sena.edu.co', password: 'admin123password' };

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => sessionStorage.getItem('token'));
  const [user, setUser] = useState<Usuario | null>(() => {
    const savedUser = sessionStorage.getItem('user');
    return savedUser ? (JSON.parse(savedUser) as Usuario) : null;
  });

  const login = async (email: string, password: string) => {
    const data = await authService.login(email, password);

    setToken(data.accessToken);
    setUser(data.user);

    sessionStorage.setItem('token', data.accessToken);
    sessionStorage.setItem('user', JSON.stringify(data.user));
  };

  const logout = () => {
    // Intenta avisar al backend, pero limpia la sesión local sin importar el resultado
    authService.logout().catch(() => undefined);

    setToken(null);
    setUser(null);
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  };

  const hasRole = (...roles: RolUsuario[]) => {
    return !!user && roles.includes(user.role);
  };

  // Alterna entre los dos usuarios demo con un login real (JWT nuevo de verdad,
  // no solo un cambio de estado local). Si el usuario actual no es ninguno de
  // los dos demo (p.ej. Instructor o una cuenta registrada), cae al Admin demo.
  const quickSwitchRole = async () => {
    const siguiente = user?.role === 'Administrador' ? DEMO_APRENDIZ : DEMO_ADMIN;
    await login(siguiente.email, siguiente.password);
  };

  const value: AuthContextValue = {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'Administrador',
    hasRole,
    quickSwitchRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}

export default AuthContext;
