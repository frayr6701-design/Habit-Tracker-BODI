import React from 'react';
import { motion } from 'motion/react';
import { Award, CheckCircle, Sparkles } from 'lucide-react';

interface WeeklyCircularProgressProps {
  completedCount: number;
  totalCount: number;
}

export default function WeeklyCircularProgress({
  completedCount,
  totalCount,
}: WeeklyCircularProgressProps) {
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  
  // SVG Ring calculation
  const radius = 64;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center p-6 w-full bg-slate-950/65 border-2 border-slate-700/60 rounded-3xl glow-blue shadow-2xl relative overflow-hidden">
      {/* Background radial gradient accent */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
      
      <div className="relative flex items-center justify-center" id="circular-progress-container">
        {/* Glow behind the ring */}
        <div className="absolute inset-4 rounded-full bg-blue-500/15 blur-2xl animate-pulse" />

        {/* Circular Progress Ring */}
        <svg className="w-44 h-44 transform -rotate-90">
          <defs>
            <linearGradient id="blueGlow" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#06b6d4" />
            </linearGradient>
          </defs>
          {/* Base outer circle track */}
          <circle
            cx="88"
            cy="88"
            r={radius}
            className="stroke-slate-900"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Subtle inner track line */}
          <circle
            cx="88"
            cy="88"
            r={radius - 6}
            className="stroke-slate-950"
            strokeWidth={2}
            fill="transparent"
          />
          {/* Animated Progress circle */}
          <motion.circle
            cx="88"
            cy="88"
            r={radius}
            stroke="url(#blueGlow)"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
            strokeLinecap="round"
          />
        </svg>

        {/* Central Text Panel with elegant fonts */}
        <div className="absolute flex flex-col items-center justify-center text-center">
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            key={percentage}
            transition={{ type: 'spring', stiffness: 120 }}
            className="text-4xl font-extrabold font-display tracking-tight text-white drop-shadow-[0_2px_10px_rgba(59,130,246,0.5)]"
          >
            {percentage}%
          </motion.span>
          <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mt-1">
            Completado
          </span>
        </div>
      </div>

      {/* Progress Meta Information */}
      <div className="mt-5 text-center z-10">
        <p className="text-sm text-slate-300 flex items-center gap-1.5 justify-center">
          <CheckCircle size={14} className="text-emerald-400" />
          <span className="font-extrabold text-white text-base">{completedCount}</span> de{' '}
          <span className="font-extrabold text-slate-400 text-sm">{totalCount}</span> logrados
        </p>
        
        {percentage >= 100 ? (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 rounded-full bg-emerald-500/15 border-2 border-emerald-500/35 text-xs text-emerald-300 font-extrabold animate-pulse shadow-lg"
          >
            <Sparkles size={12} className="text-amber-400" /> ¡Semana perfecta!
          </motion.div>
        ) : (
          <p className="text-xs text-slate-500 mt-1.5 font-medium">
            ¡Vas por buen camino, sigue así!
          </p>
        )}
      </div>
    </div>
  );
}

