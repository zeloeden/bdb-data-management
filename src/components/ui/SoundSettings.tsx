import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useSoundSystem } from '@/hooks/useSoundSystem';
import { toast } from 'sonner';
import { 
  Volume2, 
  VolumeX, 
  Play, 
  Settings, 
  Zap,
  CheckCircle,
  AlertCircle,
  Bell,
  Music
} from 'lucide-react';

export default function SoundSettings() {
  const {
    settings,
    soundOptions,
    playClickSound,
    playNotificationSound,
    playSuccessSound,
    playErrorSound,
    updateVolume,
    toggleSound,
    updateSoundSelection,
    getSoundsByCategory,
    testSound
  } = useSoundSystem();

  const [testingSound, setTestingSound] = useState<string | null>(null);

  const handleTestSound = async (soundId: string) => {
    setTestingSound(soundId);
    try {
      await testSound(soundId);
      toast.success('Sound played!');
    } catch (error) {
      toast.error('Failed to play sound');
    } finally {
      setTimeout(() => setTestingSound(null), 1000);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    updateVolume(value[0]);
  };

  const handleSoundSelection = (category: keyof typeof settings, soundId: string) => {
    updateSoundSelection(category, soundId);
    toast.success('Sound updated!');
  };

  const playAllSounds = () => {
    playClickSound();
    setTimeout(() => playNotificationSound(), 200);
    setTimeout(() => playSuccessSound(), 400);
    setTimeout(() => playErrorSound(), 600);
  };

  const SoundCategory = ({ 
    title, 
    description, 
    category, 
    currentSound, 
    onSoundChange 
  }: {
    title: string;
    description: string;
    category: string;
    currentSound: string;
    onSoundChange: (soundId: string) => void;
  }) => {
    const sounds = getSoundsByCategory(category);
    const currentSoundData = sounds.find(s => s.id === currentSound);

    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {category === 'click' && <Zap className="h-5 w-5" />}
            {category === 'notification' && <Bell className="h-5 w-5" />}
            {category === 'success' && <CheckCircle className="h-5 w-5" />}
            {category === 'error' && <AlertCircle className="h-5 w-5" />}
            {title}
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Current Sound</Label>
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {currentSoundData?.name || 'Unknown'}
              </Badge>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleTestSound(currentSound)}
                disabled={testingSound === currentSound}
              >
                <Play className="h-4 w-4 mr-1" />
                {testingSound === currentSound ? 'Playing...' : 'Test'}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Select Sound</Label>
            <Select value={currentSound} onValueChange={onSoundChange}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a sound" />
              </SelectTrigger>
              <SelectContent>
                {sounds.map((sound) => (
                  <SelectItem key={sound.id} value={sound.id}>
                    <div className="flex items-center gap-2">
                      <span>{sound.name}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTestSound(sound.id);
                        }}
                        disabled={testingSound === sound.id}
                        className="h-6 w-6 p-0"
                      >
                        <Play className="h-3 w-3" />
                      </Button>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Music className="h-5 w-5" />
            Sound Settings
          </CardTitle>
          <CardDescription>
            Customize click sounds, notifications, and audio feedback
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Master Controls */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Enable Sounds</Label>
                <p className="text-sm text-gray-500">
                  Turn all sounds on or off
                </p>
              </div>
              <Switch
                checked={settings.enabled}
                onCheckedChange={toggleSound}
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-base font-medium">Master Volume</Label>
                <div className="flex items-center gap-2">
                  {settings.enabled ? (
                    <Volume2 className="h-4 w-4" />
                  ) : (
                    <VolumeX className="h-4 w-4" />
                  )}
                  <span className="text-sm font-medium">{settings.volume}%</span>
                </div>
              </div>
              <Slider
                value={[settings.volume]}
                onValueChange={handleVolumeChange}
                max={100}
                min={0}
                step={1}
                disabled={!settings.enabled}
                className="w-full"
              />
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={playAllSounds}
                disabled={!settings.enabled}
              >
                <Play className="h-4 w-4 mr-2" />
                Test All Sounds
              </Button>
            </div>
          </div>

          <Separator />

          {/* Sound Categories */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Sound Categories</h3>
            
            <SoundCategory
              title="Click Sounds"
              description="Sounds played when clicking buttons and interactive elements"
              category="click"
              currentSound={settings.selectedClickSound}
              onSoundChange={(soundId) => handleSoundSelection('selectedClickSound', soundId)}
            />

            <SoundCategory
              title="Notification Sounds"
              description="Sounds for notifications and alerts"
              category="notification"
              currentSound={settings.selectedNotificationSound}
              onSoundChange={(soundId) => handleSoundSelection('selectedNotificationSound', soundId)}
            />

            <SoundCategory
              title="Success Sounds"
              description="Sounds for successful actions and confirmations"
              category="success"
              currentSound={settings.selectedSuccessSound}
              onSoundChange={(soundId) => handleSoundSelection('selectedSuccessSound', soundId)}
            />

            <SoundCategory
              title="Error Sounds"
              description="Sounds for errors and warnings"
              category="error"
              currentSound={settings.selectedErrorSound}
              onSoundChange={(soundId) => handleSoundSelection('selectedErrorSound', soundId)}
            />
          </div>

          <Alert>
            <Settings className="h-4 w-4" />
            <AlertDescription>
              Sound settings are saved automatically and will persist across sessions. 
              All sounds are designed to be subtle and non-intrusive.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
