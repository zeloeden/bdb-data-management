import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useSimpleAuth } from '@/hooks/useSimpleAuth';
import { supabase, supabaseHelpers } from '@/lib/supabase';
import { iconPacks, IconPackIcon } from '@/components/ui/IconPacks';
import { useTheme } from '@/components/ui/ThemeProvider';
import ProfilePicture from '@/components/ui/ProfilePicture';
import UserPermissions from '@/components/users/UserPermissions';
import DynamicIconManager from '@/components/ui/DynamicIconManager';
import SoundSettings from '@/components/ui/SoundSettings';
import { 
  ArrowLeft, 
  Plus, 
  Save, 
  Trash2, 
  Settings as SettingsIcon, 
  Palette, 
  Database, 
  User,
  Monitor,
  Sun,
  Moon,
  Sparkles,
  Zap,
  Crown,
  Star,
  Gem,
  Upload,
  Bot
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface CustomSection {
  name: string;
  icon: string;
  description: string;
  fields: Array<{
    name: string;
    type: 'text' | 'email' | 'password' | 'url' | 'number' | 'textarea' | 'date';
    required: boolean;
    placeholder: string;
  }>;
}

interface UserSettings {
  theme: 'light' | 'dark' | 'auto';
  iconPack: string;
  compactMode: boolean;
  showSlogans: boolean;
}

const fieldTypes = [
  { value: 'text', label: 'Text' },
  { value: 'email', label: 'Email' },
  { value: 'password', label: 'Password' },
  { value: 'url', label: 'URL' },
  { value: 'number', label: 'Number' },
  { value: 'textarea', label: 'Long Text' },
  { value: 'date', label: 'Date' }
];

// Themes are now imported from ThemeProvider

export default function Settings() {
  const { user } = useSimpleAuth();
  const { currentTheme, setTheme, availableThemes } = useTheme();
  const navigate = useNavigate();
  
  const [sections, setSections] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<UserSettings>({
    theme: 'light',
    iconPack: 'glassmorphism',
    compactMode: false,
    showSlogans: true
  });

  // Custom section form
  const [newSection, setNewSection] = useState<CustomSection>({
    name: '',
    icon: '🔧',
    description: '',
    fields: []
  });

  const [newField, setNewField] = useState({
    name: '',
    type: 'text' as const,
    required: false,
    placeholder: ''
  });

  useEffect(() => {
    loadSections();
    loadUserSettings();
  }, []);

  const loadSections = async () => {
    try {
      const data = await supabaseHelpers.getSections();
      setSections(data || []);
    } catch (error) {
      console.error('Error loading sections:', error);
    }
  };

  const loadUserSettings = () => {
    // Load from localStorage for now
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  };

  const saveUserSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    localStorage.setItem('userSettings', JSON.stringify(newSettings));
    toast.success('Settings saved!');
  };

  const addFieldToSection = () => {
    if (!newField.name || !newField.placeholder) {
      toast.error('Please fill in field name and placeholder');
      return;
    }

    setNewSection(prev => ({
      ...prev,
      fields: [...prev.fields, { ...newField }]
    }));

    setNewField({
      name: '',
      type: 'text',
      required: false,
      placeholder: ''
    });
  };

  const removeFieldFromSection = (index: number) => {
    setNewSection(prev => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== index)
    }));
  };

  const createCustomSection = async () => {
    if (!newSection.name || !newSection.description) {
      toast.error('Please fill in section name and description');
      return;
    }

    if (newSection.fields.length === 0) {
      toast.error('Please add at least one field');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabaseHelpers.createSection({
        name: newSection.name,
        icon: newSection.icon,
        description: newSection.description,
        fields: newSection.fields
      });

      if (error) throw error;

      toast.success('Custom section created!');
      setNewSection({
        name: '',
        icon: '🔧',
        description: '',
        fields: []
      });
      loadSections();
    } catch (error) {
      console.error('Error creating section:', error);
      toast.error('Failed to create section');
    } finally {
      setLoading(false);
    }
  };

  const deleteSection = async (sectionId: string, sectionName: string) => {
    if (!confirm(`Are you sure you want to delete the "${sectionName}" section? This will also delete all records in this section.`)) {
      return;
    }

    try {
      await supabaseHelpers.deleteSection(sectionId);
      toast.success('Section deleted');
      loadSections();
    } catch (error) {
      console.error('Error deleting section:', error);
      toast.error('Failed to delete section');
    }
  };

  // Export all user data
  const exportAllData = async () => {
    try {
      const exportData = {
        user: user,
        sections: sections,
        records: {},
        files: await supabaseHelpers.getUserFiles(),
        exportDate: new Date().toISOString(),
        version: '1.0.0'
      };

      // Get records for each section
      for (const section of sections) {
        const records = await supabaseHelpers.getSectionRecords(section.id);
        exportData.records[section.name] = records;
      }

      return exportData;
    } catch (error) {
      console.error('Export error:', error);
      throw error;
    }
  };

  // Download JSON data
  const downloadJSON = (data: any, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Handle data import
  const handleDataImport = async (event: any) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const importData = JSON.parse(text);
      
      if (!importData.sections || !importData.records) {
        toast.error('Invalid backup file format');
        return;
      }

      // Import sections first
      for (const section of importData.sections) {
        try {
          await supabaseHelpers.createSection({
            name: section.name + ' (Imported)',
            icon: section.icon,
            description: section.description + ' (Imported from backup)',
            fields: section.fields
          });
        } catch (err) {
          console.warn('Section import warning:', err);
        }
      }

      toast.success('Data imported successfully!');
      loadSections();
    } catch (error) {
      console.error('Import error:', error);
      toast.error('Import failed - invalid file format');
    }
  };

  // Clear all user data
  const clearAllUserData = async () => {
    try {
      // Delete all user's records
      const { error: recordsError } = await supabase
        .from('account_records')
        .delete()
        .eq('created_by', user?.id);

      if (recordsError) throw recordsError;

      // Delete all user's files
      const { error: filesError } = await supabase
        .from('files')
        .delete()
        .eq('uploaded_by', user?.id);

      if (filesError) throw filesError;

      toast.success('All your data has been cleared');
    } catch (error) {
      console.error('Clear data error:', error);
      toast.error('Failed to clear data');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card>
          <CardContent className="p-8 text-center">
            <SettingsIcon className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Please log in to access settings.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto py-8 px-4 max-w-6xl">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 bg-white shadow-sm hover:shadow-md transition-shadow"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl">
            <SettingsIcon className="h-8 w-8 text-purple-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Customize your experience and manage your data</p>
          </div>
        </div>

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="ai-assistant">AI Assistant</TabsTrigger>
            <TabsTrigger value="sections">Sections</TabsTrigger>
            <TabsTrigger value="permissions">Permissions</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Profile Settings
                </CardTitle>
                <CardDescription>
                  Update your profile picture and personal information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col items-center space-y-4">
                  <ProfilePicture 
                    user={user} 
                    size="xl" 
                    showUpload={true}
                    showSlogan={true}
                    onImageUpdate={(url) => {
                      toast.success('Profile picture updated!');
                    }}
                  />
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input value={user.email} disabled className="bg-gray-50" />
                  </div>
                  <div>
                    <Label htmlFor="role">Role</Label>
                    <Input value={user.role} disabled className="bg-gray-50" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Appearance Tab */}
          <TabsContent value="appearance">
            <div className="space-y-6">
              {/* Theme Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Theme Selection
                  </CardTitle>
                  <CardDescription>
                    Choose your preferred color scheme
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {availableThemes.map((theme) => (
                      <div
                        key={theme.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                          currentTheme.id === theme.id 
                            ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setTheme(theme.id)}
                      >
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold">{theme.name}</h3>
                            {currentTheme.id === theme.id && (
                              <Badge className="bg-blue-500">Active</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{theme.description}</p>
                          
                          {/* Theme Color Preview */}
                          <div className="flex gap-2">
                            <div 
                              className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: theme.colors.primary }}
                            />
                            <div 
                              className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: theme.colors.secondary }}
                            />
                            <div 
                              className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: theme.colors.accent }}
                            />
                            <div 
                              className="w-6 h-6 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: theme.colors.background }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Icon Pack Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    Icon Pack Selection
                  </CardTitle>
                  <CardDescription>
                    Choose from professional icon packs to customize your interface
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {iconPacks.map((pack) => (
                      <div
                        key={pack.id}
                        className={`p-4 border rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                          settings.iconPack === pack.id 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => saveUserSettings({ ...settings, iconPack: pack.id })}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-lg">{pack.name}</h3>
                              <Badge variant="outline" className="text-xs">
                                {pack.style}
                              </Badge>
                            </div>
                            <p className="text-gray-600 mb-2">{pack.description}</p>
                            <p className="text-sm text-gray-500">by {pack.creator}</p>
                          </div>
                          
                          {/* Icon Preview */}
                          <div className="flex gap-2">
                            {Object.keys(pack.icons).slice(0, 4).map((sectionKey) => (
                              <IconPackIcon
                                key={sectionKey}
                                sectionKey={sectionKey}
                                packId={pack.id}
                                size="sm"
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Display Options */}
              <Card>
                <CardHeader>
                  <CardTitle>Display Options</CardTitle>
                  <CardDescription>
                    Customize how information is displayed
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="compact-mode">Compact Mode</Label>
                      <p className="text-sm text-gray-500">Show more content in less space</p>
                    </div>
                    <Switch
                      id="compact-mode"
                      checked={settings.compactMode}
                      onCheckedChange={(checked) => 
                        saveUserSettings({ ...settings, compactMode: checked })
                      }
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <Label htmlFor="show-slogans">Show Role Slogans</Label>
                      <p className="text-sm text-gray-500">Display witty slogans based on user roles</p>
                    </div>
                    <Switch
                      id="show-slogans"
                      checked={settings.showSlogans}
                      onCheckedChange={(checked) => 
                        saveUserSettings({ ...settings, showSlogans: checked })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Sound Settings */}
              <SoundSettings />
            </div>
          </TabsContent>

          {/* AI Assistant Tab */}
          <TabsContent value="ai-assistant">
            <div className="space-y-6">
              {/* AI Assistant Name */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    AI Assistant Name
                  </CardTitle>
                  <CardDescription>
                    Customize your AI assistant's name and identity
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="assistant-name">Assistant Name</Label>
                      <div className="flex gap-2">
                        <Input
                          id="assistant-name"
                          defaultValue="BDB"
                          placeholder="Enter AI assistant name"
                          className="flex-1"
                        />
                        <Button 
                          onClick={() => {
                            const nameInput = document.getElementById('assistant-name') as HTMLInputElement;
                            const newName = nameInput?.value || 'BDB';
                            localStorage.setItem('aiAssistantName', newName);
                            toast.success(`AI Assistant name changed to ${newName}!`);
                          }}
                        >
                          Save
                        </Button>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">
                        Default: BDB (you can change this to anything you like)
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Avatar Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bot className="h-5 w-5" />
                    AI Assistant Avatar Collection
                  </CardTitle>
                  <CardDescription>
                    Choose from our premium avatar collection including anime characters
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Professional Avatars */}
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-medium mb-3 text-blue-700">👔 Professional & Business</h4>
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
                        {[
                          { id: 'bdb-default', name: 'BDB Assistant', image: 'https://i.pravatar.cc/150?img=1', personality: 'Professional' },
                          { id: 'business-woman', name: 'Business Pro', image: 'https://i.pravatar.cc/150?img=2', personality: 'Efficient' },
                          { id: 'tech-guy', name: 'Tech Expert', image: 'https://i.pravatar.cc/150?img=3', personality: 'Technical' },
                          { id: 'assistant-pro', name: 'Digital Helper', image: '👨‍💻', personality: 'Helpful' }
                        ].map((avatar) => (
                          <div
                            key={avatar.id}
                            className="p-3 border rounded-lg cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105 text-center"
                            onClick={() => {
                              localStorage.setItem('aiAvatar', avatar.id);
                              toast.success(`Avatar changed to ${avatar.name}!`);
                            }}
                          >
                            {avatar.image.startsWith('http') ? (
                              <img src={avatar.image} alt={avatar.name} className="w-12 h-12 rounded-full mx-auto mb-2" />
                            ) : (
                              <div className="text-3xl mb-2">{avatar.image}</div>
                            )}
                            <h3 className="font-medium text-xs">{avatar.name}</h3>
                            <p className="text-xs text-gray-500">{avatar.personality}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Anime Male Characters */}
                    <div>
                      <h4 className="font-medium mb-3 text-purple-700">🎌 Anime Boys Collection</h4>
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
                        {[
                          { id: 'anime-boy-1', name: 'Kai Takeshi', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face', personality: 'Cool & Confident' },
                          { id: 'anime-boy-2', name: 'Ryuu Nakamura', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face', personality: 'Mysterious' },
                          { id: 'anime-boy-3', name: 'Akira Sato', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face', personality: 'Intelligent' },
                          { id: 'anime-boy-4', name: 'Hiro Yamada', image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face', personality: 'Energetic' }
                        ].map((avatar) => (
                          <div
                            key={avatar.id}
                            className="p-3 border rounded-lg cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105 text-center"
                            onClick={() => {
                              localStorage.setItem('aiAvatar', avatar.id);
                              toast.success(`Avatar changed to ${avatar.name}!`);
                            }}
                          >
                            <img src={avatar.image} alt={avatar.name} className="w-12 h-12 rounded-full mx-auto mb-2 object-cover" />
                            <h3 className="font-medium text-xs">{avatar.name}</h3>
                            <p className="text-xs text-gray-500">{avatar.personality}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Anime Female Characters */}
                    <div>
                      <h4 className="font-medium mb-3 text-pink-700">🌸 Anime Girls Collection</h4>
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
                        {[
                          { id: 'anime-girl-1', name: 'Sakura Miyuki', image: 'https://images.unsplash.com/photo-1494790108755-2616c17e8d6a?w=150&h=150&fit=crop&crop=face', personality: 'Cheerful & Sweet' },
                          { id: 'anime-girl-2', name: 'Yuki Tanaka', image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face', personality: 'Elegant & Wise' },
                          { id: 'anime-girl-3', name: 'Rei Ayanami', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face', personality: 'Mysterious' },
                          { id: 'anime-girl-4', name: 'Luna Starlight', image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face', personality: 'Magical' }
                        ].map((avatar) => (
                          <div
                            key={avatar.id}
                            className="p-3 border rounded-lg cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105 text-center"
                            onClick={() => {
                              localStorage.setItem('aiAvatar', avatar.id);
                              toast.success(`Avatar changed to ${avatar.name}!`);
                            }}
                          >
                            <img src={avatar.image} alt={avatar.name} className="w-12 h-12 rounded-full mx-auto mb-2 object-cover" />
                            <h3 className="font-medium text-xs">{avatar.name}</h3>
                            <p className="text-xs text-gray-500">{avatar.personality}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Fantasy & Gaming */}
                    <div>
                      <h4 className="font-medium mb-3 text-green-700">🎮 Fantasy & Gaming</h4>
                      <div className="grid grid-cols-3 md:grid-cols-4 gap-4">
                        {[
                          { id: 'cyber-punk', name: 'Neon Hacker', image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=150&h=150&fit=crop&crop=face', personality: 'Edgy & Cool' },
                          { id: 'space-girl', name: 'Cosmic Explorer', image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face', personality: 'Adventurous' },
                          { id: 'wizard-girl', name: 'Magic Scholar', image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&h=150&fit=crop&crop=face', personality: 'Wise & Mystical' },
                          { id: 'robot', name: 'AI Core', image: '🤖', personality: 'Technical' }
                        ].map((avatar) => (
                          <div
                            key={avatar.id}
                            className="p-3 border rounded-lg cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105 text-center"
                            onClick={() => {
                              localStorage.setItem('aiAvatar', avatar.id);
                              toast.success(`Avatar changed to ${avatar.name}!`);
                            }}
                          >
                            {avatar.image.startsWith('http') ? (
                              <img src={avatar.image} alt={avatar.name} className="w-12 h-12 rounded-full mx-auto mb-2 object-cover" />
                            ) : (
                              <div className="text-3xl mb-2">{avatar.image}</div>
                            )}
                            <h3 className="font-medium text-xs">{avatar.name}</h3>
                            <p className="text-xs text-gray-500">{avatar.personality}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  
                  <Separator className="my-6" />
                  
                  {/* Custom Avatar Upload */}
                  <div className="space-y-4">
                    <h4 className="font-medium">📷 Custom Avatar Upload</h4>
                    <div className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center">
                      <input
                        type="file"
                        id="avatar-upload"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 2 * 1024 * 1024) {
                              toast.error('File too large. Please choose an image under 2MB.');
                              return;
                            }
                            
                            // Convert to base64 for local storage
                            const reader = new FileReader();
                            reader.onload = (e) => {
                              const imageUrl = e.target?.result as string;
                              localStorage.setItem('customAvatarUrl', imageUrl);
                              localStorage.setItem('aiAvatar', 'custom');
                              toast.success('Custom avatar uploaded successfully!');
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <Button 
                        variant="outline" 
                        onClick={() => document.getElementById('avatar-upload')?.click()}
                        className="flex items-center gap-2"
                      >
                        <Upload className="h-4 w-4" />
                        Upload Your Own Avatar
                      </Button>
                      <p className="text-sm text-gray-500 mt-2">
                        PNG, JPG, GIF supported • Max 2MB • Will be your BDB assistant's face
                      </p>
                    </div>
                  </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Features */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    AI Features & Capabilities
                  </CardTitle>
                  <CardDescription>
                    Configure your AI assistant's abilities and behavior
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-medium">Automatic Suggestions</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Password Generation</Label>
                            <p className="text-sm text-gray-500">AI suggests secure passwords</p>
                          </div>
                          <Switch defaultChecked />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Username Suggestions</Label>
                            <p className="text-sm text-gray-500">AI suggests creative usernames</p>
                          </div>
                          <Switch defaultChecked />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Smart Data Entry</Label>
                            <p className="text-sm text-gray-500">AI helps complete forms</p>
                          </div>
                          <Switch defaultChecked />
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-medium">Assistant Behavior</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Voice Responses</Label>
                            <p className="text-sm text-gray-500">AI speaks responses aloud</p>
                          </div>
                          <Switch />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Proactive Help</Label>
                            <p className="text-sm text-gray-500">AI offers help automatically</p>
                          </div>
                          <Switch defaultChecked />
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Task Automation</Label>
                            <p className="text-sm text-gray-500">AI performs tasks from natural language</p>
                          </div>
                          <Switch defaultChecked />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <Alert>
                    <Bot className="h-4 w-4" />
                    <AlertDescription>
                      Your AI assistant learns from your usage patterns to provide better suggestions over time. 
                      All processing is done locally for privacy.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              {/* AI Commands */}
              <Card>
                <CardHeader>
                  <CardTitle>AI Commands & Examples</CardTitle>
                  <CardDescription>
                    Examples of what you can ask your AI assistant
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <h4 className="font-medium text-green-700">✅ Password & Security</h4>
                      <div className="space-y-2 text-sm">
                        <div className="p-2 bg-gray-50 rounded">
                          "Generate a secure password"
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          "Suggest usernames for my account"
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          "Create a strong password for WordPress"
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <h4 className="font-medium text-blue-700">✅ Data Management</h4>
                      <div className="space-y-2 text-sm">
                        <div className="p-2 bg-gray-50 rounded">
                          "Create a section for streaming services"
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          "Organize my data by category"
                        </div>
                        <div className="p-2 bg-gray-50 rounded">
                          "Show me data insights"
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Sections Tab */}
          <TabsContent value="sections">
            <div className="space-y-6">
              {/* Create New Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Create Custom Section
                  </CardTitle>
                  <CardDescription>
                    Add a new data section with custom fields
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="section-name">Section Name</Label>
                      <Input
                        id="section-name"
                        value={newSection.name}
                        onChange={(e) => setNewSection(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="e.g., Social Media Accounts"
                      />
                    </div>
                    <div>
                      <Label htmlFor="section-icon">Icon (Emoji)</Label>
                      <Input
                        id="section-icon"
                        value={newSection.icon}
                        onChange={(e) => setNewSection(prev => ({ ...prev, icon: e.target.value }))}
                        placeholder="🔧"
                        maxLength={2}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="section-description">Description</Label>
                    <Textarea
                      id="section-description"
                      value={newSection.description}
                      onChange={(e) => setNewSection(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Describe what this section is for..."
                    />
                  </div>

                  <Separator />

                  {/* Add Fields */}
                  <div>
                    <h4 className="font-medium mb-3">Section Fields</h4>
                    
                    {newSection.fields.length > 0 && (
                      <div className="space-y-2 mb-4">
                        {newSection.fields.map((field, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div>
                              <span className="font-medium">{field.name}</span>
                              <Badge variant="outline" className="ml-2 text-xs">
                                {field.type}
                              </Badge>
                              {field.required && (
                                <Badge variant="destructive" className="ml-1 text-xs">
                                  Required
                                </Badge>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFieldFromSection(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <Input
                          placeholder="Field name"
                          value={newField.name}
                          onChange={(e) => setNewField(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Select
                          value={newField.type}
                          onValueChange={(value: any) => setNewField(prev => ({ ...prev, type: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {fieldTypes.map(type => (
                              <SelectItem key={type.value} value={type.value}>
                                {type.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Input
                          placeholder="Placeholder text"
                          value={newField.placeholder}
                          onChange={(e) => setNewField(prev => ({ ...prev, placeholder: e.target.value }))}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={newField.required}
                          onCheckedChange={(checked) => setNewField(prev => ({ ...prev, required: checked }))}
                        />
                        <Label className="text-sm">Required</Label>
                        <Button onClick={addFieldToSection} size="sm">
                          Add Field
                        </Button>
                      </div>
                    </div>
                  </div>

                  <Button 
                    onClick={createCustomSection} 
                    disabled={loading}
                    className="w-full"
                  >
                    {loading ? 'Creating...' : 'Create Section'}
                  </Button>
                </CardContent>
              </Card>

              {/* Existing Sections */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Manage Existing Sections
                  </CardTitle>
                  <CardDescription>
                    View and manage your current data sections
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {sections.map((section) => (
                      <div key={section.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{section.icon}</span>
                          <div>
                            <h3 className="font-medium">{section.name}</h3>
                            <p className="text-sm text-gray-500">{section.description}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            {section.fields?.length || 0} fields
                          </Badge>
                          {!['General Ledger', 'WordPress', 'Google Accounts', 'iCloud', 'Mobile Phones', 'Notes', 'Domains', 'Emails'].includes(section.name) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteSection(section.id, section.name)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Dynamic Icon Management */}
              <DynamicIconManager />
            </div>
          </TabsContent>

          {/* User Permissions Tab */}
          <TabsContent value="permissions">
            <UserPermissions />
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced">
            <div className="space-y-6">
              {/* Data Export/Import */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="h-5 w-5" />
                    Data Management
                  </CardTitle>
                  <CardDescription>
                    Export, import, and backup your data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button 
                      variant="outline" 
                      className="h-20 flex flex-col gap-2"
                      onClick={async () => {
                        try {
                          const allData = await exportAllData();
                          downloadJSON(allData, 'data-backup');
                          toast.success('Data exported successfully!');
                        } catch (error) {
                          toast.error('Export failed');
                        }
                      }}
                    >
                      <Database className="h-6 w-6" />
                      <span className="text-sm">Export All Data</span>
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="h-20 flex flex-col gap-2"
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = '.json';
                        input.onchange = (e) => handleDataImport(e);
                        input.click();
                      }}
                    >
                      <Upload className="h-6 w-6" />
                      <span className="text-sm">Import Data</span>
                    </Button>
                  </div>
                  
                  <Alert>
                    <Zap className="h-4 w-4" />
                    <AlertDescription>
                      Export creates a complete backup of all your sections and records. 
                      Import will merge data with existing records.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>

              {/* System Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Monitor className="h-5 w-5" />
                    System Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-600">Application Version:</span>
                      <span className="ml-2">1.0.0</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Database:</span>
                      <span className="ml-2">Supabase PostgreSQL</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Total Sections:</span>
                      <span className="ml-2">{sections.length}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">User Role:</span>
                      <span className="ml-2 capitalize">{user?.role}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Danger Zone */}
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-red-700 flex items-center gap-2">
                    <Trash2 className="h-5 w-5" />
                    Danger Zone
                  </CardTitle>
                  <CardDescription className="text-red-600">
                    Irreversible actions that affect your data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button 
                    variant="destructive" 
                    onClick={() => {
                      if (confirm('Are you sure you want to clear all your data? This cannot be undone!')) {
                        clearAllUserData();
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All My Data
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
