import { Habit } from '../types';

export const DEFAULT_HABITS: Habit[] = [
  { id: 'lectura', name: 'Lectura', iconName: 'BookOpen', category: 'Mental' },
  { id: 'despertar', name: 'Despertarse 6:00 AM', iconName: 'Clock', category: 'Rutina' },
  { id: 'ejercicio', name: 'Ejercicio', iconName: 'Dumbbell', category: 'Cuerpo' },
  { id: 'meditacion', name: 'Meditación', iconName: 'Brain', category: 'Mental' },
  { id: 'ducha', name: 'Ducha fría', iconName: 'Snowflake', category: 'Cuerpo' },
  { id: 'planificacion', name: 'Planificación diaria', iconName: 'Calendar', category: 'Productividad' },
  { id: 'proyecto', name: 'Proyecto personal', iconName: 'Briefcase', category: 'Productividad' },
  { id: 'journaling', name: 'Journaling', iconName: 'PenTool', category: 'Mental' },
  { id: 'aprendizaje', name: 'Aprendizaje', iconName: 'GraduationCap', category: 'Mental' },
  { id: 'pasos', name: '10.000 pasos', iconName: 'Footprints', category: 'Cuerpo' },
];

export const AVAILABLE_ICONS = [
  { name: 'BookOpen', label: 'Libro' },
  { name: 'Clock', label: 'Reloj' },
  { name: 'Dumbbell', label: 'Pesa' },
  { name: 'Brain', label: 'Cerebro' },
  { name: 'Snowflake', label: 'Copo de nieve' },
  { name: 'Calendar', label: 'Calendario' },
  { name: 'Briefcase', label: 'Portafolios' },
  { name: 'PenTool', label: 'Pluma' },
  { name: 'GraduationCap', label: 'Birrete' },
  { name: 'Footprints', label: 'Huellas' },
  { name: 'Heart', label: 'Corazón' },
  { name: 'Coffee', label: 'Café' },
  { name: 'Droplet', label: 'Agua' },
  { name: 'Smile', label: 'Sonrisa' },
  { name: 'Target', label: 'Blanco' },
  { name: 'Flame', label: 'Fuego' }
];
