import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';
import AIEnhancedDataTable from '@/components/ui/AIEnhancedDataTable';
import FileUpload from '@/components/ui/FileUpload';
import FileViewer from '@/components/ui/FileViewer';
import UserManagement from '@/components/users/UserManagement';
import SearchBar from '@/components/ui/SearchBar';
import GeneralLedger from '@/components/overview/GeneralLedger';
import { IconPackIcon } from '@/components/ui/IconPacks';
import { DataSection, AccountRecord, FileRecord } from '@/types/database';
import { SimpleUser, useSimpleAuth } from '@/hooks/useSimpleAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { supabaseHelpers } from '@/lib/supabase';
import { BarChart3, Users, FileText, Database, Plus, Settings, Loader2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import React from 'react';

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sections, setSections] = useState<DataSection[]>([]);
  const [records, setRecords] = useState<Record<string, AccountRecord[]>>({});
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userSettings, setUserSettings] = useState({
    iconPack: 'glassmorphism',
    showSlogans: true
  });
  const [dataLoaded, setDataLoaded] = useState(false);
  
  const { user: currentUser } = useSimpleAuth();
  const { canView, canEdit, canDelete, canManageUsers } = usePermissions(currentUser);
  const navigate = useNavigate();

  // Load user settings
  useEffect(() => {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      const settings = JSON.parse(savedSettings);
      setUserSettings({
        iconPack: settings.iconPack || 'glassmorphism',
        showSlogans: settings.showSlogans !== false
      });
    }
  }, []);

  // Simplified data loading
  useEffect(() => {
    if (!currentUser) {
      setLoading(false);
      return;
    }
    
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load sections quickly
        const sectionsData = await supabaseHelpers.getSections();
        setSections(sectionsData || []);
        
        // Load user files from database
        const userFiles = await supabaseHelpers.getUserFiles(currentUser.id);
        setFiles(userFiles || []);
        
        // Set empty records for now
        setRecords({});
        
        setLoading(false);
        setDataLoaded(true);

      } catch (err) {
        console.error('Error loading data:', err);
        
        // Use default sections if load fails
        setSections([
          { 
            id: '1', 
            name: 'General Ledger', 
            icon: '📊', 
            description: 'Overview', 
            fields: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          { 
            id: '2', 
            name: 'WordPress', 
            icon: '🌐', 
            description: 'WordPress sites', 
            fields: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          { 
            id: '3', 
            name: 'Notes', 
            icon: '📝', 
            description: 'Notes', 
            fields: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ]);
        setRecords({});
        setFiles([]);
        setLoading(false);
      }
    };

    loadData();
  }, [currentUser]);

  // Reload files when component mounts (for persistence)
  useEffect(() => {
    if (currentUser && dataLoaded) {
      const reloadFiles = async () => {
        try {
          const userFiles = await supabaseHelpers.getUserFiles(currentUser.id);
          setFiles(userFiles || []);
        } catch (error) {
          console.error('Error reloading files:', error);
        }
      };
      reloadFiles();
    }
  }, [currentUser, dataLoaded]);


  const handleAddRecord = async (sectionId: string, data: Record<string, string | number>) => {
    if (!currentUser || !canEdit(sectionId)) {
      toast.error('You do not have permission to add records in this section.');
      return;
    }

    try {
      // Find the section by name
      const section = sections.find(s => s.name.toLowerCase().replace(/\s+/g, '-') === sectionId);
      if (!section) {
        toast.error('Section not found');
        return;
      }

      const newRecord = await supabaseHelpers.createRecord(section.id, data);

      setRecords(prev => ({
        ...prev,
        [sectionId]: [newRecord, ...(prev[sectionId] || [])]
      }));

      // Log activity (non-blocking)
      supabaseHelpers.logActivity(
        currentUser.id,
        'create_record',
        sectionId,
        `Created new record in ${section.name}`
      ).catch(err => console.warn('Activity log failed:', err));

      toast.success('Record added successfully');
    } catch (err) {
      console.error('Error adding record:', err);
      toast.error('Failed to add record');
    }
  };

  const handleUpdateRecord = async (recordId: string, data: Record<string, string | number>) => {
    if (!currentUser) return;

    // Find which section this record belongs to
    const sectionId = Object.keys(records).find(sectionId =>
      records[sectionId].some(record => record.id === recordId)
    );

    if (sectionId && !canEdit(sectionId)) {
      toast.error('You do not have permission to edit records in this section.');
      return;
    }

    try {
      const updatedRecord = await supabaseHelpers.updateRecord(recordId, data);

      setRecords(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(sectionId => {
          updated[sectionId] = updated[sectionId].map(record =>
            record.id === recordId ? updatedRecord : record
          );
        });
        return updated;
      });

      // Log activity
      await supabaseHelpers.logActivity(
        currentUser.id,
        'update_record',
        sectionId || 'unknown',
        `Updated record in ${sectionId}`
      );

      toast.success('Record updated successfully');
    } catch (err) {
      console.error('Error updating record:', err);
      toast.error('Failed to update record');
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    if (!currentUser) return;

    // Find which section this record belongs to
    const sectionId = Object.keys(records).find(sectionId =>
      records[sectionId].some(record => record.id === recordId)
    );

    if (sectionId && !canDelete(sectionId)) {
      toast.error('You do not have permission to delete records in this section.');
      return;
    }

    try {
      await supabaseHelpers.deleteRecord(recordId);

      setRecords(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(sectionId => {
          updated[sectionId] = updated[sectionId].filter(record => record.id !== recordId);
        });
        return updated;
      });

      // Log activity
      await supabaseHelpers.logActivity(
        currentUser.id,
        'delete_record',
        sectionId || 'unknown',
        `Deleted record from ${sectionId}`
      );

      toast.success('Record deleted successfully');
    } catch (err) {
      console.error('Error deleting record:', err);
      toast.error('Failed to delete record');
    }
  };

  const handleFileUpload = async (uploadedFiles: File[], folderPath?: string) => {
    if (!currentUser) return;

    try {
      const uploadPromises = uploadedFiles.map(async (file) => {
        // Sanitize file name to remove special characters and non-ASCII characters
        const sanitizeFileName = (fileName: string) => {
          // Extract file extension
          const lastDotIndex = fileName.lastIndexOf('.');
          const name = lastDotIndex > 0 ? fileName.substring(0, lastDotIndex) : fileName;
          const extension = lastDotIndex > 0 ? fileName.substring(lastDotIndex) : '';
          
          // Replace non-ASCII characters and special characters with underscores
          const sanitizedName = name
            .replace(/[^\w\s-]/g, '_') // Replace special chars except word chars, spaces, hyphens
            .replace(/[^\x00-\x7F]/g, '_') // Replace non-ASCII characters
            .replace(/\s+/g, '_') // Replace spaces with underscores
            .replace(/_+/g, '_') // Replace multiple underscores with single
            .replace(/^_|_$/g, ''); // Remove leading/trailing underscores
          
          return sanitizedName + extension;
        };

        const sanitizedFileName = sanitizeFileName(file.name);
        const filePath = `${currentUser.id}/${folderPath || 'uploads'}/${Date.now()}-${sanitizedFileName}`;
        
        // Upload file to Supabase storage
        const uploadData = await supabaseHelpers.uploadFile(file, filePath);

        // Get public URL
        const fileUrl = supabaseHelpers.getFileUrl(uploadData.path);

        // Save file record to database
        const fileRecord = await supabaseHelpers.createFileRecord({
          name: file.name, // Keep original name for display
          size: file.size,
          type: file.type,
          url: fileUrl,
          path: uploadData.path,
          folder_path: folderPath
        });

        return fileRecord;
      });

      const newFiles = await Promise.all(uploadPromises);
      setFiles(prev => [...newFiles, ...prev]);
      
      // Log activity
      await supabaseHelpers.logActivity(
        currentUser.id,
        'upload_files',
        'files',
        `Uploaded ${uploadedFiles.length} file(s)`
      );

      toast.success(`${uploadedFiles.length} file(s) uploaded successfully`);
    } catch (err) {
      console.error('Error uploading files:', err);
      toast.error('Failed to upload files');
    }
  };

  const handleFileDownload = (file: FileRecord) => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileDelete = async (fileId: string) => {
    if (!currentUser) return;

    try {
      const file = files.find(f => f.id === fileId);
      if (!file) return;

      // Delete from storage
      await supabaseHelpers.deleteFile(file.path);

      // Delete from database
      await supabaseHelpers.deleteFileRecord(fileId);

      setFiles(prev => prev.filter(f => f.id !== fileId));
      
      // Log activity
      await supabaseHelpers.logActivity(
        currentUser.id,
        'delete_file',
        'files',
        `Deleted file: ${file.name}`
      );

      toast.success('File deleted successfully');
    } catch (err) {
      console.error('Error deleting file:', err);
      toast.error('Failed to delete file');
    }
  };

  const handleSearchResult = (result: any) => {
    if (result.type === 'file') {
      setActiveSection('files');
    } else if (result.section) {
      setActiveSection(result.section);
    }
  };

  const getTotalRecords = () => {
    return Object.values(records).reduce((total, sectionRecords) => total + sectionRecords.length, 0);
  };

  const renderDashboardOverview = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-600 mt-2">Manage your data across all sections</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Records</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalRecords()}</div>
            <p className="text-xs text-muted-foreground">Across all sections</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Sections</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sections.length}</div>
            <p className="text-xs text-muted-foreground">Active sections</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Files Stored</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{files.length}</div>
            <p className="text-xs text-muted-foreground">Documents & files</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Your Role</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{currentUser?.role || 'User'}</div>
            <p className="text-xs text-muted-foreground">Access level</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates across your data sections</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(records).slice(0, 5).map(([sectionId, sectionRecords]) => (
                sectionRecords.slice(0, 2).map(record => (
                  <div key={record.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">
                        New record in {sections.find(s => s.name.toLowerCase().replace(/\s+/g, '-') === sectionId)?.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(record.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="secondary">Added</Badge>
                  </div>
                ))
              ))}
              {getTotalRecords() === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  No recent activity. Start by adding some records!
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {canEdit('wordpress') && (
                <Button className="w-full justify-start" onClick={() => setActiveSection('wordpress')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add WordPress Site
                </Button>
              )}
              {canEdit('google-accounts') && (
                <Button className="w-full justify-start" onClick={() => setActiveSection('google-accounts')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Google Account
                </Button>
              )}
              {canEdit('mobile-phones') && (
                <Button className="w-full justify-start" onClick={() => setActiveSection('mobile-phones')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Mobile Phone
                </Button>
              )}
              {canEdit('notes') && (
                <Button className="w-full justify-start" onClick={() => setActiveSection('notes')}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Note
                </Button>
              )}
              <Button className="w-full justify-start" onClick={() => setActiveSection('files')}>
                <FileText className="mr-2 h-4 w-4" />
                Upload Files
              </Button>
              {canManageUsers() && (
                <Button className="w-full justify-start" onClick={() => setActiveSection('users')}>
                  <Settings className="mr-2 h-4 w-4" />
                  Manage Users
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderFileManager = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">File Manager</h2>
        <p className="text-gray-600 mt-2">Upload and manage your documents and files</p>
      </div>
      
      <FileUpload onFileUpload={handleFileUpload} />
      
      {files.length > 0 && (
        <FileViewer 
          files={files}
          onDownload={handleFileDownload}
          onDelete={handleFileDelete}
        />
      )}
    </div>
  );

  const renderUserManagement = () => {
    if (!canManageUsers()) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Access Denied</h2>
            <p className="text-gray-600 mt-2">You do not have permission to access user management.</p>
          </div>
          <Card>
            <CardContent className="p-8 text-center">
              <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Contact your administrator for access to user management features.</p>
            </CardContent>
          </Card>
        </div>
      );
    }

    return <UserManagement currentUser={currentUser as any} />;
  };

  const renderDataSection = (sectionName: string) => {
    const section = sections.find(s => s.name.toLowerCase().replace(/\s+/g, '-') === sectionName);
    if (!section) return null;

    // Special handling for General Ledger
    if (section.name === 'General Ledger') {
      return <GeneralLedger currentUser={currentUser as any} sections={sections} />;
    }

    if (!canView(section.name)) {
      return (
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Access Denied</h2>
            <p className="text-gray-600 mt-2">You do not have permission to view this section.</p>
          </div>
          <Card>
            <CardContent className="p-8 text-center">
              <span className="text-6xl mb-4 block">{section.icon}</span>
              <p className="text-gray-500">Contact your administrator for access to {section.name}.</p>
            </CardContent>
          </Card>
        </div>
      );
    }

    const sectionRecords = records[sectionName] || [];

    return (
      <AIEnhancedDataTable
        section={section}
        records={sectionRecords}
        onAddRecord={(data) => handleAddRecord(sectionName, data)}
        onUpdateRecord={handleUpdateRecord}
        onDeleteRecord={handleDeleteRecord}
      />
    );
  };

  const renderContent = () => {
    if (!currentUser) {
      return (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading user data...</p>
          </div>
        </div>
      );
    }

    switch (activeSection) {
      case 'dashboard':
        return renderDashboardOverview();
      case 'files':
        return renderFileManager();
      case 'users':
        return renderUserManagement();
      case 'settings':
        // Navigate to settings page
        setTimeout(() => navigate('/settings'), 0);
        return (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <Settings className="h-8 w-8 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-600">Opening settings...</p>
            </div>
          </div>
        );
      default:
        return renderDataSection(activeSection);
    }
  };

  if (loading || !currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
          <p className="text-xs text-gray-500 mt-2">
            Setting up your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="text-red-500 mb-4">
              <Database className="h-16 w-16 mx-auto" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Error Loading Dashboard</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sidebar 
          activeSection={activeSection} 
          onSectionChange={setActiveSection}
          currentUser={currentUser as any}
          sections={sections}
        />
        <main className="flex-1 p-6">
          {/* Search Bar */}
          <div className="mb-6">
            <SearchBar onResultSelect={handleSearchResult} />
          </div>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}