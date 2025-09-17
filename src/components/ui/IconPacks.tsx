import { 
  Database, 
  Globe, 
  Mail, 
  Cloud, 
  Smartphone, 
  FileText, 
  Globe2, 
  BarChart3,
  Shield,
  Key,
  Zap,
  Star,
  Heart,
  Sparkles,
  Gem,
  Crown,
  Flame,
  Palette,
  Camera,
  Music,
  Coffee,
  Rocket,
  Target,
  Award,
  Gift,
  Diamond,
  Hexagon,
  Square,
  Circle,
  Triangle,
  User,
  Bot,
  Fingerprint,
  Building
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface IconPack {
  id: string;
  name: string;
  description: string;
  creator: string;
  style: 'glass' | '3d' | 'flat' | 'gradient' | 'neon';
  icons: Record<string, {
    icon: any;
    gradient: string;
    className?: string;
  }>;
}

export const iconPacks: IconPack[] = [
  {
    id: 'glassmorphism',
    name: '3D Glass Icon Set',
    description: 'Premium glassmorphism icons with depth and transparency',
    creator: 'Valeria Seraya Style',
    style: 'glass',
    icons: {
      'general-ledger': {
        icon: BarChart3,
        gradient: 'bg-gradient-to-br from-blue-100/80 to-cyan-100/80 backdrop-blur-sm',
        className: 'text-blue-600 shadow-lg border border-blue-200/50'
      },
      'wordpress': {
        icon: Globe,
        gradient: 'bg-gradient-to-br from-indigo-100/80 to-purple-100/80 backdrop-blur-sm',
        className: 'text-indigo-600 shadow-lg border border-indigo-200/50'
      },
      'google-accounts': {
        icon: Mail,
        gradient: 'bg-gradient-to-br from-red-100/80 to-pink-100/80 backdrop-blur-sm',
        className: 'text-red-600 shadow-lg border border-red-200/50'
      },
      'icloud': {
        icon: Cloud,
        gradient: 'bg-gradient-to-br from-sky-100/80 to-blue-100/80 backdrop-blur-sm',
        className: 'text-sky-600 shadow-lg border border-sky-200/50'
      },
      'mobile-phones': {
        icon: Smartphone,
        gradient: 'bg-gradient-to-br from-green-100/80 to-emerald-100/80 backdrop-blur-sm',
        className: 'text-green-600 shadow-lg border border-green-200/50'
      },
      'notes': {
        icon: FileText,
        gradient: 'bg-gradient-to-br from-yellow-100/80 to-orange-100/80 backdrop-blur-sm',
        className: 'text-yellow-600 shadow-lg border border-yellow-200/50'
      },
      'domains': {
        icon: Globe2,
        gradient: 'bg-gradient-to-br from-violet-100/80 to-purple-100/80 backdrop-blur-sm',
        className: 'text-violet-600 shadow-lg border border-violet-200/50'
      },
      'emails': {
        icon: Mail,
        gradient: 'bg-gradient-to-br from-pink-100/80 to-rose-100/80 backdrop-blur-sm',
        className: 'text-pink-600 shadow-lg border border-pink-200/50'
      },
      'chatgpt': {
        icon: Bot,
        gradient: 'bg-gradient-to-br from-emerald-100/80 to-teal-100/80 backdrop-blur-sm',
        className: 'text-emerald-600 shadow-lg border border-emerald-200/50'
      },
      'fingerprint-data': {
        icon: Fingerprint,
        gradient: 'bg-gradient-to-br from-amber-100/80 to-yellow-100/80 backdrop-blur-sm',
        className: 'text-amber-600 shadow-lg border border-amber-200/50'
      },
      'microsoft-accounts': {
        icon: Building,
        gradient: 'bg-gradient-to-br from-blue-100/80 to-indigo-100/80 backdrop-blur-sm',
        className: 'text-blue-600 shadow-lg border border-blue-200/50'
      },
      'social-media': {
        icon: Heart,
        gradient: 'bg-gradient-to-br from-pink-100/80 to-purple-100/80 backdrop-blur-sm',
        className: 'text-pink-600 shadow-lg border border-pink-200/50'
      },
      'users-database': {
        icon: User,
        gradient: 'bg-gradient-to-br from-gray-100/80 to-slate-100/80 backdrop-blur-sm',
        className: 'text-gray-600 shadow-lg border border-gray-200/50'
      }
    }
  },
  {
    id: 'ice-tee',
    name: 'Ice Tee Icons',
    description: 'Cool crystalline icons with frosted glass effect',
    creator: 'Evgenii Obukhov Style',
    style: 'glass',
    icons: {
      'general-ledger': {
        icon: Diamond,
        gradient: 'bg-gradient-to-br from-slate-100/90 to-gray-100/90',
        className: 'text-slate-700 shadow-xl border border-slate-300/60'
      },
      'wordpress': {
        icon: Hexagon,
        gradient: 'bg-gradient-to-br from-blue-50/90 to-indigo-50/90',
        className: 'text-blue-700 shadow-xl border border-blue-300/60'
      },
      'google-accounts': {
        icon: Square,
        gradient: 'bg-gradient-to-br from-red-50/90 to-pink-50/90',
        className: 'text-red-700 shadow-xl border border-red-300/60'
      },
      'icloud': {
        icon: Circle,
        gradient: 'bg-gradient-to-br from-cyan-50/90 to-sky-50/90',
        className: 'text-cyan-700 shadow-xl border border-cyan-300/60'
      },
      'mobile-phones': {
        icon: Triangle,
        gradient: 'bg-gradient-to-br from-green-50/90 to-emerald-50/90',
        className: 'text-green-700 shadow-xl border border-green-300/60'
      },
      'notes': {
        icon: Star,
        gradient: 'bg-gradient-to-br from-yellow-50/90 to-amber-50/90',
        className: 'text-yellow-700 shadow-xl border border-yellow-300/60'
      },
      'domains': {
        icon: Crown,
        gradient: 'bg-gradient-to-br from-purple-50/90 to-violet-50/90',
        className: 'text-purple-700 shadow-xl border border-purple-300/60'
      },
      'emails': {
        icon: Heart,
        gradient: 'bg-gradient-to-br from-rose-50/90 to-pink-50/90',
        className: 'text-rose-700 shadow-xl border border-rose-300/60'
      },
      'chatgpt': {
        icon: Gem,
        gradient: 'bg-gradient-to-br from-emerald-50/90 to-teal-50/90',
        className: 'text-emerald-700 shadow-xl border border-emerald-300/60'
      },
      'fingerprint-data': {
        icon: Diamond,
        gradient: 'bg-gradient-to-br from-amber-50/90 to-yellow-50/90',
        className: 'text-amber-700 shadow-xl border border-amber-300/60'
      },
      'microsoft-accounts': {
        icon: Hexagon,
        gradient: 'bg-gradient-to-br from-indigo-50/90 to-blue-50/90',
        className: 'text-indigo-700 shadow-xl border border-indigo-300/60'
      },
      'social-media': {
        icon: Star,
        gradient: 'bg-gradient-to-br from-pink-50/90 to-purple-50/90',
        className: 'text-pink-700 shadow-xl border border-pink-300/60'
      },
      'users-database': {
        icon: Circle,
        gradient: 'bg-gradient-to-br from-gray-50/90 to-slate-50/90',
        className: 'text-gray-700 shadow-xl border border-gray-300/60'
      }
    }
  },
  {
    id: 'neon-glow',
    name: 'Neon Glow Pack',
    description: 'Vibrant neon icons with electric glow effects',
    creator: 'Cyber Aesthetic',
    style: 'neon',
    icons: {
      'general-ledger': {
        icon: Zap,
        gradient: 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20',
        className: 'text-cyan-400 shadow-cyan-500/50 shadow-lg border border-cyan-400/30 glow-cyan'
      },
      'wordpress': {
        icon: Rocket,
        gradient: 'bg-gradient-to-br from-purple-500/20 to-indigo-500/20',
        className: 'text-purple-400 shadow-purple-500/50 shadow-lg border border-purple-400/30'
      },
      'google-accounts': {
        icon: Flame,
        gradient: 'bg-gradient-to-br from-red-500/20 to-pink-500/20',
        className: 'text-red-400 shadow-red-500/50 shadow-lg border border-red-400/30'
      },
      'icloud': {
        icon: Sparkles,
        gradient: 'bg-gradient-to-br from-sky-500/20 to-cyan-500/20',
        className: 'text-sky-400 shadow-sky-500/50 shadow-lg border border-sky-400/30'
      },
      'mobile-phones': {
        icon: Target,
        gradient: 'bg-gradient-to-br from-green-500/20 to-emerald-500/20',
        className: 'text-green-400 shadow-green-500/50 shadow-lg border border-green-400/30'
      },
      'notes': {
        icon: Coffee,
        gradient: 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20',
        className: 'text-yellow-400 shadow-yellow-500/50 shadow-lg border border-yellow-400/30'
      },
      'domains': {
        icon: Award,
        gradient: 'bg-gradient-to-br from-violet-500/20 to-purple-500/20',
        className: 'text-violet-400 shadow-violet-500/50 shadow-lg border border-violet-400/30'
      },
      'emails': {
        icon: Music,
        gradient: 'bg-gradient-to-br from-pink-500/20 to-rose-500/20',
        className: 'text-pink-400 shadow-pink-500/50 shadow-lg border border-pink-400/30'
      },
      'chatgpt': {
        icon: Bot,
        gradient: 'bg-gradient-to-br from-emerald-500/20 to-teal-500/20',
        className: 'text-emerald-400 shadow-emerald-500/50 shadow-lg border border-emerald-400/30'
      },
      'fingerprint-data': {
        icon: Fingerprint,
        gradient: 'bg-gradient-to-br from-amber-500/20 to-yellow-500/20',
        className: 'text-amber-400 shadow-amber-500/50 shadow-lg border border-amber-400/30'
      },
      'microsoft-accounts': {
        icon: Building,
        gradient: 'bg-gradient-to-br from-indigo-500/20 to-blue-500/20',
        className: 'text-indigo-400 shadow-indigo-500/50 shadow-lg border border-indigo-400/30'
      },
      'social-media': {
        icon: Heart,
        gradient: 'bg-gradient-to-br from-rose-500/20 to-pink-500/20',
        className: 'text-rose-400 shadow-rose-500/50 shadow-lg border border-rose-400/30'
      },
      'users-database': {
        icon: User,
        gradient: 'bg-gradient-to-br from-slate-500/20 to-gray-500/20',
        className: 'text-slate-400 shadow-slate-500/50 shadow-lg border border-slate-400/30'
      }
    }
  },
  {
    id: 'gradient-modern',
    name: 'Modern Gradients',
    description: 'Contemporary gradient icons with smooth transitions',
    creator: 'Modern UI Studio',
    style: 'gradient',
    icons: {
      'general-ledger': {
        icon: BarChart3,
        gradient: 'bg-gradient-to-br from-blue-400 to-cyan-500',
        className: 'text-white shadow-lg'
      },
      'wordpress': {
        icon: Globe,
        gradient: 'bg-gradient-to-br from-indigo-400 to-purple-500',
        className: 'text-white shadow-lg'
      },
      'google-accounts': {
        icon: Mail,
        gradient: 'bg-gradient-to-br from-red-400 to-pink-500',
        className: 'text-white shadow-lg'
      },
      'icloud': {
        icon: Cloud,
        gradient: 'bg-gradient-to-br from-sky-400 to-blue-500',
        className: 'text-white shadow-lg'
      },
      'mobile-phones': {
        icon: Smartphone,
        gradient: 'bg-gradient-to-br from-green-400 to-emerald-500',
        className: 'text-white shadow-lg'
      },
      'notes': {
        icon: FileText,
        gradient: 'bg-gradient-to-br from-yellow-400 to-orange-500',
        className: 'text-white shadow-lg'
      },
      'domains': {
        icon: Globe2,
        gradient: 'bg-gradient-to-br from-violet-400 to-purple-500',
        className: 'text-white shadow-lg'
      },
      'emails': {
        icon: Mail,
        gradient: 'bg-gradient-to-br from-pink-400 to-rose-500',
        className: 'text-white shadow-lg'
      },
      'chatgpt': {
        icon: Bot,
        gradient: 'bg-gradient-to-br from-emerald-400 to-teal-500',
        className: 'text-white shadow-lg'
      },
      'fingerprint-data': {
        icon: Fingerprint,
        gradient: 'bg-gradient-to-br from-amber-400 to-orange-500',
        className: 'text-white shadow-lg'
      },
      'microsoft-accounts': {
        icon: Building,
        gradient: 'bg-gradient-to-br from-indigo-400 to-blue-500',
        className: 'text-white shadow-lg'
      },
      'social-media': {
        icon: Heart,
        gradient: 'bg-gradient-to-br from-rose-400 to-pink-500',
        className: 'text-white shadow-lg'
      },
      'users-database': {
        icon: User,
        gradient: 'bg-gradient-to-br from-slate-400 to-gray-500',
        className: 'text-white shadow-lg'
      }
    }
  },
  {
    id: 'flat-minimal',
    name: 'Flat & Minimal',
    description: 'Clean flat design with subtle shadows',
    creator: 'Minimalist Design Co',
    style: 'flat',
    icons: {
      'general-ledger': {
        icon: BarChart3,
        gradient: 'bg-blue-500',
        className: 'text-white shadow-sm'
      },
      'wordpress': {
        icon: Globe,
        gradient: 'bg-indigo-500',
        className: 'text-white shadow-sm'
      },
      'google-accounts': {
        icon: Mail,
        gradient: 'bg-red-500',
        className: 'text-white shadow-sm'
      },
      'icloud': {
        icon: Cloud,
        gradient: 'bg-sky-500',
        className: 'text-white shadow-sm'
      },
      'mobile-phones': {
        icon: Smartphone,
        gradient: 'bg-green-500',
        className: 'text-white shadow-sm'
      },
      'notes': {
        icon: FileText,
        gradient: 'bg-yellow-500',
        className: 'text-white shadow-sm'
      },
      'domains': {
        icon: Globe2,
        gradient: 'bg-violet-500',
        className: 'text-white shadow-sm'
      },
      'emails': {
        icon: Mail,
        gradient: 'bg-pink-500',
        className: 'text-white shadow-sm'
      },
      'chatgpt': {
        icon: Bot,
        gradient: 'bg-emerald-500',
        className: 'text-white shadow-sm'
      },
      'fingerprint-data': {
        icon: Fingerprint,
        gradient: 'bg-amber-500',
        className: 'text-white shadow-sm'
      },
      'microsoft-accounts': {
        icon: Building,
        gradient: 'bg-indigo-500',
        className: 'text-white shadow-sm'
      },
      'social-media': {
        icon: Heart,
        gradient: 'bg-rose-500',
        className: 'text-white shadow-sm'
      },
      'users-database': {
        icon: User,
        gradient: 'bg-slate-500',
        className: 'text-white shadow-sm'
      }
    }
  }
];

interface IconPackIconProps {
  sectionKey: string;
  packId: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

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

export function IconPackIcon({ sectionKey, packId, size = 'md', className }: IconPackIconProps) {
  const pack = iconPacks.find(p => p.id === packId);
  const iconConfig = pack?.icons[sectionKey];
  
  if (!iconConfig) {
    // Fallback to default icon
    const DefaultIcon = Database;
    return (
      <div className={cn(
        'bg-gray-100 text-gray-600',
        sizeClasses[size],
        className
      )}>
        <DefaultIcon className={iconSizes[size]} />
      </div>
    );
  }

  const { icon: Icon, gradient, className: iconClassName } = iconConfig;

  return (
    <div className={cn(
      gradient,
      iconClassName,
      sizeClasses[size],
      'transition-all duration-200 hover:scale-105',
      className
    )}>
      <Icon className={iconSizes[size]} />
    </div>
  );
}

export function getIconPackIcon(sectionName: string, packId: string = 'glassmorphism') {
  const sectionKey = sectionName.toLowerCase().replace(/\s+/g, '-');
  const pack = iconPacks.find(p => p.id === packId);
  return pack?.icons[sectionKey] || pack?.icons['general-ledger'];
}
