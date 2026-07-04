export interface Habit {
  id: string;
  name: string;
  iconName: string; // Lucide icon name, e.g. "BookOpen", "Clock", "Dumbbell"
  category?: string;
  isCustom?: boolean;
}

export type DayOfWeek = 'Lu' | 'Ma' | 'Mi' | 'Ju' | 'Vi' | 'Sa' | 'Do';

export interface DayInfo {
  name: DayOfWeek;
  label: string; // Short name in Spanish
  dateLabel: string; // Day number (e.g. "4", "5")
  fullDate: string; // ISO String or similar
}

// Track completion per habit per day: habitId -> { [dateStr]: boolean }
export interface HabitProgress {
  [habitId: string]: {
    [dateStr: string]: boolean;
  };
}

// Track sleep hours per day: dateStr -> number
export interface SleepProgress {
  [dateStr: string]: number;
}

export interface Week {
  id: string;
  name: string; // e.g., "Semana 1", "Semana del 4 de Jul"
  startDate: string; // ISO Date of the Monday (Lu)
}

export interface GoogleTaskSyncConfig {
  syncEnabled: boolean;
  taskListId?: string;
  habitTaskIdMap?: { [key: string]: string }; // Maps habitId + dateStr -> Google Task Id
}
