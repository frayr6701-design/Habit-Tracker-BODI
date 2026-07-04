import React from 'react';
import { motion } from 'motion/react';
import { DayInfo, Habit } from '../types';
import LucideIcon from './LucideIcon';
import { Trash2, Plus, Moon, HelpCircle, Check, Sparkles, Pencil } from 'lucide-react';

interface HabitTableProps {
  habits: Habit[];
  days: DayInfo[];
  progress: {
    [habitId: string]: {
      [dateStr: string]: boolean;
    };
  };
  sleepProgress: {
    [dateStr: string]: number;
  };
  onToggleHabit: (habitId: string, dateStr: string) => void;
  onDeleteHabit: (habitId: string) => void;
  onEditHabit: (habit: Habit) => void;
  onAdjustSleep: (dateStr: string, increment: number) => void;
  onOpenAddHabit: () => void;
}

export default function HabitTable({
  habits,
  days,
  progress,
  sleepProgress,
  onToggleHabit,
  onDeleteHabit,
  onEditHabit,
  onAdjustSleep,
  onOpenAddHabit,
}: HabitTableProps) {
  // 1. Calculate completions per day
  const dailyStats = days.map((day) => {
    let completedCount = 0;
    habits.forEach((habit) => {
      if (progress[habit.id]?.[day.fullDate]) {
        completedCount++;
      }
    });

    const percent = habits.length > 0 ? Math.round((completedCount / habits.length) * 100) : 0;
    return {
      dateStr: day.fullDate,
      completedCount,
      percent,
    };
  });

  return (
    <div className="glass-panel rounded-3xl border-2 border-slate-700 bg-slate-950 p-1 md:p-2 shadow-2xl overflow-hidden" id="habits-table-card">
      {/* Table Header Wrapper for scrollability on mobile */}
      <div className="overflow-x-auto rounded-2xl">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            {/* Week title indicator */}
            <tr className="border-b border-slate-700 bg-slate-900/90">
              <th className="p-4 text-sm font-bold font-display uppercase tracking-wider text-slate-200">
                Mis hábitos
              </th>
              {days.map((day) => (
                <th
                  key={day.fullDate}
                  className="p-3 text-center border-l border-slate-800 min-w-[80px]"
                >
                  <div className="flex flex-col items-center">
                    <span className="text-xs font-bold text-slate-300 uppercase tracking-widest font-display">
                      {day.name}
                    </span>
                    <span className="text-sm font-extrabold text-blue-400 mt-1 bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 rounded-lg min-w-[28px] text-center shadow-sm">
                      {day.dateLabel}
                    </span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {/* HABIT ROWS */}
            {habits.map((habit) => (
              <tr
                key={habit.id}
                className="hover:bg-slate-900/40 transition-colors group border-b border-slate-850"
                id={`habit-row-${habit.id}`}
              >
                {/* Habit name with icon */}
                <td className="p-4 pr-2 flex items-center justify-between gap-3 max-w-[260px]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 rounded-xl flex-shrink-0 border ${
                        habit.category === 'Cuerpo'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : habit.category === 'Mental'
                          ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                          : habit.category === 'Productividad'
                          ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                          : habit.category === 'Rutina'
                          ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
                          : 'bg-slate-800 text-slate-300 border-slate-700/50'
                      }`}
                    >
                      <LucideIcon name={habit.iconName} size={16} />
                    </div>
                    <div 
                      className="flex flex-col truncate cursor-pointer select-none" 
                      onDoubleClick={() => onEditHabit(habit)}
                      title="Doble clic para editar"
                    >
                      <span className="text-xs md:text-sm font-bold text-white tracking-wide truncate">
                        {habit.name}
                      </span>
                      {habit.category && (
                        <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-0.5">
                          {habit.category}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Edit and Delete Buttons (always visible with smooth hover states) */}
                  <div className="flex items-center gap-1 opacity-70 hover:opacity-100 transition-all">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditHabit(habit);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-blue-400 hover:bg-blue-500/15 border border-transparent hover:border-blue-500/25 transition-all cursor-pointer"
                      title="Editar hábito"
                      id={`edit-habit-${habit.id}`}
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteHabit(habit.id);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/15 border border-transparent hover:border-red-500/25 transition-all cursor-pointer"
                      title="Eliminar hábito"
                      id={`delete-habit-${habit.id}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>

                {/* Day checkboxes with visual state identical to the photo but cleaner */}
                {days.map((day) => {
                  const isChecked = !!progress[habit.id]?.[day.fullDate];
                  return (
                    <td
                      key={day.fullDate}
                      className="p-3 text-center border-l border-slate-800 relative cursor-pointer hover:bg-slate-900/10"
                      onClick={() => onToggleHabit(habit.id, day.fullDate)}
                    >
                      <div className="flex items-center justify-center">
                        <motion.div
                          whileTap={{ scale: 0.85 }}
                          whileHover={{ scale: 1.1 }}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-all ${
                            isChecked
                              ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)] text-slate-950 font-black'
                              : 'border-slate-600 hover:border-slate-400 bg-slate-900'
                          }`}
                        >
                          {isChecked && (
                            <motion.svg
                              initial={{ scale: 0.4, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="w-4.5 h-4.5 text-white"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                              strokeWidth={3.5}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                              />
                            </motion.svg>
                          )}
                        </motion.div>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Empty habits state */}
            {habits.length === 0 && (
              <tr>
                <td colSpan={8} className="p-12 text-center text-slate-400 text-sm">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Sparkles className="text-blue-400 animate-bounce" size={24} />
                    <span>No hay hábitos configurados aún.</span>
                    <button
                      onClick={onOpenAddHabit}
                      className="mt-2 text-xs text-blue-400 hover:underline font-bold"
                    >
                      ¡Crea tu primer hábito ahora!
                    </button>
                  </div>
                </td>
              </tr>
            )}

            {/* RECUENTO DE HÁBITOS ROW */}
            <tr className="bg-slate-900/50 border-t-2 border-slate-700">
              <td className="p-4 pl-5 text-xs font-bold text-slate-300 uppercase tracking-widest">
                Recuento de hábitos
              </td>
              {dailyStats.map((stat) => (
                <td
                  key={stat.dateStr}
                  className="p-4 text-center border-l border-slate-800 text-sm font-extrabold text-white"
                >
                  {stat.completedCount}
                </td>
              ))}
            </tr>

            {/* PERCENTAGE (%) ROW */}
            <tr className="bg-slate-900/30">
              <td className="p-4 pl-5 text-xs font-bold text-slate-300 uppercase tracking-widest">
                (%) Completado
              </td>
              {dailyStats.map((stat) => (
                <td
                  key={stat.dateStr}
                  className="p-4 text-center border-l border-slate-800 text-sm font-black text-blue-400"
                >
                  {stat.percent}%
                </td>
              ))}
            </tr>

            {/* VERTICAL PROGRESS BARS ROW */}
            <tr className="h-[150px] bg-slate-950">
              <td className="p-4 pl-5 text-xs font-bold text-slate-300 uppercase tracking-widest align-middle">
                Progreso diario
              </td>
              {dailyStats.map((stat) => (
                <td
                  key={stat.dateStr}
                  className="p-3 border-l border-slate-800 align-bottom h-full"
                >
                  <div className="flex flex-col items-center justify-end h-full pb-1">
                    {/* Glowing vertical bar (exactly like the photo, vibrant solid green/lime) */}
                    <div className="w-12 bg-slate-900 border-2 border-slate-800 rounded-xl h-28 relative overflow-hidden flex items-end shadow-inner">
                      <motion.div
                        className="w-full rounded-b-lg bg-gradient-to-t from-emerald-600 via-emerald-400 to-emerald-300 relative flex items-center justify-center"
                        style={{
                          boxShadow: '0 -4px 15px rgba(52, 211, 153, 0.45)',
                        }}
                        initial={{ height: 0 }}
                        animate={{ height: `${stat.percent}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                      >
                        {/* Compact percentage label inside the bar if space permits */}
                        {stat.percent >= 25 && (
                          <span className="absolute bottom-2 text-[9px] font-black text-slate-950 tracking-tighter">
                            {stat.percent}%
                          </span>
                        )}
                      </motion.div>
                    </div>
                  </div>
                </td>
              ))}
            </tr>

            {/* SLEEP HOURS ROW */}
            <tr className="border-t-2 border-slate-700 bg-slate-900/40">
              <td className="p-4 pl-5 text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <Moon size={15} className="text-blue-400 animate-pulse" />
                Horas de sueño
              </td>
              {days.map((day) => {
                const sleepHours = sleepProgress[day.fullDate] ?? 7.5; // Default to 7.5
                const isUnderSleep = sleepHours < 6;
                const isGreatSleep = sleepHours >= 7 && sleepHours <= 9;
                
                return (
                  <td
                    key={day.fullDate}
                    className="p-3 text-center border-l border-slate-800 min-w-[80px]"
                  >
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      {/* Sleep Adjuster Controls with higher contrast */}
                      <div className="flex items-center justify-between w-full max-w-[72px] bg-slate-950 border-2 border-slate-800 rounded-xl px-1 py-1 shadow-md">
                        <button
                          type="button"
                          onClick={() => onAdjustSleep(day.fullDate, -0.5)}
                          className="w-5.5 h-5.5 rounded-lg text-xs font-black text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center cursor-pointer active:scale-90"
                        >
                          -
                        </button>
                        <span
                          className={`text-xs font-extrabold ${
                            isUnderSleep
                              ? 'text-amber-400'
                              : isGreatSleep
                              ? 'text-emerald-400'
                              : 'text-blue-400'
                          }`}
                        >
                          {sleepHours}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAdjustSleep(day.fullDate, 0.5)}
                          className="w-5.5 h-5.5 rounded-lg text-xs font-black text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center cursor-pointer active:scale-90"
                        >
                          +
                        </button>
                      </div>
                      
                      {/* Sleep label context */}
                      <span className={`text-[9px] font-bold uppercase tracking-widest ${
                        isUnderSleep ? 'text-amber-500/80' : isGreatSleep ? 'text-emerald-400/80' : 'text-blue-400/80'
                      }`}>
                        {isUnderSleep ? 'Poco' : isGreatSleep ? 'Excelente' : 'Normal'}
                      </span>
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Table Footer with custom add-habit trigger */}
      <div className="p-4 bg-slate-900/60 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
        <span className="text-xs text-slate-400 flex items-center gap-1.5">
          <HelpCircle size={14} className="text-slate-500" /> Haz clic en cualquier casilla para marcar tu hábito. Ajusta tus horas de sueño usando los controles + y -.
        </span>
        <button
          type="button"
          onClick={onOpenAddHabit}
          className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 px-4.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 hover:text-white text-xs font-bold text-slate-200 border border-slate-700 transition-all cursor-pointer active:scale-95 shadow-md"
          id="table-add-habit-btn"
        >
          <Plus size={14} />
          Nuevo Hábito
        </button>
      </div>
    </div>
  );
}

