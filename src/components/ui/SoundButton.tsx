import { forwardRef } from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface SoundButtonProps extends ButtonProps {
  soundType?: 'click' | 'submit' | 'success' | 'error' | 'notification';
  playSound?: boolean;
}

const SoundButton = forwardRef<HTMLButtonElement, SoundButtonProps>(
  ({ soundType = 'click', playSound = true, onClick, children, ...props }, ref) => {
    const { 
      playButtonClick, 
      playFormSubmit, 
      playSuccess, 
      playError, 
      playNotification 
    } = useSoundEffects();

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (playSound) {
        switch (soundType) {
          case 'click':
            playButtonClick();
            break;
          case 'submit':
            playFormSubmit();
            break;
          case 'success':
            playSuccess();
            break;
          case 'error':
            playError();
            break;
          case 'notification':
            playNotification();
            break;
        }
      }
      
      if (onClick) {
        onClick(e);
      }
    };

    return (
      <Button ref={ref} onClick={handleClick} {...props}>
        {children}
      </Button>
    );
  }
);

SoundButton.displayName = 'SoundButton';

export default SoundButton;
