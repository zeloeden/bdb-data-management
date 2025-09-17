import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { AIEnhancedInput } from '@/components/ui/AIEnhancedInput';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  X, 
  Bot,
  Sparkles,
  Eye,
  EyeOff
} from 'lucide-react';
import { DataSection, AccountRecord } from '@/types/database';
import { toast } from 'sonner';

interface AIEnhancedDataTableProps {
  section: DataSection;
  records: AccountRecord[];
  onAddRecord: (data: Record<string, string | number>) => void;
  onUpdateRecord: (recordId: string, data: Record<string, string | number>) => void;
  onDeleteRecord: (recordId: string) => void;
}

export default function AIEnhancedDataTable({
  section,
  records,
  onAddRecord,
  onUpdateRecord,
  onDeleteRecord
}: AIEnhancedDataTableProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [aiSuggestionsEnabled, setAiSuggestionsEnabled] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingId) {
      onUpdateRecord(editingId, formData);
      setEditingId(null);
    } else {
      onAddRecord(formData);
      setIsAdding(false);
    }
    
    setFormData({});
    toast.success(`Record ${editingId ? 'updated' : 'added'} successfully!`);
  };

  const handleEdit = (record: AccountRecord) => {
    setEditingId(record.id);
    setFormData(record.data as Record<string, string>);
    setIsAdding(false);
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setFormData({});
  };

  const handleAISuggestion = (fieldName: string, value: string) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
    toast.success('AI suggestion applied!', {
      description: `${fieldName} filled with AI-generated value`
    });
  };

  const getFieldType = (field: any): 'username' | 'password' | 'email' | 'text' => {
    if (field.type === 'password') return 'password';
    if (field.type === 'email') return 'email';
    if (field.name.toLowerCase().includes('username') || field.name.toLowerCase().includes('user')) return 'username';
    return 'text';
  };

  const renderFormField = (field: any) => {
    const fieldType = getFieldType(field);
    const isPassword = field.type === 'password';
    const showPassword = showPasswords[field.name] || false;

    return (
      <div key={field.name} className="space-y-2">
        <Label htmlFor={field.name} className="flex items-center gap-2">
          {field.name.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
          {field.required && <span className="text-red-500">*</span>}
          {aiSuggestionsEnabled && (
            <Badge variant="outline" className="text-xs">
              <Bot className="h-3 w-3 mr-1" />
              AI
            </Badge>
          )}
        </Label>
        
        <div className="relative">
          {field.type === 'textarea' ? (
            <div className="relative">
              <textarea
                id={field.name}
                value={formData[field.name] || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                placeholder={field.placeholder}
required={false}
                className="w-full p-2 border rounded-md resize-none h-24"
              />
              {aiSuggestionsEnabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const suggestions = [
                      'AI-generated content based on field context...',
                      'Smart suggestions for your data entry...',
                      'Contextual help and recommendations...'
                    ];
                    const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
                    handleAISuggestion(field.name, suggestion);
                  }}
                  className="absolute right-2 top-2 h-6 w-6 p-0 opacity-60 hover:opacity-100"
                >
                  <Sparkles className="h-3 w-3 text-blue-500" />
                </Button>
              )}
            </div>
          ) : (
            <div className="relative">
              <AIEnhancedInput
                id={field.name}
                type={isPassword && !showPassword ? 'password' : field.type || 'text'}
                value={formData[field.name] || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                placeholder={field.placeholder}
required={false}
                aiType={fieldType}
                showAI={aiSuggestionsEnabled}
                onAISuggestion={(value) => handleAISuggestion(field.name, value)}
              />
              
              {isPassword && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowPasswords(prev => ({ ...prev, [field.name]: !showPassword }))}
                  className="absolute right-10 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
                >
                  {showPassword ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{section.icon}</span>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">{section.name}</h2>
            <p className="text-gray-600">{section.description}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAiSuggestionsEnabled(!aiSuggestionsEnabled)}
            className={aiSuggestionsEnabled ? 'bg-blue-50 border-blue-200' : ''}
          >
            <Bot className="h-4 w-4 mr-2" />
            AI {aiSuggestionsEnabled ? 'On' : 'Off'}
          </Button>
          
          <Button onClick={() => setIsAdding(true)} disabled={isAdding || editingId}>
            <Plus className="h-4 w-4 mr-2" />
            Add {section.name.includes('s') ? section.name.slice(0, -1) : section.name}
          </Button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(isAdding || editingId) && (
        <Card className="border-blue-200 bg-blue-50/50">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              {editingId ? <Edit className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              {editingId ? 'Edit' : 'Add New'} {section.name.includes('s') ? section.name.slice(0, -1) : section.name}
              {aiSuggestionsEnabled && (
                <Badge className="bg-blue-500">
                  <Bot className="h-3 w-3 mr-1" />
                  AI Enabled
                </Badge>
              )}
            </CardTitle>
            <CardDescription>
              {aiSuggestionsEnabled 
                ? 'Click the ✨ sparkle icon on any field for AI suggestions!'
                : 'Fill in the information below'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields?.map(renderFormField)}
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button type="submit">
                  <Save className="h-4 w-4 mr-2" />
                  {editingId ? 'Update' : 'Save'} Record
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Records List */}
      <div className="space-y-4">
        {records.map((record) => (
          <Card key={record.id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {section.fields?.map((field) => (
                    <div key={field.name}>
                      <Label className="text-xs text-gray-500 uppercase tracking-wide">
                        {field.name.replace(/_/g, ' ')}
                      </Label>
                      <div className="font-medium">
                        {field.type === 'password' ? (
                          <div className="flex items-center gap-2">
                            <span>{showPasswords[record.id] ? record.data[field.name] : '••••••••'}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setShowPasswords(prev => ({ 
                                ...prev, 
                                [record.id]: !prev[record.id] 
                              }))}
                              className="h-6 w-6 p-0"
                            >
                              {showPasswords[record.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </Button>
                          </div>
                        ) : (
                          <span>{record.data[field.name] || 'Not set'}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex gap-2 ml-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(record)}
                    disabled={isAdding || editingId}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this record?')) {
                        onDeleteRecord(record.id);
                      }
                    }}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="mt-3 text-xs text-gray-500">
                Created: {new Date(record.created_at).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}
        
        {records.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <span className="text-6xl mb-4 block">{section.icon}</span>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No {section.name} Yet</h3>
              <p className="text-gray-500 mb-4">
                Start by adding your first {section.name.toLowerCase()} entry.
                {aiSuggestionsEnabled && " The AI assistant can help with suggestions!"}
              </p>
              <Button onClick={() => setIsAdding(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Entry
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
