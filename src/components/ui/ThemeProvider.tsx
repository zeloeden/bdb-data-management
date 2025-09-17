import { createContext, useContext, useEffect, useState } from 'react';

export interface Theme {
  id: string;
  name: string;
  description: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
  };
  cssVars: Record<string, string>;
}

export const themes: Theme[] = [
  {
    id: 'default',
    name: 'Default Light',
    description: 'Clean and professional light theme',
    colors: {
      primary: '#3b82f6',
      secondary: '#64748b',
      accent: '#8b5cf6',
      background: '#ffffff',
      surface: '#f8fafc',
      text: '#1e293b',
      textSecondary: '#64748b'
    },
    cssVars: {
      '--background': '0 0% 100%',
      '--foreground': '222.2 84% 4.9%',
      '--primary': '221.2 83.2% 53.3%',
      '--primary-foreground': '210 40% 98%',
      '--secondary': '210 40% 96%',
      '--secondary-foreground': '222.2 84% 4.9%',
      '--accent': '210 40% 96%',
      '--accent-foreground': '222.2 84% 4.9%',
    }
  },
  {
    id: 'dark',
    name: 'Dark Mode',
    description: 'Easy on the eyes dark theme',
    colors: {
      primary: '#60a5fa',
      secondary: '#94a3b8',
      accent: '#a78bfa',
      background: '#0f172a',
      surface: '#1e293b',
      text: '#f1f5f9',
      textSecondary: '#94a3b8'
    },
    cssVars: {
      '--background': '222.2 84% 4.9%',
      '--foreground': '210 40% 98%',
      '--primary': '217.2 91.2% 59.8%',
      '--primary-foreground': '222.2 84% 4.9%',
      '--secondary': '217.2 32.6% 17.5%',
      '--secondary-foreground': '210 40% 98%',
      '--accent': '217.2 32.6% 17.5%',
      '--accent-foreground': '210 40% 98%',
    }
  },
  {
    id: 'ocean',
    name: 'Ocean Breeze',
    description: 'Calming blue and teal theme',
    colors: {
      primary: '#0ea5e9',
      secondary: '#06b6d4',
      accent: '#8b5cf6',
      background: '#f0f9ff',
      surface: '#e0f2fe',
      text: '#0c4a6e',
      textSecondary: '#0369a1'
    },
    cssVars: {
      '--background': '204 100% 97%',
      '--foreground': '200 96% 22%',
      '--primary': '199 89% 48%',
      '--primary-foreground': '210 40% 98%',
      '--secondary': '187 85% 53%',
      '--secondary-foreground': '200 96% 22%',
      '--accent': '262 83% 58%',
      '--accent-foreground': '210 40% 98%',
    }
  },
  {
    id: 'forest',
    name: 'Forest Green',
    description: 'Natural green theme inspired by nature',
    colors: {
      primary: '#059669',
      secondary: '#10b981',
      accent: '#f59e0b',
      background: '#f0fdf4',
      surface: '#dcfce7',
      text: '#064e3b',
      textSecondary: '#047857'
    },
    cssVars: {
      '--background': '120 60% 97%',
      '--foreground': '160 84% 15%',
      '--primary': '160 84% 39%',
      '--primary-foreground': '120 60% 97%',
      '--secondary': '160 84% 39%',
      '--secondary-foreground': '160 84% 15%',
      '--accent': '38 92% 50%',
      '--accent-foreground': '160 84% 15%',
    }
  },
  {
    id: 'sunset',
    name: 'Sunset Orange',
    description: 'Warm orange and red gradient theme',
    colors: {
      primary: '#ea580c',
      secondary: '#f97316',
      accent: '#ec4899',
      background: '#fff7ed',
      surface: '#fed7aa',
      text: '#9a3412',
      textSecondary: '#c2410c'
    },
    cssVars: {
      '--background': '33 100% 96%',
      '--foreground': '20 83% 29%',
      '--primary': '20 91% 48%',
      '--primary-foreground': '33 100% 96%',
      '--secondary': '25 95% 53%',
      '--secondary-foreground': '20 83% 29%',
      '--accent': '330 81% 60%',
      '--accent-foreground': '33 100% 96%',
    }
  },
  {
    id: 'purple',
    name: 'Royal Purple',
    description: 'Elegant purple theme with luxury feel',
    colors: {
      primary: '#7c3aed',
      secondary: '#a855f7',
      accent: '#ec4899',
      background: '#faf5ff',
      surface: '#f3e8ff',
      text: '#581c87',
      textSecondary: '#7c2d92'
    },
    cssVars: {
      '--background': '270 100% 98%',
      '--foreground': '270 91% 26%',
      '--primary': '262 83% 58%',
      '--primary-foreground': '270 100% 98%',
      '--secondary': '269 91% 66%',
      '--secondary-foreground': '270 91% 26%',
      '--accent': '330 81% 60%',
      '--accent-foreground': '270 100% 98%',
    }
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk Neon',
    description: 'Futuristic neon theme with electric colors',
    colors: {
      primary: '#06ffa5',
      secondary: '#ff006e',
      accent: '#ffbe0b',
      background: '#0a0a0a',
      surface: '#1a1a1a',
      text: '#ffffff',
      textSecondary: '#a0a0a0'
    },
    cssVars: {
      '--background': '0 0% 4%',
      '--foreground': '0 0% 100%',
      '--primary': '160 100% 52%',
      '--primary-foreground': '0 0% 4%',
      '--secondary': '330 100% 50%',
      '--secondary-foreground': '0 0% 100%',
      '--accent': '45 100% 52%',
      '--accent-foreground': '0 0% 4%',
    }
  }
];

interface ThemeContextType {
  currentTheme: Theme;
  setTheme: (themeId: string) => void;
  availableThemes: Theme[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<Theme>(themes[0]);

  useEffect(() => {
    // Load saved theme
    const savedTheme = localStorage.getItem('selectedTheme');
    if (savedTheme) {
      const theme = themes.find(t => t.id === savedTheme);
      if (theme) {
        setCurrentTheme(theme);
        applyTheme(theme);
      }
    }
  }, []);

  const applyTheme = (theme: Theme) => {
    const root = document.documentElement;
    
    // Apply CSS variables
    Object.entries(theme.cssVars).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    // Apply theme class
    root.className = root.className.replace(/theme-\w+/g, '');
    root.classList.add(`theme-${theme.id}`);
  };

  const setTheme = (themeId: string) => {
    const theme = themes.find(t => t.id === themeId);
    if (theme) {
      setCurrentTheme(theme);
      applyTheme(theme);
      localStorage.setItem('selectedTheme', themeId);
    }
  };

  return (
    <ThemeContext.Provider value={{
      currentTheme,
      setTheme,
      availableThemes: themes
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
