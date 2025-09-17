import { useState, useEffect, useCallback } from 'react';

export interface SoundOption {
  id: string;
  name: string;
  description: string;
  audioData: string; // Base64 encoded audio data
  category: 'click' | 'notification' | 'success' | 'error';
}

export interface SoundSettings {
  enabled: boolean;
  volume: number; // 0-100
  selectedClickSound: string;
  selectedNotificationSound: string;
  selectedSuccessSound: string;
  selectedErrorSound: string;
}

// Pre-defined sound options
const SOUND_OPTIONS: SoundOption[] = [
  // Click Sounds
  {
    id: 'click-soft',
    name: 'Soft Click',
    description: 'Gentle, subtle click sound',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'click'
  },
  {
    id: 'click-glass',
    name: 'Glassy Click',
    description: 'Crystal clear glass-like sound',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'click'
  },
  {
    id: 'click-mechanical',
    name: 'Mechanical Click',
    description: 'Sharp, mechanical click',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'click'
  },
  {
    id: 'click-bubble',
    name: 'Bubble Click',
    description: 'Playful bubble pop sound',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'click'
  },
  {
    id: 'click-wood',
    name: 'Wood Click',
    description: 'Warm, wooden tap sound',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'click'
  },
  {
    id: 'click-metal',
    name: 'Metal Click',
    description: 'Sharp, metallic click',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'click'
  },
  
  // Notification Sounds
  {
    id: 'notification-bell',
    name: 'Bell Notification',
    description: 'Classic bell sound',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'notification'
  },
  {
    id: 'notification-chime',
    name: 'Chime Notification',
    description: 'Gentle chime sound',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'notification'
  },
  
  // Success Sounds
  {
    id: 'success-chime',
    name: 'Success Chime',
    description: 'Positive, uplifting sound',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'success'
  },
  {
    id: 'success-ding',
    name: 'Success Ding',
    description: 'Short, satisfying ding',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'success'
  },
  
  // Error Sounds
  {
    id: 'error-buzz',
    name: 'Error Buzz',
    description: 'Warning buzz sound',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'error'
  },
  {
    id: 'error-beep',
    name: 'Error Beep',
    description: 'Sharp error beep',
    audioData: 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBz2O0fPTgjMGHm7A7+OZURE=', // Placeholder
    category: 'error'
  }
];

const DEFAULT_SETTINGS: SoundSettings = {
  enabled: true,
  volume: 50,
  selectedClickSound: 'click-soft',
  selectedNotificationSound: 'notification-bell',
  selectedSuccessSound: 'success-chime',
  selectedErrorSound: 'error-buzz'
};

export function useSoundSystem() {
  const [settings, setSettings] = useState<SoundSettings>(DEFAULT_SETTINGS);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('soundSettings');
    if (savedSettings) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(savedSettings) });
      } catch (error) {
        console.error('Error loading sound settings:', error);
      }
    }

    // Initialize audio context
    if (typeof window !== 'undefined' && 'AudioContext' in window) {
      setAudioContext(new AudioContext());
    }
  }, []);

  const saveSettings = useCallback((newSettings: Partial<SoundSettings>) => {
    const updatedSettings = { ...settings, ...newSettings };
    setSettings(updatedSettings);
    localStorage.setItem('soundSettings', JSON.stringify(updatedSettings));
  }, [settings]);

  const playSound = useCallback(async (soundId: string) => {
    if (!settings.enabled || !audioContext) return;

    const sound = SOUND_OPTIONS.find(s => s.id === soundId);
    if (!sound) return;

    try {
      // Create audio element
      const audio = new Audio(sound.audioData);
      audio.volume = settings.volume / 100;
      
      // Play sound
      await audio.play();
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  }, [settings, audioContext]);

  const playClickSound = useCallback(() => {
    playSound(settings.selectedClickSound);
  }, [playSound, settings.selectedClickSound]);

  const playNotificationSound = useCallback(() => {
    playSound(settings.selectedNotificationSound);
  }, [playSound, settings.selectedNotificationSound]);

  const playSuccessSound = useCallback(() => {
    playSound(settings.selectedSuccessSound);
  }, [playSound, settings.selectedSuccessSound]);

  const playErrorSound = useCallback(() => {
    playSound(settings.selectedErrorSound);
  }, [playSound, settings.selectedErrorSound]);

  const updateVolume = useCallback((volume: number) => {
    saveSettings({ volume: Math.max(0, Math.min(100, volume)) });
  }, [saveSettings]);

  const toggleSound = useCallback(() => {
    saveSettings({ enabled: !settings.enabled });
  }, [settings.enabled, saveSettings]);

  const updateSoundSelection = useCallback((category: keyof SoundSettings, soundId: string) => {
    if (category.startsWith('selected')) {
      saveSettings({ [category]: soundId });
    }
  }, [saveSettings]);

  const getSoundsByCategory = useCallback((category: string) => {
    return SOUND_OPTIONS.filter(sound => sound.category === category);
  }, []);

  const testSound = useCallback((soundId: string) => {
    playSound(soundId);
  }, [playSound]);

  return {
    settings,
    soundOptions: SOUND_OPTIONS,
    playClickSound,
    playNotificationSound,
    playSuccessSound,
    playErrorSound,
    updateVolume,
    toggleSound,
    updateSoundSelection,
    getSoundsByCategory,
    testSound,
    saveSettings
  };
}
