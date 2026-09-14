// =================================================================
// Archivo: src/pages/NotFoundPage/NotFoundPage.tsx
// Página de error 404 para rutas desconocidas dentro del layout
// =================================================================
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-slate-700 bg-slate-800 p-8 text-center text-white">
      <h2 className="mb-2 font-mono text-2xl font-bold text-amber-400">404</h2>
      <p className="mb-6 text-sm text-slate-300">
        La página que buscas no existe o fue movida.
      </p>
      <Link
        to="/dashboard"
        className="inline-block rounded-xl bg-sena-green px-4 py-2 text-xs font-extrabold text-slate-900 hover:bg-emerald-500"
      >
        Volver al Dashboard
      </Link>
    </div>
  );
}
