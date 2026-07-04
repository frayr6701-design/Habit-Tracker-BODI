import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { type User } from 'firebase/auth';
import { initAuth, getAccessToken } from './lib/firebase';
import { getDaysForWeek, getMonday, formatSpanishDate } from './lib/dateUtils';
import { DEFAULT_HABITS } from './data/defaultHabits';
import { Habit, DayInfo } from './types';
import {
  getOrCreateHabitTaskList,
  createGoogleTask,
  updateGoogleTask,
  deleteGoogleTask,
} from './lib/googleTasks';

// Components
import WeeklyCircularProgress from './components/WeeklyCircularProgress';
import TaskSyncSection from './components/TaskSyncSection';
import HabitTable from './components/HabitTable';
import CalendarView from './components/CalendarView';
import AddHabitModal from './components/AddHabitModal';
import LucideIcon from './components/LucideIcon';

// Lucide Icons
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Plus,
  RefreshCw,
  TrendingUp,
  Moon,
  CheckCircle,
  Clock,
  Sparkles,
  Award,
  BookOpen,
  Table,
  Trash2,
  X
} from 'lucide-react';

export default function App() {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState<'semana' | 'calendario'>('semana');
  const [habits, setHabits] = useState<Habit[]>([]);
  const [progress, setProgress] = useState<{ [habitId: string]: { [dateStr: string]: boolean } }>({});
  const [sleepProgress, setSleepProgress] = useState<{ [dateStr: string]: number }>({});
  
  // Date Navigation State (Monday of the current selected week, YYYY-MM-DD)
  const [currentMonday, setCurrentMonday] = useState<string>('');
  
  // Authentication & OAuth state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [syncEnabled, setSyncEnabled] = useState<boolean>(true);
  
  // Tasks mapping to track synced Google Tasks: "habitId_dateStr" -> "googleTaskId"
  const [taskMap, setTaskMap] = useState<{ [key: string]: string }>({});
  const [taskListId, setTaskListId] = useState<string | null>(null);

  // Sync state messages
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState<string>('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Deletion Modal State
  const [habitToDelete, setHabitToDelete] = useState<string | null>(null);

  // PWA Installation states
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState<boolean>(false);

  // Detect and monitor PWA install events
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // If already in standalone fullscreen mode, hide promo banner
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
    if (isStandaloneMode) {
      setShowInstallBanner(false);
      return;
    }

    // Check if on iOS to show manual installation guide
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    if (isIOS) {
      setShowInstallBanner(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`PWA install user outcome: ${outcome}`);
    setDeferredPrompt(null);
    setShowInstallBanner(false);
  };

  // --- INITIALIZATION ---
  useEffect(() => {
    // 1. Get current week's Monday
    const today = new Date();
    const initialMonday = getMonday(today);
    setCurrentMonday(initialMonday);

    // 2. Load Local Storage state
    const savedHabits = localStorage.getItem('habit_tracker_habits');
    if (savedHabits) {
      try {
        setHabits(JSON.parse(savedHabits));
      } catch {
        setHabits(DEFAULT_HABITS);
      }
    } else {
      setHabits(DEFAULT_HABITS);
      localStorage.setItem('habit_tracker_habits', JSON.stringify(DEFAULT_HABITS));
    }

    const savedProgress = localStorage.getItem('habit_tracker_progress');
    if (savedProgress) {
      try {
        setProgress(JSON.parse(savedProgress));
      } catch {}
    }

    const savedSleep = localStorage.getItem('habit_tracker_sleep');
    if (savedSleep) {
      try {
        setSleepProgress(JSON.parse(savedSleep));
      } catch {}
    }

    const savedSyncEnabled = localStorage.getItem('habit_tracker_sync_enabled');
    if (savedSyncEnabled !== null) {
      setSyncEnabled(savedSyncEnabled === 'true');
    }

    const savedTaskMap = localStorage.getItem('habit_tracker_task_map');
    if (savedTaskMap) {
      try {
        setTaskMap(JSON.parse(savedTaskMap));
      } catch {}
    }

    const savedTaskListId = localStorage.getItem('habit_tracker_task_list_id');
    if (savedTaskListId) {
      setTaskListId(savedTaskListId);
    }

    // 3. Initialize Firebase Auth State listener
    const unsubscribe = initAuth(
      async (user, token) => {
        setCurrentUser(user);
        setAccessToken(token);
        setSyncStatus('success');
      },
      () => {
        setCurrentUser(null);
        setAccessToken(null);
      }
    );

    return () => unsubscribe();
  }, []);

  // Sync state triggers
  useEffect(() => {
    localStorage.setItem('habit_tracker_sync_enabled', String(syncEnabled));
  }, [syncEnabled]);

  // --- DERIVED METRICS ---
  const days: DayInfo[] = currentMonday ? getDaysForWeek(currentMonday) : [];
  
  // Weekly completions metrics
  let totalWeekPotentialCompletions = habits.length * 7;
  let currentWeekCompletions = 0;
  
  if (days.length > 0) {
    habits.forEach((habit) => {
      days.forEach((day) => {
        if (progress[habit.id]?.[day.fullDate]) {
          currentWeekCompletions++;
        }
      });
    });
  }

  // --- ACTIONS ---

  // Shift to previous week
  const handlePrevWeek = () => {
    if (!currentMonday) return;
    const [year, month, day] = currentMonday.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    d.setDate(d.getDate() - 7);
    
    const prevMon = getMonday(d);
    setCurrentMonday(prevMon);
  };

  // Shift to next week
  const handleNextWeek = () => {
    if (!currentMonday) return;
    const [year, month, day] = currentMonday.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    d.setDate(d.getDate() + 7);
    
    const nextMon = getMonday(d);
    setCurrentMonday(nextMon);
  };

  // Shift to current week
  const handleCurrentWeek = () => {
    const today = new Date();
    const currentMon = getMonday(today);
    setCurrentMonday(currentMon);
  };

  // Add Habit
  const handleAddHabit = (newHabitData: Omit<Habit, 'id'>) => {
    const newId = 'habit_' + Date.now();
    const newHabit: Habit = {
      ...newHabitData,
      id: newId,
    };
    const updated = [...habits, newHabit];
    setHabits(updated);
    localStorage.setItem('habit_tracker_habits', JSON.stringify(updated));
  };

  // Edit Habit
  const handleEditHabit = (updatedHabit: Habit) => {
    const updated = habits.map((h) => (h.id === updatedHabit.id ? updatedHabit : h));
    setHabits(updated);
    localStorage.setItem('habit_tracker_habits', JSON.stringify(updated));
  };

  // Trigger Edit Modal
  const handleTriggerEdit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsAddModalOpen(true);
  };

  // Delete Habit Trigger
  const handleDeleteHabit = (habitId: string) => {
    setHabitToDelete(habitId);
  };

  // Confirmed Delete Habit execution
  const handleConfirmDelete = async () => {
    if (!habitToDelete) return;
    const habitId = habitToDelete;

    // Remove tasks in Google if synced and mapping exists
    if (currentUser && accessToken && syncEnabled && taskListId) {
      try {
        const updatedTaskMap = { ...taskMap };
        // Delete all tasks in Google Tasks for this habit across ALL dates mapped
        const keysToDelete = Object.keys(taskMap).filter((key) => key.startsWith(`${habitId}_`));
        for (const key of keysToDelete) {
          const gTaskId = taskMap[key];
          try {
            await deleteGoogleTask(accessToken, taskListId, gTaskId);
          } catch (err) {
            console.warn(`Could not delete Google Task ${gTaskId}:`, err);
          }
          delete updatedTaskMap[key];
        }
        setTaskMap(updatedTaskMap);
        localStorage.setItem('habit_tracker_task_map', JSON.stringify(updatedTaskMap));
      } catch (err) {
        console.error('Error deleting habit tasks from Google:', err);
      }
    }

    const updatedHabits = habits.filter((h) => h.id !== habitId);
    setHabits(updatedHabits);
    localStorage.setItem('habit_tracker_habits', JSON.stringify(updatedHabits));

    // Cleanup progress mapping for this habit
    const updatedProgress = { ...progress };
    delete updatedProgress[habitId];
    setProgress(updatedProgress);
    localStorage.setItem('habit_tracker_progress', JSON.stringify(updatedProgress));

    setHabitToDelete(null);
  };

  // Sleep adjustment
  const handleAdjustSleep = (dateStr: string, increment: number) => {
    const currentVal = sleepProgress[dateStr] ?? 7.5;
    const newVal = Math.max(0, Math.min(24, currentVal + increment));
    const updated = {
      ...sleepProgress,
      [dateStr]: newVal,
    };
    setSleepProgress(updated);
    localStorage.setItem('habit_tracker_sleep', JSON.stringify(updated));
  };

  // Core checkbox toggle (includes live Google Tasks sync)
  const handleToggleHabit = async (habitId: string, dateStr: string) => {
    // 1. Optimistic UI Update locally
    const isCurrentlyChecked = !!progress[habitId]?.[dateStr];
    const newCheckedState = !isCurrentlyChecked;

    const updatedProgress = { ...progress };
    if (!updatedProgress[habitId]) {
      updatedProgress[habitId] = {};
    }
    updatedProgress[habitId][dateStr] = newCheckedState;
    setProgress(updatedProgress);
    localStorage.setItem('habit_tracker_progress', JSON.stringify(updatedProgress));

    // 2. Dynamic background synchronization with Google Tasks
    if (currentUser && accessToken && syncEnabled) {
      setSyncStatus('syncing');
      try {
        // Resolve task list
        let activeListId = taskListId;
        if (!activeListId) {
          activeListId = await getOrCreateHabitTaskList(accessToken);
          setTaskListId(activeListId);
          localStorage.setItem('habit_tracker_task_list_id', activeListId);
        }

        const mapKey = `${habitId}_${dateStr}`;
        const mappedTaskId = taskMap[mapKey];
        const habitObj = habits.find((h) => h.id === habitId);
        const habitName = habitObj ? habitObj.name : 'Hábito';
        
        // E.g., "[Hábito] Lectura 📖 (04/07)"
        const [y, m, d] = dateStr.split('-');
        const dateCompact = `${d}/${m}`;
        const taskTitle = `[Hábito] ${habitName} (${dateCompact})`;

        if (mappedTaskId) {
          // If already mapped, we update the task
          try {
            await updateGoogleTask(accessToken, activeListId, mappedTaskId, taskTitle, newCheckedState);
            setSyncStatus('success');
          } catch (updateErr: any) {
            // If task was deleted in Google, let's create a new one
            if (updateErr.message && updateErr.message.includes('404')) {
              const newTaskId = await createGoogleTask(
                accessToken,
                activeListId,
                taskTitle,
                dateStr,
                newCheckedState
              );
              const updatedTaskMap = { ...taskMap, [mapKey]: newTaskId };
              setTaskMap(updatedTaskMap);
              localStorage.setItem('habit_tracker_task_map', JSON.stringify(updatedTaskMap));
              setSyncStatus('success');
            } else {
              throw updateErr;
            }
          }
        } else {
          // If no mapping, create a new task
          const newTaskId = await createGoogleTask(
            accessToken,
            activeListId,
            taskTitle,
            dateStr,
            newCheckedState
          );
          const updatedTaskMap = { ...taskMap, [mapKey]: newTaskId };
          setTaskMap(updatedTaskMap);
          localStorage.setItem('habit_tracker_task_map', JSON.stringify(updatedTaskMap));
          setSyncStatus('success');
        }
      } catch (err: any) {
        console.error('Google Tasks Auto-sync error:', err);
        setSyncStatus('error');
        setSyncMessage(err.message || 'Error al conectar con Google Tasks');
      }
    }
  };

  // Manual week sync
  const handleManualSync = async () => {
    if (!currentUser || !accessToken || !currentMonday) {
      alert('Por favor, inicia sesión con Google para sincronizar.');
      return;
    }

    setIsSyncing(true);
    setSyncStatus('syncing');
    setSyncMessage('Iniciando sincronización completa de la semana...');

    try {
      // Get or create task list
      const activeListId = await getOrCreateHabitTaskList(accessToken);
      setTaskListId(activeListId);
      localStorage.setItem('habit_tracker_task_list_id', activeListId);

      const weekDays = getDaysForWeek(currentMonday);
      const updatedTaskMap = { ...taskMap };

      // Sync sequence
      for (const habit of habits) {
        for (const day of weekDays) {
          const mapKey = `${habit.id}_${day.fullDate}`;
          const isCompleted = !!progress[habit.id]?.[day.fullDate];
          const [y, m, d] = day.fullDate.split('-');
          const dateCompact = `${d}/${m}`;
          const taskTitle = `[Hábito] ${habit.name} (${dateCompact})`;

          const existingTaskId = updatedTaskMap[mapKey];
          if (existingTaskId) {
            try {
              await updateGoogleTask(accessToken, activeListId, existingTaskId, taskTitle, isCompleted);
            } catch (err: any) {
              if (err.message && err.message.includes('404')) {
                // If deleted in Google Tasks, recreate it
                const newId = await createGoogleTask(
                  accessToken,
                  activeListId,
                  taskTitle,
                  day.fullDate,
                  isCompleted
                );
                updatedTaskMap[mapKey] = newId;
              } else {
                throw err;
              }
            }
          } else {
            // Create brand new
            const newId = await createGoogleTask(
              accessToken,
              activeListId,
              taskTitle,
              day.fullDate,
              isCompleted
            );
            updatedTaskMap[mapKey] = newId;
          }
        }
      }

      setTaskMap(updatedTaskMap);
      localStorage.setItem('habit_tracker_task_map', JSON.stringify(updatedTaskMap));
      setSyncStatus('success');
      setSyncMessage('¡Sincronización semanal completada con éxito!');
    } catch (err: any) {
      console.error('Error in manual full sync:', err);
      setSyncStatus('error');
      setSyncMessage(err.message || 'Error durante la sincronización');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUserChange = (newUser: User | null, newToken: string | null) => {
    setCurrentUser(newUser);
    setAccessToken(newToken);
    if (!newUser) {
      setSyncStatus('idle');
      setSyncMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-[#06080d] text-slate-100 flex flex-col pb-20 relative overflow-hidden" id="app-root-container">
      {/* RICH FUTURISTIC AMBIENT GLOW DECORATIONS */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[700px] h-[700px] bg-emerald-500/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[10%] left-[15%] w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[150px] pointer-events-none" />

      {/* TOP HEADER */}
      <header className="border-b-2 border-slate-800 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-40 shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          {/* Logo & title info */}
          <div className="flex items-center gap-4.5">
            <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-lg shadow-blue-500/20 relative group flex-shrink-0 border-2 border-slate-700">
              <img
                src="/src/assets/images/habit_tracker_app_icon_1783023341764.jpg"
                alt="Habit Tracker Logo"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            </div>
            <div>
              <h1 className="text-2xl font-black font-display tracking-tight text-white flex items-center gap-2">
                HABIT TRACKER
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border-2 border-emerald-500/40 rounded-full px-2.5 py-0.5 font-extrabold tracking-widest">
                  PRO v2.0
                </span>
              </h1>
              <p className="text-xs text-slate-400 font-medium">Panel de control de hábitos semanal de alto rendimiento</p>
            </div>
          </div>

          {/* Quick instructions indicator */}
          <div className="flex items-center gap-5 bg-slate-900 border-2 border-slate-800 px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-300 shadow-lg">
            <div className="flex items-center gap-2">
              <CheckCircle size={15} className="text-emerald-400" />
              <span>Sincronizado</span>
            </div>
            <div className="h-4 w-0.5 bg-slate-800" />
            <div className="flex items-center gap-2">
              <Award size={15} className="text-blue-400 animate-bounce" />
              <span>Metas Activas</span>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-10 flex-grow z-10 relative">
        
        {/* UPPER GRID: Navigation, Calendar and Circular Progress Widget */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          
          {/* LEFT PANEL: Nav and stats info */}
          <div className="lg:col-span-8 flex flex-col justify-between bg-slate-950 border-2 border-slate-700/80 p-6 md:p-8 rounded-3xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-44 h-44 bg-gradient-to-bl from-blue-500/10 to-transparent rounded-bl-full pointer-events-none" />
            
            {/* Nav & Dates heading */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-black text-blue-400 uppercase tracking-widest font-display flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-lg">
                  <Calendar size={13} /> Panel de Control
                </span>
                <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                  Métricas de la semana
                </span>
              </div>

              {/* Week Switcher controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-4">
                <div className="flex flex-col">
                  <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-white tracking-tight leading-none">
                    Semana en curso
                  </h2>
                  {days.length > 0 && (
                    <p className="text-sm text-slate-300 mt-2.5 flex flex-wrap items-center gap-1.5 font-medium">
                      <span className="text-blue-400 font-extrabold bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/20">{formatSpanishDate(days[0].fullDate)}</span>
                      <span className="text-slate-500 font-bold">al</span>
                      <span className="text-emerald-400 font-extrabold bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">{formatSpanishDate(days[6].fullDate)}</span>
                    </p>
                  )}
                </div>

                {/* Switcher Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevWeek}
                    className="p-2.5 rounded-xl bg-slate-900 border-2 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600 hover:bg-slate-800 transition-all cursor-pointer shadow-md active:scale-95"
                    title="Semana Anterior"
                    id="prev-week-btn"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={handleCurrentWeek}
                    className="px-4 py-2.5 text-xs font-extrabold rounded-xl bg-slate-900 border-2 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600 hover:bg-slate-800 transition-all cursor-pointer shadow-md active:scale-95 uppercase tracking-wider"
                    id="current-week-btn"
                  >
                    Hoy
                  </button>
                  <button
                    onClick={handleNextWeek}
                    className="p-2.5 rounded-xl bg-slate-900 border-2 border-slate-800 text-slate-300 hover:text-white hover:border-slate-600 hover:bg-slate-800 transition-all cursor-pointer shadow-md active:scale-95"
                    title="Semana Siguiente"
                    id="next-week-btn"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Daily Streak or motivation details - high visibility bento items */}
            <div className="mt-8 pt-6 border-t-2 border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-900/60 border-2 border-slate-800 p-4.5 rounded-2xl shadow-inner">
                <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest">HÁBITOS DE HOY</span>
                <p className="text-2xl sm:text-3xl font-extrabold font-display text-white mt-1.5 flex items-baseline gap-1">
                  {habits.length}
                  <span className="text-xs text-slate-500 font-bold uppercase">Activos</span>
                </p>
              </div>
              <div className="bg-slate-900/60 border-2 border-slate-800 p-4.5 rounded-2xl shadow-inner">
                <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest">LOGRO SEMANAL</span>
                <p className="text-2xl sm:text-3xl font-extrabold font-display text-blue-400 mt-1.5 flex items-baseline gap-1">
                  {currentWeekCompletions}
                  <span className="text-xs text-slate-500 font-bold uppercase">hechos</span>
                </p>
              </div>
              <div className="bg-slate-900/60 border-2 border-slate-800 p-4.5 rounded-2xl shadow-inner">
                <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest">MÁXIMO POSIBLE</span>
                <p className="text-2xl sm:text-3xl font-extrabold font-display text-emerald-400 mt-1.5 flex items-baseline gap-1">
                  {totalWeekPotentialCompletions}
                  <span className="text-xs text-slate-500 font-bold uppercase">acciones</span>
                </p>
              </div>
            </div>

          </div>

          {/* RIGHT PANEL: Circular widget (clean column container, progress manages its own panel) */}
          <div className="lg:col-span-4 flex items-stretch">
            <WeeklyCircularProgress
              completedCount={currentWeekCompletions}
              totalCount={totalWeekPotentialCompletions}
            />
          </div>

        </div>

        {/* GOOGLE SYNCHRONIZATION AND OAUTH MODULE */}
        <TaskSyncSection
          user={currentUser}
          onUserChange={handleUserChange}
          syncEnabled={syncEnabled}
          onSyncEnabledChange={setSyncEnabled}
          isSyncing={isSyncing}
          onManualSync={handleManualSync}
          syncStatus={syncStatus}
          syncMessage={syncMessage}
        />

        {/* PWA INSTALLATION BANNER */}
        <AnimatePresence>
          {showInstallBanner && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-slate-950 border-2 border-blue-500/20 p-6 rounded-3xl mb-8 relative overflow-hidden shadow-2xl"
              id="pwa-install-promo"
            >
              {/* Glowing decorative background circles */}
              <div className="absolute top-[-50%] right-[-10%] w-60 h-60 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-[-50%] left-[-15%] w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
                {/* Visual / Drawing Area */}
                <div className="flex items-center gap-5">
                  {/* Phone Mockup illustration SVG + Sparkles */}
                  <div className="relative flex-shrink-0">
                    {/* Glowing outer ring */}
                    <div className="absolute -inset-2 rounded-2xl bg-blue-500/20 blur-md animate-pulse" />
                    
                    {/* SVG Smartphone mockup + Icon inside */}
                    <div className="w-14 h-24 bg-slate-900 border-2 border-slate-700 rounded-2xl p-1 relative flex flex-col items-center justify-center shadow-lg">
                      {/* Notch / Speaker */}
                      <div className="w-6 h-1.5 bg-slate-700 rounded-full absolute top-1" />
                      
                      {/* Screen content */}
                      <div className="w-full h-full bg-[#06080d] rounded-xl flex flex-col items-center justify-center gap-1 overflow-hidden relative border border-slate-800/80">
                        {/* Miniature Sparkles */}
                        <Sparkles className="text-blue-400 absolute top-2 right-2 animate-bounce" size={8} />
                        
                        {/* Professional habit icon in screen */}
                        <div className="w-7 h-7 rounded-lg overflow-hidden border border-slate-700 shadow-sm bg-slate-950">
                          <img
                            src="/app_icon.jpg"
                            alt="Habit Trakker App Icon"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        
                        {/* Mock title text */}
                        <span className="text-[6px] font-black tracking-tight text-white scale-90 leading-none">
                          HABIT
                        </span>
                        <span className="text-[5px] font-black tracking-widest text-emerald-400 scale-75 leading-none">
                          TRAKKER
                        </span>
                        
                        {/* Mock navigation bars at bottom */}
                        <div className="w-8 h-1 bg-blue-500/40 rounded-full absolute bottom-1.5" />
                      </div>
                      
                      {/* Home Indicator */}
                      <div className="w-7 h-0.5 bg-slate-700 rounded-full absolute bottom-1" />
                    </div>
                  </div>
                  
                  {/* Text descriptions */}
                  <div>
                    <h3 className="text-lg font-black font-display text-white flex items-center gap-2">
                      <Sparkles size={16} className="text-blue-400 animate-pulse" />
                      Instalar Habit Trakker en tu Celular
                    </h3>
                    <p className="text-xs text-slate-300 mt-1.5 max-w-xl leading-relaxed font-medium">
                      Disfruta de una experiencia de aplicación pura <span className="text-blue-400 font-extrabold">sin el símbolo de Chrome</span> ni barras del navegador. Iníciala directamente desde tu pantalla de inicio en pantalla completa.
                    </p>
                    
                    {/* Instruction helper context based on platform */}
                    <div className="mt-3 flex flex-wrap gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
                        📱 Icono Profesional
                      </span>
                      <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
                        ⚡ Pantalla Completa
                      </span>
                      <span className="bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg">
                        ☁️ Sincronización Directa
                      </span>
                    </div>
                  </div>
                </div>

                {/* Installation Button / iOS Instructions Panel */}
                <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-shrink-0">
                  {deferredPrompt ? (
                    // Chrome/Android Custom Button
                    <button
                      onClick={handleInstallClick}
                      className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-xs font-black text-white transition-all shadow-xl hover:shadow-blue-500/25 cursor-pointer active:scale-95 border border-blue-400/20 uppercase tracking-widest"
                      id="pwa-install-btn"
                    >
                      Instalar Ahora
                    </button>
                  ) : (
                    // Generic / iOS manual guide block
                    <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl text-left max-w-sm w-full">
                      <p className="text-[10px] font-extrabold text-blue-400 uppercase tracking-widest mb-1">
                        ¿Cómo instalar en iOS / Safari?
                      </p>
                      <p className="text-[11px] text-slate-300 leading-normal">
                        Toca el botón <span className="font-extrabold text-white bg-slate-850 px-1.5 py-0.5 rounded border border-slate-700">Compartir</span> en tu navegador y selecciona <span className="font-extrabold text-white bg-slate-850 px-1.5 py-0.5 rounded border border-slate-700">"Añadir a pantalla de inicio"</span>.
                      </p>
                    </div>
                  )}
                  
                  {/* Close banner button */}
                  <button
                    onClick={() => setShowInstallBanner(false)}
                    className="p-2 text-slate-500 hover:text-white hover:bg-slate-900 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-800"
                    title="Cerrar aviso"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* VIEW TABS SELECTOR */}
        <div className="flex items-center justify-center mb-10">
          <div className="bg-slate-950 border-2 border-slate-800 p-1.5 rounded-2xl flex gap-1 shadow-2xl relative">
            <button
              onClick={() => setActiveTab('semana')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'semana'
                  ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.35)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
              }`}
            >
              <Table size={14} />
              Vista Semanal
            </button>
            <button
              onClick={() => setActiveTab('calendario')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === 'calendario'
                  ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.35)]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900/50'
              }`}
              id="tab-calendar"
            >
              <Calendar size={14} />
              Vista Mensual
            </button>
          </div>
        </div>

        {/* MAIN VIEWS */}
        <AnimatePresence mode="wait">
          {activeTab === 'semana' ? (
            <motion.div
              key="weekly-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="mb-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <h3 className="text-sm font-black font-display uppercase tracking-widest text-slate-200 flex items-center gap-2">
                  <TrendingUp size={16} className="text-emerald-400" />
                  Matriz de hábitos y métricas
                </h3>
                
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white transition-all shadow-lg hover:shadow-blue-500/25 cursor-pointer active:scale-95 border border-blue-400/20"
                  id="header-add-habit-btn"
                >
                  <Plus size={15} />
                  Añadir Hábito
                </button>
              </div>

              {/* Main Habit Table */}
              {days.length > 0 && (
                <HabitTable
                  habits={habits}
                  days={days}
                  progress={progress}
                  sleepProgress={sleepProgress}
                  onToggleHabit={handleToggleHabit}
                  onDeleteHabit={handleDeleteHabit}
                  onEditHabit={handleTriggerEdit}
                  onAdjustSleep={handleAdjustSleep}
                  onOpenAddHabit={() => setIsAddModalOpen(true)}
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="calendar-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="mb-6"
            >
              <CalendarView
                habits={habits}
                progress={progress}
                sleepProgress={sleepProgress}
                onToggleHabit={handleToggleHabit}
                onAdjustSleep={handleAdjustSleep}
                onDeleteHabit={handleDeleteHabit}
                onEditHabit={handleTriggerEdit}
              />
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* ADD HABIT MODAL DIALOG */}
      <AddHabitModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingHabit(null);
        }}
        onAddHabit={handleAddHabit}
        onEditHabit={handleEditHabit}
        editHabit={editingHabit}
      />

      {/* CONFIRMATION MODAL FOR DELETING HABIT */}
      <AnimatePresence>
        {habitToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setHabitToDelete(null)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />
            
            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 350 }}
              className="relative w-full max-w-md bg-slate-900 border-2 border-red-500/30 p-6 rounded-3xl shadow-[0_20px_50px_-12px_rgba(239,68,68,0.25)] overflow-hidden z-10"
              id="delete-confirmation-modal"
            >
              {/* Top ambient dangerous glow */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-2 bg-gradient-to-r from-red-500/50 via-red-500 to-red-500/50 blur-sm rounded-full" />
              
              {/* Trash Icon Illustration */}
              <div className="flex flex-col items-center text-center mt-2">
                <div className="w-16 h-16 rounded-2xl bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center text-red-400 mb-4 animate-pulse">
                  <Trash2 size={28} />
                </div>
                
                <h3 className="text-xl font-extrabold font-display text-white tracking-tight">
                  ¿Confirmar eliminación?
                </h3>
                
                <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                  ¿Estás seguro de que deseas eliminar el hábito <span className="text-white font-extrabold font-mono">"{habits.find(h => h.id === habitToDelete)?.name}"</span>?
                  Esta acción borrará permanentemente todos sus registros y tareas de Google asociadas.
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setHabitToDelete(null)}
                  className="flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all cursor-pointer active:scale-95 border border-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-bold text-white transition-all cursor-pointer active:scale-95 border border-red-400/20 shadow-lg shadow-red-500/10"
                  id="confirm-delete-btn"
                >
                  Eliminar Hábito
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
