import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Habit, DayOfWeek } from '../types';
import LucideIcon from './LucideIcon';
import { ChevronLeft, ChevronRight, Check, Moon, Calendar, Sparkles, HelpCircle, Trophy, Trash2, Pencil } from 'lucide-react';

interface CalendarViewProps {
  habits: Habit[];
  progress: {
    [habitId: string]: {
      [dateStr: string]: boolean;
    };
  };
  sleepProgress: {
    [dateStr: string]: number;
  };
  onToggleHabit: (habitId: string, dateStr: string) => void;
  onAdjustSleep: (dateStr: string, increment: number) => void;
  onDeleteHabit: (habitId: string) => void;
  onEditHabit: (habit: Habit) => void;
}

export default function CalendarView({
  habits,
  progress,
  sleepProgress,
  onToggleHabit,
  onAdjustSleep,
  onDeleteHabit,
  onEditHabit,
}: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const daysOfWeekLabels: DayOfWeek[] = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];

  // Calculate days in the current month
  const firstDayIndex = new Date(year, month, 1).getDay(); // Sunday = 0, Monday = 1...
  // Convert Sunday (0) to 6, Monday (1) to 0... for European/Spanish alignment
  const adjustedFirstDayIndex = firstDayIndex === 0 ? 6 : firstDayIndex - 1;

  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  // Prev month filler days
  const prevMonthDaysCount = new Date(year, month, 0).getDate();
  const prevMonthDays = [];
  for (let i = adjustedFirstDayIndex - 1; i >= 0; i--) {
    prevMonthDays.push({
      day: prevMonthDaysCount - i,
      isCurrentMonth: false,
      dateStr: '', // disable action
    });
  }

  // Current month days
  const currentMonthDays = [];
  for (let i = 1; i <= totalDaysInMonth; i++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    currentMonthDays.push({
      day: i,
      isCurrentMonth: true,
      dateStr,
    });
  }

  // Next month filler days (to complete the calendar grid)
  const gridCells = [...prevMonthDays, ...currentMonthDays];
  const remainingCells = 42 - gridCells.length; // standard 6-row calendar
  const nextMonthDays = [];
  for (let i = 1; i <= remainingCells; i++) {
    nextMonthDays.push({
      day: i,
      isCurrentMonth: false,
      dateStr: '',
    });
  }

  const allCalendarDays = [...gridCells, ...nextMonthDays];

  // Helper: calculate completion details for a specific day string
  const getDayMetrics = (dateStr: string) => {
    if (!dateStr || habits.length === 0) return { completedCount: 0, percent: 0, sleep: 7.5 };
    let completedCount = 0;
    habits.forEach((h) => {
      if (progress[h.id]?.[dateStr]) {
        completedCount++;
      }
    });
    const percent = Math.round((completedCount / habits.length) * 100);
    const sleep = sleepProgress[dateStr] ?? 7.5;
    return { completedCount, percent, sleep };
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    setSelectedDateStr(`${y}-${m}-${d}`);
  };

  // Human friendly Spanish date for selection panel
  const getSelectedDayTitle = () => {
    if (!selectedDateStr) return '';
    const [y, m, d] = selectedDateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  };

  const selectedMetrics = getDayMetrics(selectedDateStr);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-6" id="calendar-view-container">
      
      {/* 1. LEFT COLUMN: THE MONTHLY INTERACTIVE CALENDAR GRID */}
      <div className="lg:col-span-8 bg-slate-950 border-2 border-slate-700 p-6 rounded-3xl shadow-2xl relative overflow-hidden flex flex-col justify-between">
        <div className="absolute top-0 left-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none" />

        {/* Calendar Header Switchers */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="text-blue-400" size={18} />
            <h3 className="text-lg font-bold font-display text-white">
              Calendario de Hábitos
            </h3>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevMonth}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer active:scale-95"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-extrabold text-white px-2 font-display uppercase tracking-wider min-w-[120px] text-center">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={handleNextMonth}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer active:scale-95"
            >
              <ChevronRight size={16} />
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-all cursor-pointer active:scale-95"
            >
              Hoy
            </button>
          </div>
        </div>

        {/* 7 Days of Week headers */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center">
          {daysOfWeekLabels.map((lbl) => (
            <span key={lbl} className="text-xs font-extrabold text-slate-500 uppercase tracking-widest">
              {lbl}
            </span>
          ))}
        </div>

        {/* The Calendar Days Grid */}
        <div className="grid grid-cols-7 gap-2">
          {allCalendarDays.map((cell, idx) => {
            const isSelected = selectedDateStr === cell.dateStr;
            const metrics = getDayMetrics(cell.dateStr);
            
            // Dynamic classes depending on completion rate
            let colorClass = 'bg-slate-900/40 text-slate-600 border-transparent';
            let glowClass = '';
            
            if (cell.isCurrentMonth && cell.dateStr) {
              if (metrics.percent === 100) {
                colorClass = 'bg-emerald-500/25 border-emerald-500/50 text-emerald-300';
                glowClass = 'shadow-[0_0_8px_rgba(16,185,129,0.2)]';
              } else if (metrics.percent >= 70) {
                colorClass = 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400';
              } else if (metrics.percent >= 40) {
                colorClass = 'bg-blue-500/10 border-blue-500/20 text-blue-400';
              } else if (metrics.percent > 0) {
                colorClass = 'bg-slate-900 border-slate-800 text-slate-300';
              } else {
                colorClass = 'bg-slate-900/60 border-slate-800/60 text-slate-400';
              }
            }

            return (
              <motion.div
                key={idx}
                whileHover={cell.dateStr ? { scale: 1.05, y: -2 } : {}}
                whileTap={cell.dateStr ? { scale: 0.95 } : {}}
                onClick={() => cell.dateStr && setSelectedDateStr(cell.dateStr)}
                className={`h-16 rounded-xl border-2 flex flex-col justify-between p-1.5 transition-all relative ${
                  cell.dateStr ? 'cursor-pointer' : 'opacity-20 pointer-events-none'
                } ${isSelected ? 'border-blue-400 bg-slate-900 scale-105 z-10 shadow-lg ring-2 ring-blue-500/20' : colorClass} ${glowClass}`}
              >
                {/* Day number */}
                <span className={`text-xs font-extrabold ${isSelected ? 'text-white' : ''}`}>
                  {cell.day}
                </span>

                {/* Bottom miniature gauge or metric indicator */}
                {cell.dateStr && habits.length > 0 && (
                  <div className="w-full flex items-center justify-between mt-1">
                    {/* Tiny dots indicator */}
                    <div className="flex gap-0.5 max-w-full overflow-hidden">
                      {habits.slice(0, 4).map((h, hidx) => {
                        const active = !!progress[h.id]?.[cell.dateStr];
                        return (
                          <span
                            key={hidx}
                            className={`w-1 h-1 rounded-full ${
                              active ? 'bg-emerald-400' : 'bg-slate-700'
                            }`}
                          />
                        );
                      })}
                      {habits.length > 4 && (
                        <span className="text-[7px] text-slate-500 leading-none">+</span>
                      )}
                    </div>
                    
                    {/* Completion percentage text */}
                    {metrics.percent > 0 && (
                      <span className="text-[8px] font-black tracking-tighter opacity-80">
                        {metrics.percent}%
                      </span>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-wrap gap-4 items-center justify-center text-[10px] font-bold uppercase tracking-widest text-slate-400">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-md bg-emerald-500/30 border border-emerald-500/50" /> 100% Hecho</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-md bg-emerald-500/10 border border-emerald-500/20" /> Alto (+70%)</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-md bg-blue-500/10 border border-blue-500/20" /> Medio (+40%)</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-md bg-slate-900 border border-slate-800" /> Sin registrar / 0%</span>
        </div>
      </div>

      {/* 2. RIGHT COLUMN: DETAILS AND INTERACTIVE EDITING PANEL FOR THE CHOSEN DAY */}
      <div className="lg:col-span-4 bg-slate-950 border-2 border-slate-700 p-6 rounded-3xl shadow-2xl flex flex-col justify-between relative overflow-hidden" id="day-detail-panel">
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />

        <div>
          {/* Day Title */}
          <div className="border-b border-slate-800 pb-3 mb-4">
            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">
              Hábitos del día seleccionado
            </span>
            <h4 className="text-base font-extrabold text-white font-display mt-1 capitalize">
              {getSelectedDayTitle()}
            </h4>
          </div>

          {/* Quick Metrics of the Selected Day */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-3 text-center">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Porcentaje</span>
              <p className="text-lg font-black font-display text-blue-400 mt-1">
                {selectedMetrics.percent}%
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-800/80 rounded-2xl p-3 text-center">
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Logrados</span>
              <p className="text-lg font-black font-display text-emerald-400 mt-1">
                {selectedMetrics.completedCount} <span className="text-[10px] font-medium text-slate-400">/ {habits.length}</span>
              </p>
            </div>
          </div>

          {/* Interactive list of habits for this day (styled exactly like the Weekly view but directly on the panel) */}
          <div className="space-y-3 mt-4">
            {habits.map((habit) => {
              const checked = !!progress[habit.id]?.[selectedDateStr];
              return (
                <div
                  key={habit.id}
                  onClick={() => onToggleHabit(habit.id, selectedDateStr)}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border-2 cursor-pointer transition-all group ${
                    checked
                      ? 'bg-slate-900/80 border-slate-700/80 shadow-md'
                      : 'bg-slate-950 border-slate-900 hover:border-slate-800'
                  }`}
                >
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

                  <div className="flex items-center gap-2">
                    {/* Pencil / Trash buttons */}
                    <div className="flex items-center gap-1 opacity-70 hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditHabit(habit);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-blue-400 hover:bg-blue-500/15 border border-transparent hover:border-blue-500/25 transition-all cursor-pointer"
                        title="Editar hábito"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteHabit(habit.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/15 border border-transparent hover:border-red-500/25 transition-all cursor-pointer"
                        title="Eliminar hábito"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    <motion.div
                      whileTap={{ scale: 0.85 }}
                      whileHover={{ scale: 1.1 }}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center border-2 transition-all flex-shrink-0 ${
                        checked
                          ? 'bg-emerald-500 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.35)] text-slate-950 font-black'
                          : 'border-slate-600 hover:border-slate-400 bg-slate-900'
                      }`}
                    >
                      {checked && (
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
                </div>
              );
            })}

            {habits.length === 0 && (
              <p className="text-xs text-slate-500 text-center py-6">No hay hábitos disponibles.</p>
            )}
          </div>
        </div>

        {/* Sleep tracker widget for this day */}
        <div className="mt-6 pt-4 border-t border-slate-800/80">
          <div className="flex items-center justify-between bg-slate-900/60 border-2 border-slate-800 rounded-2xl p-3">
            <div className="flex items-center gap-2">
              <Moon size={16} className="text-blue-400" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-white">Horas de Sueño</span>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Registrado</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1">
              <button
                type="button"
                onClick={() => onAdjustSleep(selectedDateStr, -0.5)}
                className="w-5 h-5 text-xs font-black text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                -
              </button>
              <span className="text-xs font-extrabold text-blue-400 px-1 min-w-[24px] text-center">
                {selectedMetrics.sleep}
              </span>
              <button
                type="button"
                onClick={() => onAdjustSleep(selectedDateStr, 0.5)}
                className="w-5 h-5 text-xs font-black text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
