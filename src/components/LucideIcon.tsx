import React from 'react';
import {
  BookOpen,
  Clock,
  Dumbbell,
  Brain,
  Snowflake,
  Calendar,
  Briefcase,
  PenTool,
  GraduationCap,
  Footprints,
  Heart,
  Coffee,
  Droplet,
  Smile,
  Target,
  Flame,
  Plus,
  Trash2,
  Settings,
  RefreshCw,
  Check,
  CheckSquare,
  Square,
  Moon,
  Sun,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Info,
  Lock,
  Unlock,
  LogOut,
  AlertCircle,
  Sparkles,
  Award
} from 'lucide-react';

const iconsMap: Record<string, React.ComponentType<any>> = {
  BookOpen,
  Clock,
  Dumbbell,
  Brain,
  Snowflake,
  Calendar,
  Briefcase,
  PenTool,
  GraduationCap,
  Footprints,
  Heart,
  Coffee,
  Droplet,
  Smile,
  Target,
  Flame,
  Plus,
  Trash2,
  Settings,
  RefreshCw,
  Check,
  CheckSquare,
  Square,
  Moon,
  Sun,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Info,
  Lock,
  Unlock,
  LogOut,
  AlertCircle,
  Sparkles,
  Award
};

interface LucideIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: number;
  className?: string;
}

export default function LucideIcon({ name, size = 18, className, ...props }: LucideIconProps) {
  const IconComponent = iconsMap[name] || HelpCircleFallback;
  return <IconComponent size={size} className={className} {...props} />;
}

// Fallback if icon not found
function HelpCircleFallback({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}
