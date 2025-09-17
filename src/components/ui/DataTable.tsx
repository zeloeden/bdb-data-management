import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Plus, Eye, EyeOff } from 'lucide-react';
import { DataSection, AccountRecord, SectionField } from '@/types/database';

interface DataTableProps {
  section: DataSection;
  records: AccountRecord[];
  onAddRecord: (data: Record<string, string | number>) => void;
  onUpdateRecord: (id: string, data: Record<string, string | number>) => void;
  onDeleteRecord: (id: string) => void;
}

export default function DataTable({ 
  section, 
  records, 
  onAddRecord, 
  onUpdateRecord, 
  onDeleteRecord 
}: DataTableProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AccountRecord | null>(null);
  const [formData, setFormData] = useState<Record<string, string | number>>({});
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingRecord) {
      onUpdateRecord(editingRecord.id, formData);
      setEditingRecord(null);
    } else {
      onAddRecord(formData);
      setIsAddDialogOpen(false);
    }
    
    setFormData({});
  };

  const handleEdit = (record: AccountRecord) => {
    setEditingRecord(record);
    setFormData(record.data);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this record?')) {
      onDeleteRecord(id);
    }
  };

  const togglePasswordVisibility = (recordId: string, fieldName: string) => {
    const key = `${recordId}-${fieldName}`;
    setShowPasswords(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const renderFieldValue = (record: AccountRecord, field: SectionField) => {
    const value = record.data[field.name];
    
    if (field.type === 'password') {
      const key = `${record.id}-${field.name}`;
      const isVisible = showPasswords[key];
      
      return (
        <div className="flex items-center space-x-2">
          <span className="font-mono text-sm">
            {isVisible ? value : '••••••••'}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => togglePasswordVisibility(record.id, field.name)}
          >
            {isVisible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          </Button>
        </div>
      );
    }
    
    if (field.type === 'url') {
      return (
        <a 
          href={String(value)} 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline"
        >
          {value}
        </a>
      );
    }
    
    if (field.type === 'textarea') {
      return (
        <div className="max-w-xs">
          <p className="text-sm truncate" title={String(value)}>
            {value}
          </p>
        </div>
      );
    }

    if (field.type === 'date' && value) {
      return (
        <span className="text-sm">
          {new Date(String(value)).toLocaleDateString()}
        </span>
      );
    }
    
    return <span className="text-sm">{value || '-'}</span>;
  };

  const renderFormField = (field: SectionField) => {
    if (field.type === 'textarea') {
      return (
        <Textarea
          id={field.name}
          value={String(formData[field.name] || '')}
          onChange={(e) => setFormData(prev => ({
            ...prev,
            [field.name]: e.target.value
          }))}
          placeholder={field.placeholder}
          required={field.required}
          rows={4}
        />
      );
    }

    if (field.type === 'date') {
      return (
        <Input
          id={field.name}
          type="date"
          value={String(formData[field.name] || '')}
          onChange={(e) => setFormData(prev => ({
            ...prev,
            [field.name]: e.target.value
          }))}
          required={field.required}
        />
      );
    }

    return (
      <Input
        id={field.name}
        type={field.type}
        value={String(formData[field.name] || '')}
        onChange={(e) => setFormData(prev => ({
          ...prev,
          [field.name]: field.type === 'number' ? Number(e.target.value) : e.target.value
        }))}
        placeholder={field.placeholder}
        required={field.required}
      />
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <span className="text-2xl">{section.icon}</span>
              <span>{section.name}</span>
            </CardTitle>
            <CardDescription>{section.description}</CardDescription>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Record
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New {section.name} Record</DialogTitle>
                <DialogDescription>
                  Fill in the information for the new record. All fields are optional unless marked with *.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.fields.map((field) => (
                    <div key={field.name} className="space-y-2">
                      <Label htmlFor={field.name}>
                        {field.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </Label>
                      {renderFormField(field)}
                    </div>
                  ))}
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Add Record</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {records.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <span className="text-6xl mb-4 block">{section.icon}</span>
            <p>No records found. Add your first record to get started.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {section.fields.slice(0, 4).map((field) => (
                    <TableHead key={field.name}>
                      {field.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </TableHead>
                  ))}
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record.id}>
                    {section.fields.slice(0, 4).map((field) => (
                      <TableCell key={field.name}>
                        {renderFieldValue(record, field)}
                      </TableCell>
                    ))}
                    <TableCell>
                      <Badge variant="secondary">
                        {new Date(record.created_at).toLocaleDateString()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(record)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(record.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Edit Dialog */}
        <Dialog open={!!editingRecord} onOpenChange={() => setEditingRecord(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit {section.name} Record</DialogTitle>
              <DialogDescription>
                Update the information for this record. All fields are optional unless marked with *.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {section.fields.map((field) => (
                  <div key={field.name} className="space-y-2">
                    <Label htmlFor={field.name}>
                      {field.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </Label>
                    {renderFormField(field)}
                  </div>
                ))}
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditingRecord(null)}>
                  Cancel
                </Button>
                <Button type="submit">Update Record</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}