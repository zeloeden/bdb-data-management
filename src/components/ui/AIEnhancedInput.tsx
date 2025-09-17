import { useState, forwardRef } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { AIFieldSuggestion } from '@/components/ai/AIAssistant';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AIEnhancedInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  aiType?: 'username' | 'password' | 'email' | 'text';
  onAISuggestion?: (value: string) => void;
  showAI?: boolean;
}

const AIEnhancedInput = forwardRef<HTMLInputElement, AIEnhancedInputProps>(
  ({ className, aiType = 'text', onAISuggestion, showAI = true, ...props }, ref) => {
    const [value, setValue] = useState(props.value || '');
    const [showAISuggestions, setShowAISuggestions] = useState(false);

    const handleAISuggestion = (suggestion: string) => {
      setValue(suggestion);
      onAISuggestion?.(suggestion);
      
      // Trigger onChange if provided
      if (props.onChange) {
        const event = {
          target: { value: suggestion }
        } as React.ChangeEvent<HTMLInputElement>;
        props.onChange(event);
      }
    };

    return (
      <div className="relative">
        <Input
          {...props}
          ref={ref}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            props.onChange?.(e);
          }}
          className={cn(className, showAI && "pr-10")}
        />
        
        {showAI && (
          <>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowAISuggestions(true)}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 p-0 opacity-60 hover:opacity-100 transition-opacity"
              title="AI Suggestions"
            >
              <Sparkles className="h-3 w-3 text-blue-500" />
            </Button>

            {showAISuggestions && (
              <AIFieldSuggestion
                fieldType={aiType}
                onSuggestion={(suggestion) => {
                  handleAISuggestion(suggestion);
                  setShowAISuggestions(false);
                }}
              />
            )}
          </>
        )}
      </div>
    );
  }
);

AIEnhancedInput.displayName = 'AIEnhancedInput';

export { AIEnhancedInput };
