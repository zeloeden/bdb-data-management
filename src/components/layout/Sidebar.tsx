import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { IconPackIcon } from '@/components/ui/IconPacks';
import ProfilePicture from '@/components/ui/ProfilePicture';
import { 
  FileText, 
  Upload, 
  Users, 
  Plus,
  ChevronLeft,
  ChevronRight,
  Home,
  Settings,
  BarChart3
} from 'lucide-react';
import { DataSection } from '@/types/database';
import { SimpleUser } from '@/hooks/useSimpleAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { cn } from '@/lib/utils';

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  currentUser?: SimpleUser;
  sections: DataSection[];
}

export default function Sidebar({ activeSection, onSectionChange, currentUser, sections }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [userSettings, setUserSettings] = useState({
    iconPack: 'glassmorphism',
    showSlogans: true
  });
  const { canView, canManageUsers } = usePermissions(currentUser);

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

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, gradient: 'blue' },
    { id: 'files', label: 'File Manager', icon: FileText, gradient: 'green' },
  ];

  // Add user management if user has permission
  if (canManageUsers()) {
    menuItems.push({ id: 'users', label: 'User Management', icon: Users, gradient: 'purple' });
  }


  // Add settings to bottom of navigation
  const bottomMenuItems = [
    { id: 'settings', label: 'Settings', icon: Settings, gradient: 'gray' }
  ];

  // Filter sections based on user permissions
  const visibleSections = sections.filter(section => canView(section.name));

  return (
    <div className={cn(
      "bg-gray-50 border-r transition-all duration-300",
      collapsed ? "w-16" : "w-64"
    )}>
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <h2 className="font-semibold text-gray-900">Navigation</h2>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-2">
          {/* Main Menu Items */}
          {menuItems.map((item) => (
            <Button
              key={item.id}
              variant={activeSection === item.id ? "default" : "ghost"}
              className={cn(
                "w-full justify-start",
                collapsed && "px-2"
              )}
              onClick={() => onSectionChange(item.id)}
            >
              {/* Fixed navigation icons - don't use icon packs for navigation */}
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg bg-gradient-to-br ${
                  item.gradient === 'blue' ? 'from-blue-100 to-blue-200' :
                  item.gradient === 'green' ? 'from-green-100 to-green-200' :
                  'from-purple-100 to-purple-200'
                }`}>
                  <item.icon className={`h-4 w-4 ${
                    item.gradient === 'blue' ? 'text-blue-600' :
                    item.gradient === 'green' ? 'text-green-600' :
                    'text-purple-600'
                  }`} />
                </div>
                {!collapsed && <span>{item.label}</span>}
              </div>
            </Button>
          ))}

          {/* Divider */}
          <div className="my-4 border-t" />

          {/* Data Sections */}
          {!collapsed && (
            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Data Sections
              </h3>
              {visibleSections.length === 0 ? (
                <p className="text-xs text-gray-400 px-2 py-1">
                  No sections available
                </p>
              ) : (
                visibleSections.map((section) => (
                  <Button
                    key={section.name}
                    variant={activeSection === section.name.toLowerCase().replace(/\s+/g, '-') ? "default" : "ghost"}
                    className="w-full justify-start text-sm"
                    onClick={() => onSectionChange(section.name.toLowerCase().replace(/\s+/g, '-'))}
                  >
                    <div className="flex items-center gap-3">
                      <IconPackIcon
                        sectionKey={section.name.toLowerCase().replace(/\s+/g, '-')}
                        packId={userSettings.iconPack}
                        size="sm"
                      />
                      <span>{section.name}</span>
                    </div>
                  </Button>
                ))
              )}
            </div>
          )}

          {collapsed && (
            <div className="space-y-1">
              {visibleSections.map((section) => (
                <Button
                  key={section.name}
                  variant={activeSection === section.name.toLowerCase().replace(/\s+/g, '-') ? "default" : "ghost"}
                  className="w-full px-2"
                  onClick={() => onSectionChange(section.name.toLowerCase().replace(/\s+/g, '-'))}
                  title={section.name}
                >
                  <IconPackIcon
                    sectionKey={section.name.toLowerCase().replace(/\s+/g, '-')}
                    packId={userSettings.iconPack}
                    size="sm"
                  />
                </Button>
              ))}
            </div>
          )}

          {/* Bottom Navigation Items */}
          <div className="mt-auto pt-4 border-t">
            {bottomMenuItems.map((item) => (
              <Button
                key={item.id}
                variant={activeSection === item.id ? "default" : "ghost"}
                className={cn(
                  "w-full justify-start mb-2",
                  collapsed && "px-2"
                )}
                onClick={() => onSectionChange(item.id)}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-1.5 rounded-lg bg-gradient-to-br ${
                    item.gradient === 'gray' ? 'from-gray-100 to-gray-200' : 'from-blue-100 to-blue-200'
                  }`}>
                    <item.icon className={`h-4 w-4 ${
                      item.gradient === 'gray' ? 'text-gray-600' : 'text-blue-600'
                    }`} />
                  </div>
                  {!collapsed && <span>{item.label}</span>}
                </div>
              </Button>
            ))}
          </div>

          {/* User Profile Section */}
          {!collapsed && currentUser && (
            <div className="mt-4">
              <ProfilePicture 
                user={currentUser} 
                size="md" 
                showSlogan={userSettings.showSlogans}
              />
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}