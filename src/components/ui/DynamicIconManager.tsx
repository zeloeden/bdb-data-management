import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDynamicIcons } from '@/hooks/useDynamicIcons';
import { toast } from 'sonner';
import { 
  Palette, 
  RefreshCw, 
  Eye, 
  Save, 
  Undo2, 
  Sparkles,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function DynamicIconManager() {
  const {
    sections,
    currentIconPack,
    loading,
    updateSectionIcons,
    previewIconChange,
    resetToDefaultIcons,
    availableIconPacks
  } = useDynamicIcons();

  const [previewMode, setPreviewMode] = useState(false);
  const [previewPack, setPreviewPack] = useState<string>('');
  const [previewSections, setPreviewSections] = useState<any[]>([]);

  const handleIconPackChange = async (newPack: string) => {
    try {
      await updateSectionIcons(newPack);
      toast.success(`Icons updated to ${newPack} pack!`);
    } catch (error) {
      toast.error('Failed to update icons');
    }
  };

  const handlePreview = (pack: string) => {
    setPreviewMode(true);
    setPreviewPack(pack);
    const preview = previewIconChange(pack);
    setPreviewSections(preview);
  };

  const handleApplyPreview = async () => {
    if (previewPack) {
      await handleIconPackChange(previewPack);
      setPreviewMode(false);
      setPreviewPack('');
      setPreviewSections([]);
    }
  };

  const handleCancelPreview = () => {
    setPreviewMode(false);
    setPreviewPack('');
    setPreviewSections([]);
  };

  const handleReset = async () => {
    try {
      await resetToDefaultIcons();
      toast.success('Icons reset to default!');
    } catch (error) {
      toast.error('Failed to reset icons');
    }
  };

  const displaySections = previewMode ? previewSections : sections;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Dynamic Icon Management
          </CardTitle>
          <CardDescription>
            Change icon packs and automatically update all existing sections
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="change" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="change">Change Icons</TabsTrigger>
              <TabsTrigger value="preview">Preview Changes</TabsTrigger>
            </TabsList>
            
            <TabsContent value="change" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-3">Current Icon Pack: {currentIconPack}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {availableIconPacks.map((pack) => (
                      <Button
                        key={pack}
                        variant={pack === currentIconPack ? "default" : "outline"}
                        onClick={() => handleIconPackChange(pack)}
                        disabled={loading || pack === currentIconPack}
                        className="h-20 flex flex-col gap-2"
                      >
                        <Sparkles className="h-6 w-6" />
                        <span className="text-sm capitalize">{pack}</span>
                        {pack === currentIconPack && (
                          <Badge variant="secondary" className="text-xs">
                            Active
                          </Badge>
                        )}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleReset}
                    disabled={loading || currentIconPack === 'default'}
                  >
                    <Undo2 className="h-4 w-4 mr-2" />
                    Reset to Default
                  </Button>
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Changing icon packs will automatically update all existing sections. 
                    This action cannot be undone easily.
                  </AlertDescription>
                </Alert>
              </div>
            </TabsContent>

            <TabsContent value="preview" className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-3">Preview Icon Changes</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {availableIconPacks.map((pack) => (
                      <Button
                        key={pack}
                        variant="outline"
                        onClick={() => handlePreview(pack)}
                        disabled={loading}
                        className="h-20 flex flex-col gap-2"
                      >
                        <Eye className="h-6 w-6" />
                        <span className="text-sm capitalize">{pack}</span>
                      </Button>
                    ))}
                  </div>
                </div>

                {previewMode && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        Preview: {previewPack}
                      </Badge>
                      <Button
                        size="sm"
                        onClick={handleApplyPreview}
                        disabled={loading}
                      >
                        <Save className="h-4 w-4 mr-2" />
                        Apply Changes
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleCancelPreview}
                      >
                        Cancel
                      </Button>
                    </div>

                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        This is a preview of how your sections will look with the {previewPack} icon pack.
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Current Sections Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            {previewMode ? 'Preview' : 'Current'} Sections
          </CardTitle>
          <CardDescription>
            {previewMode 
              ? `Preview of sections with ${previewPack} icon pack`
              : 'All sections with their current icons'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displaySections.map((section) => (
              <div
                key={section.id}
                className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50"
              >
                <span className="text-2xl">{section.icon}</span>
                <div className="flex-1">
                  <h4 className="font-medium">{section.name}</h4>
                  <p className="text-sm text-gray-500">{section.description}</p>
                </div>
                {previewMode && (
                  <Badge variant="outline" className="text-xs">
                    Preview
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
