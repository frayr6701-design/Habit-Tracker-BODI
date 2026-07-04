import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AVAILABLE_ICONS } from '../data/defaultHabits';
import LucideIcon from './LucideIcon';
import { Plus, X, Sparkles } from 'lucide-react';
import { Habit } from '../types';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddHabit: (habit: Omit<Habit, 'id'>) => void;
  onEditHabit?: (habit: Habit) => void;
  editHabit?: Habit | null;
}

export default function AddHabitModal({ isOpen, onClose, onAddHabit, onEditHabit, editHabit }: AddHabitModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('General');
  const [iconName, setIconName] = useState('Target');
  const [error, setError] = useState('');

  const categories = ['Mental', 'Cuerpo', 'Productividad', 'Rutina', 'General'];

  const isEditing = !!editHabit;

  // Sync state with editHabit when modal opens or editHabit changes
  React.useEffect(() => {
    if (isOpen) {
      if (editHabit) {
        setName(editHabit.name);
        setCategory(editHabit.category || 'General');
        setIconName(editHabit.iconName);
      } else {
        setName('');
        setCategory('General');
        setIconName('Target');
      }
      setError('');
    }
  }, [isOpen, editHabit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Por favor, escribe el nombre del hábito.');
      return;
    }
    
    if (isEditing && editHabit && onEditHabit) {
      onEditHabit({
        ...editHabit,
        name: name.trim(),
        category,
        iconName,
      });
    } else {
      onAddHabit({
        name: name.trim(),
        category,
        iconName,
        isCustom: true,
      });
    }
    
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop with motion */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 15 }}
            className="relative w-full max-w-lg glass-panel rounded-2xl border border-slate-800 p-6 overflow-hidden shadow-2xl z-10"
            id="add-habit-modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="text-blue-400" size={18} />
                <h3 className="text-lg font-bold font-display text-white">
                  {isEditing ? 'Editar Hábito' : 'Añadir Nuevo Hábito'}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
                id="close-modal-btn"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {/* Habit Name input */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Nombre del hábito
                </label>
                <input
                  type="text"
                  placeholder="Ej. Leer 15 páginas, Beber 2L agua"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  className="w-full bg-slate-900/60 border border-slate-800 focus:border-blue-500 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition-all"
                  maxLength={50}
                  autoFocus
                />
                {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
              </div>

              {/* Category selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Categoría
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        category === cat
                          ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                          : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Icon grid selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Icono visual
                </label>
                <div className="grid grid-cols-8 gap-2 p-3 bg-slate-900/40 border border-slate-800/80 rounded-xl max-h-36 overflow-y-auto">
                  {AVAILABLE_ICONS.map((ico) => (
                    <button
                      key={ico.name}
                      type="button"
                      onClick={() => setIconName(ico.name)}
                      title={ico.label}
                      className={`p-2.5 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                        iconName === ico.name
                          ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50 scale-105'
                          : 'bg-transparent text-slate-400 hover:text-white border border-transparent hover:bg-slate-800'
                      }`}
                    >
                      <LucideIcon name={ico.name} size={18} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Actions footer */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white bg-transparent hover:bg-slate-800 rounded-xl transition-all"
                  id="cancel-modal-btn"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4.5 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all inline-flex items-center gap-1.5 shadow-lg shadow-blue-600/10 active:scale-95 cursor-pointer"
                  id="submit-modal-btn"
                >
                  {isEditing ? (
                    <span className="flex items-center gap-1.5">
                      Guardar Cambios
                    </span>
                  ) : (
                    <>
                      <Plus size={16} />
                      Crear Hábito
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
