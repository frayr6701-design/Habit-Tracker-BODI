import { DayInfo, DayOfWeek } from '../types';

/**
 * Returns the YYYY-MM-DD string for the Monday of the week containing the given date
 */
export function getMonday(d: Date): string {
  const date = new Date(d);
  const day = date.getDay();
  // Adjust so Monday is 0, Sunday is 6
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(date.setDate(diff));
  
  const year = monday.getFullYear();
  const month = String(monday.getMonth() + 1).padStart(2, '0');
  const dateNum = String(monday.getDate()).padStart(2, '0');
  return `${year}-${month}-${dateNum}`;
}

/**
 * Generate 7 days of the week starting from a specific Monday (YYYY-MM-DD)
 */
export function getDaysForWeek(startDateStr: string): DayInfo[] {
  const days: DayInfo[] = [];
  const dayNames: DayOfWeek[] = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];
  const dayLabels = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  
  // Parse YYYY-MM-DD safely without local timezone interference by using noon
  const [year, month, day] = startDateStr.split('-').map(Number);
  const baseDate = new Date(year, month - 1, day, 12, 0, 0);

  for (let i = 0; i < 7; i++) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + i);
    
    const dateNum = String(d.getDate());
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dateStr = String(d.getDate()).padStart(2, '0');
    const fullDate = `${y}-${m}-${dateStr}`;
    
    days.push({
      name: dayNames[i],
      label: dayLabels[i],
      dateLabel: dateNum,
      fullDate
    });
  }
  return days;
}

/**
 * Formats a date string (YYYY-MM-DD) into a nice Spanish display format (e.g., "Lunes, 4 de Julio")
 */
export function formatSpanishDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const d = new Date(year, month - 1, day);
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
  return d.toLocaleDateString('es-ES', options);
}
