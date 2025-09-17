import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface GlassyIconProps {
  icon: LucideIcon;
  className?: string;
  gradient?: 'blue' | 'green' | 'purple' | 'red' | 'yellow' | 'pink' | 'indigo' | 'orange';
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const gradientClasses = {
  blue: 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 border-blue-200',
  green: 'bg-gradient-to-br from-green-100 to-green-200 text-green-600 border-green-200',
  purple: 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600 border-purple-200',
  red: 'bg-gradient-to-br from-red-100 to-red-200 text-red-600 border-red-200',
  yellow: 'bg-gradient-to-br from-yellow-100 to-yellow-200 text-yellow-600 border-yellow-200',
  pink: 'bg-gradient-to-br from-pink-100 to-pink-200 text-pink-600 border-pink-200',
  indigo: 'bg-gradient-to-br from-indigo-100 to-indigo-200 text-indigo-600 border-indigo-200',
  orange: 'bg-gradient-to-br from-orange-100 to-orange-200 text-orange-600 border-orange-200',
};

const sizeClasses = {
  sm: 'p-2 rounded-lg',
  md: 'p-3 rounded-xl',
  lg: 'p-4 rounded-2xl',
  xl: 'p-6 rounded-3xl',
};

const iconSizes = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
  xl: 'h-8 w-8',
};

export default function GlassyIcon({ 
  icon: Icon, 
  className, 
  gradient = 'blue', 
  size = 'md' 
}: GlassyIconProps) {
  return (
    <div className={cn(
      'backdrop-blur-sm border shadow-sm transition-all duration-200 hover:shadow-md hover:scale-105',
      gradientClasses[gradient],
      sizeClasses[size],
      className
    )}>
      <Icon className={iconSizes[size]} />
    </div>
  );
}
