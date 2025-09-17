import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Users, Shield, Eye, Edit, Trash2, Plus, Save } from 'lucide-react';
import { supabaseHelpers } from '@/lib/supabase';

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  created_at: string;
}

interface Section {
  id: string;
  name: string;
  icon: string;
  description: string;
}

interface UserPermission {
  id: string;
  user_id: string;
  section_id: string;
  permission_type: 'view' | 'edit' | 'admin';
  granted_by: string;
  granted_at: string;
}

const PERMISSION_TYPES = [
  { value: 'view', label: 'View Only', description: 'Can only view data', color: 'bg-blue-100 text-blue-800' },
  { value: 'edit', label: 'Edit', description: 'Can view and edit data', color: 'bg-green-100 text-green-800' },
  { value: 'admin', label: 'Admin', description: 'Full control over section', color: 'bg-red-100 text-red-800' }
];

export default function UserPermissions() {
  const [users, setUsers] = useState<User[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [permissions, setPermissions] = useState<UserPermission[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [permissionType, setPermissionType] = useState<'view' | 'edit' | 'admin'>('view');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load users
      const usersData = await supabaseHelpers.getUsers();
      setUsers(usersData || []);
      
      // Load sections
      const sectionsData = await supabaseHelpers.getSections();
      setSections(sectionsData || []);
      
      // Load permissions
      await loadPermissions();
      
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadPermissions = async () => {
    try {
      const { data, error } = await supabaseHelpers.supabase
        .from('user_permissions')
        .select(`
          *,
          users!user_permissions_user_id_fkey(full_name, email),
          sections!user_permissions_section_id_fkey(name, icon)
        `);

      if (error) throw error;
      setPermissions(data || []);
    } catch (error) {
      console.error('Error loading permissions:', error);
    }
  };

  const grantPermission = async () => {
    if (!selectedUser || !selectedSection || !permissionType) {
      toast.error('Please select user, section, and permission type');
      return;
    }

    try {
      setLoading(true);

      // Check if permission already exists
      const existingPermission = permissions.find(
        p => p.user_id === selectedUser && p.section_id === selectedSection
      );

      if (existingPermission) {
        // Update existing permission
        const { error } = await supabaseHelpers.supabase
          .from('user_permissions')
          .update({ permission_type: permissionType })
          .eq('id', existingPermission.id);

        if (error) throw error;
        toast.success('Permission updated successfully');
      } else {
        // Create new permission
        const { error } = await supabaseHelpers.supabase
          .from('user_permissions')
          .insert({
            user_id: selectedUser,
            section_id: selectedSection,
            permission_type: permissionType,
            granted_by: (await supabaseHelpers.supabase.auth.getUser()).data.user?.id
          });

        if (error) throw error;
        toast.success('Permission granted successfully');
      }

      await loadPermissions();
      setSelectedUser('');
      setSelectedSection('');
      setPermissionType('view');

    } catch (error) {
      console.error('Error granting permission:', error);
      toast.error('Failed to grant permission');
    } finally {
      setLoading(false);
    }
  };

  const revokePermission = async (permissionId: string) => {
    try {
      setLoading(true);

      const { error } = await supabaseHelpers.supabase
        .from('user_permissions')
        .delete()
        .eq('id', permissionId);

      if (error) throw error;
      toast.success('Permission revoked successfully');
      await loadPermissions();

    } catch (error) {
      console.error('Error revoking permission:', error);
      toast.error('Failed to revoke permission');
    } finally {
      setLoading(false);
    }
  };

  const getPermissionIcon = (type: string) => {
    switch (type) {
      case 'view': return <Eye className="h-4 w-4" />;
      case 'edit': return <Edit className="h-4 w-4" />;
      case 'admin': return <Shield className="h-4 w-4" />;
      default: return <Eye className="h-4 w-4" />;
    }
  };

  const getPermissionColor = (type: string) => {
    const permission = PERMISSION_TYPES.find(p => p.value === type);
    return permission?.color || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            User Permissions Management
          </CardTitle>
          <CardDescription>
            Grant and manage user permissions for different sections
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="grant" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="grant">Grant Permission</TabsTrigger>
              <TabsTrigger value="manage">Manage Permissions</TabsTrigger>
            </TabsList>
            
            <TabsContent value="grant" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Select User</Label>
                  <Select value={selectedUser} onValueChange={setSelectedUser}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a user" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span>{user.full_name || user.email}</span>
                            <Badge variant="outline" className="text-xs">
                              {user.role}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Select Section</Label>
                  <Select value={selectedSection} onValueChange={setSelectedSection}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a section" />
                    </SelectTrigger>
                    <SelectContent>
                      {sections.map((section) => (
                        <SelectItem key={section.id} value={section.id}>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{section.icon}</span>
                            <span>{section.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Permission Type</Label>
                  <Select value={permissionType} onValueChange={(value: 'view' | 'edit' | 'admin') => setPermissionType(value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose permission" />
                    </SelectTrigger>
                    <SelectContent>
                      {PERMISSION_TYPES.map((permission) => (
                        <SelectItem key={permission.value} value={permission.value}>
                          <div className="flex items-center gap-2">
                            {getPermissionIcon(permission.value)}
                            <span>{permission.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button onClick={grantPermission} disabled={loading || !selectedUser || !selectedSection}>
                  <Plus className="h-4 w-4 mr-2" />
                  Grant Permission
                </Button>
                <Button variant="outline" onClick={() => {
                  setSelectedUser('');
                  setSelectedSection('');
                  setPermissionType('view');
                }}>
                  Clear
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="manage" className="space-y-4">
              <div className="space-y-4">
                {permissions.map((permission) => (
                  <Card key={permission.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <span className="text-lg">
                              {sections.find(s => s.id === permission.section_id)?.icon || '📁'}
                            </span>
                            <div>
                              <p className="font-medium">
                                {sections.find(s => s.id === permission.section_id)?.name || 'Unknown Section'}
                              </p>
                              <p className="text-sm text-gray-500">
                                {users.find(u => u.id === permission.user_id)?.full_name || 
                                 users.find(u => u.id === permission.user_id)?.email || 'Unknown User'}
                              </p>
                            </div>
                          </div>
                          <Badge className={getPermissionColor(permission.permission_type)}>
                            <div className="flex items-center gap-1">
                              {getPermissionIcon(permission.permission_type)}
                              {permission.permission_type.toUpperCase()}
                            </div>
                          </Badge>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => revokePermission(permission.id)}
                          disabled={loading}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                {permissions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No permissions granted yet</p>
                    <p className="text-sm">Use the "Grant Permission" tab to add permissions</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
