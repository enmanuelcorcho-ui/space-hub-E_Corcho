// =================================================================
// Archivo: src/pages/LoginPage/LoginPage.tsx
// Login conectado a POST /auth/login, con:
//  1) Accesos rápidos de prueba (los 3 usuarios demo originales)
//  2) Modal de registro conectado a POST /auth/register, para poder
//     añadir correos nuevos a la "base de datos" en memoria del backend
// =================================================================
import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.tsx';
import { authService } from '../../services/authService.ts';
import ModalNovedad from '../../components/ModalNovedad/ModalNovedad.tsx';
import type { RolUsuario } from '../../types/index.ts';

const USUARIOS_DEMO = [
  { email: 'roberto.gomez@sena.edu.co', password: 'admin123password', label: 'Administrador' },
  { email: 'ana.fajardo@sena.edu.co', password: 'aprendiz123password', label: 'Aprendiz' },
  { email: 'instructor.perez@sena.edu.co', password: 'instructor123password', label: 'Instructor' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [modalRegistro, setModalRegistro] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  const autocompletar = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-800 p-6 text-white shadow-xl">
        <h2 className="mb-1 text-center text-2xl font-bold text-sena-green">SENA SpaceHub</h2>
        <p className="mb-6 text-center text-xs text-slate-400">
          Inicia sesión para acceder al inventario de equipos
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="loginEmail" className="mb-1 block text-xs font-bold text-slate-300">
              Correo Institucional
            </label>
            <input
              id="loginEmail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white focus:border-sena-green focus:outline-none"
              placeholder="roberto.gomez@sena.edu.co"
            />
          </div>

          <div>
            <label htmlFor="loginPassword" className="mb-1 block text-xs font-bold text-slate-300">
              Contraseña
            </label>
            <input
              id="loginPassword"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-white focus:border-sena-green focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-sena-green py-3 font-extrabold text-slate-900 shadow-lg transition hover:bg-emerald-500 disabled:opacity-50"
          >
            {loading ? 'Autenticando...' : 'Ingresar'}
          </button>
        </form>

        <button
          type="button"
          onClick={() => setModalRegistro(true)}
          className="mt-3 w-full rounded-xl border border-slate-700 py-2.5 text-xs font-bold text-slate-300 transition hover:border-sena-green hover:text-sena-green"
        >
          📝 Registrarse con un correo nuevo
        </button>

        <div className="mt-6 border-t border-slate-700 pt-4">
          <p className="mb-2 text-center text-[11px] uppercase tracking-wide text-slate-500">
            Accesos rápidos de prueba
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {USUARIOS_DEMO.map((demo) => (
              <button
                key={demo.email}
                type="button"
                onClick={() => autocompletar(demo.email, demo.password)}
                className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:border-sena-green hover:text-sena-green"
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ModalRegistro
        abierto={modalRegistro}
        onCerrar={() => setModalRegistro(false)}
        onRegistrado={(correoRegistrado, claveRegistrada) => {
          setModalRegistro(false);
          autocompletar(correoRegistrado, claveRegistrada);
        }}
      />
    </div>
  );
}

// =================================================================
// Sub-componente: modal de registro (interface `RegistroData` del
// mockup original), ahora conectado de verdad a POST /auth/register
// =================================================================
interface ModalRegistroProps {
  abierto: boolean;
  onCerrar: () => void;
  onRegistrado: (email: string, password: string) => void;
}

function ModalRegistro({ abierto, onCerrar, onRegistrado }: ModalRegistroProps) {
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [email, setEmail] = useState('');
  const [ficha, setFicha] = useState('');
  const [role, setRole] = useState<RolUsuario>('Aprendiz');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const limpiarFormulario = () => {
    setNombreCompleto('');
    setEmail('');
    setFicha('');
    setRole('Aprendiz');
    setPassword('');
    setError(null);
    setExito(null);
  };

  const handleCerrar = () => {
    limpiarFormulario();
    onCerrar();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setGuardando(true);

    try {
      await authService.register({ nombreCompleto, email, password, ficha, role });
      setExito('Cuenta creada. Iniciando sesión...');

      // Autocompleta el login con el correo recién creado
      setTimeout(() => {
        onRegistrado(email, password);
        limpiarFormulario();
      }, 900);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al registrar el usuario');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <ModalNovedad titulo="Registro de Usuario" abierto={abierto} onCerrar={handleCerrar}>
      {error && (
        <div className="rounded-xl border border-rose-500 bg-rose-900/80 p-3 font-mono text-[11px] text-rose-200">
          {error}
        </div>
      )}
      {exito && (
        <div className="rounded-xl border border-sena-green/50 bg-sena-green/10 p-3 font-mono text-[11px] text-sena-green">
          {exito}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3 font-mono text-xs">
        <div>
          <label className="mb-1 block font-bold text-slate-300">Nombre Completo</label>
          <input
            type="text"
            required
            value={nombreCompleto}
            onChange={(e) => setNombreCompleto(e.target.value)}
            placeholder="ej. Carlos Eduardo Mendoza"
            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block font-bold text-slate-300">Correo Institucional</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ej. carlos.mendoza@sena.edu.co"
            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block font-bold text-slate-300">Ficha SENA</label>
            <input
              type="text"
              value={ficha}
              onChange={(e) => setFicha(e.target.value)}
              placeholder="2879451"
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-slate-300">Rol Solicitado</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RolUsuario)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
            >
              <option value="Aprendiz">Aprendiz</option>
              <option value="Instructor">Instructor</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block font-bold text-slate-300">Contraseña Segura</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••"
            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-white focus:border-sena-green focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2 font-sans">
          <button
            type="button"
            onClick={handleCerrar}
            className="rounded-xl bg-slate-700 px-4 py-2 text-xs font-bold text-slate-300 hover:bg-slate-600"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={guardando}
            className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-lg hover:bg-sky-500 disabled:opacity-50"
          >
            {guardando ? 'Creando...' : 'Crear Cuenta'}
          </button>
        </div>
      </form>
    </ModalNovedad>
  );
}
