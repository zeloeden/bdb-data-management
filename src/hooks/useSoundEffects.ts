import { useCallback } from 'react';
import { useSoundSystem } from './useSoundSystem';

export function useSoundEffects() {
  const { 
    playClickSound, 
    playNotificationSound, 
    playSuccessSound, 
    playErrorSound 
  } = useSoundSystem();

  const playButtonClick = useCallback(() => {
    playClickSound();
  }, [playClickSound]);

  const playFormSubmit = useCallback(() => {
    playClickSound();
  }, [playClickSound]);

  const playFileUpload = useCallback(() => {
    playSuccessSound();
  }, [playSuccessSound]);

  const playFileDelete = useCallback(() => {
    playClickSound();
  }, [playClickSound]);

  const playShareCreate = useCallback(() => {
    playSuccessSound();
  }, [playSuccessSound]);

  const playLoginSuccess = useCallback(() => {
    playSuccessSound();
  }, [playSuccessSound]);

  const playLoginError = useCallback(() => {
    playErrorSound();
  }, [playErrorSound]);

  const playNotification = useCallback(() => {
    playNotificationSound();
  }, [playNotificationSound]);

  const playError = useCallback(() => {
    playErrorSound();
  }, [playErrorSound]);

  const playSuccess = useCallback(() => {
    playSuccessSound();
  }, [playSuccessSound]);

  return {
    playButtonClick,
    playFormSubmit,
    playFileUpload,
    playFileDelete,
    playShareCreate,
    playLoginSuccess,
    playLoginError,
    playNotification,
    playError,
    playSuccess
  };
}
