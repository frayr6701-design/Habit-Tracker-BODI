import React, { useState } from 'react';
import { type User } from 'firebase/auth';
import { googleSignIn, logout } from '../lib/firebase';
import { RefreshCw, Check, Cloud, Loader2, LogOut, AlertCircle, Sparkles } from 'lucide-react';

interface TaskSyncSectionProps {
  user: User | null;
  onUserChange: (user: User | null, token: string | null) => void;
  syncEnabled: boolean;
  onSyncEnabledChange: (enabled: boolean) => void;
  isSyncing: boolean;
  onManualSync: () => void;
  syncStatus: 'idle' | 'syncing' | 'success' | 'error';
  syncMessage: string;
}

export default function TaskSyncSection({
  user,
  onUserChange,
  syncEnabled,
  onSyncEnabledChange,
  isSyncing,
  onManualSync,
  syncStatus,
  syncMessage,
}: TaskSyncSectionProps) {
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        onUserChange(result.user, result.accessToken);
      }
    } catch (err: any) {
      console.error('Google Sign-in failed:', err);
      setLoginError(err.message || 'Error al iniciar sesión con Google');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      onUserChange(null, null);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-5 border border-slate-800/80 mb-6 glow-blue transition-all" id="google-sync-panel">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Header Title and status */}
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
            <Cloud size={20} />
          </div>
          <div>
            <h3 className="text-base font-semibold font-display text-white flex items-center gap-1.5">
              Sincronización con Google Tasks
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-blue-500/10 text-[9px] font-bold text-blue-400 uppercase tracking-wider">
                Oficial
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Tus hábitos se sincronizan en tiempo real como tareas en tu cuenta de Google.
            </p>
          </div>
        </div>

        {/* Auth Button or User info */}
        <div>
          {!user ? (
            <div className="flex flex-col gap-1.5 items-end">
              <button
                type="button"
                className="gsi-material-button flex items-center shadow-lg hover:shadow-blue-500/5 transition-all"
                onClick={handleLogin}
                disabled={isLoggingIn}
              >
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    {isLoggingIn ? (
                      <Loader2 className="animate-spin text-blue-500" size={18} />
                    ) : (
                      <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                        <path fill="none" d="M0 0h48v48H0z"></path>
                      </svg>
                    )}
                  </div>
                  <span className="gsi-material-button-contents">
                    {isLoggingIn ? 'Iniciando sesión...' : 'Conectar Google Tasks'}
                  </span>
                </div>
              </button>
              {loginError && (
                <span className="text-[10px] text-red-400 font-medium flex items-center gap-1 mt-1">
                  <AlertCircle size={10} /> {loginError}
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-slate-900/60 border border-slate-800/80 p-2 pl-3 pr-2.5 rounded-xl">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Google user'}
                  className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold text-sm">
                  {user.displayName?.[0] || 'G'}
                </div>
              )}
              <div className="flex flex-col leading-tight">
                <span className="text-xs font-semibold text-slate-200">
                  {user.displayName || 'Usuario de Google'}
                </span>
                <span className="text-[10px] text-slate-500 truncate max-w-[150px]">
                  {user.email}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Cerrar sesión"
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                id="google-logout-btn"
              >
                <LogOut size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Control Actions & Real-Time Sync Sync status if logged in */}
      {user && (
        <div className="mt-4 pt-4 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            {/* Auto-sync Toggle */}
            <label className="relative flex items-center cursor-pointer gap-2 select-none">
              <input
                type="checkbox"
                checked={syncEnabled}
                onChange={(e) => onSyncEnabledChange(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-focus:ring-2 peer-focus:ring-blue-500/40 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-500 peer-checked:after:bg-white border border-slate-700/50"></div>
              <span className="text-xs font-medium text-slate-300">Auto-sincronizar</span>
            </label>

            {/* Sync status message */}
            <div className="flex items-center gap-1.5 text-xs">
              {syncStatus === 'syncing' || isSyncing ? (
                <span className="text-blue-400 flex items-center gap-1 font-medium">
                  <Loader2 className="animate-spin" size={12} /> Guardando en la nube...
                </span>
              ) : syncStatus === 'success' ? (
                <span className="text-emerald-400 flex items-center gap-1 font-medium">
                  <Check size={12} /> Sincronizado
                </span>
              ) : syncStatus === 'error' ? (
                <span className="text-red-400 flex items-center gap-1 font-medium" title={syncMessage}>
                  <AlertCircle size={12} /> {syncMessage || 'Error de sincronización'}
                </span>
              ) : (
                <span className="text-slate-500 flex items-center gap-1">
                  Listo para sincronizar
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-[11px] text-slate-500 hidden md:inline">
              ¿No ves las tareas? Prueba una sincronización manual
            </span>
            <button
              type="button"
              onClick={onManualSync}
              disabled={isSyncing || !syncEnabled}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-xs font-semibold text-white transition-all shadow-md active:scale-95 cursor-pointer"
              id="manual-sync-btn"
            >
              <RefreshCw className={`${isSyncing ? 'animate-spin' : ''}`} size={12} />
              Sincronizar Semana
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
