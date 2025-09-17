import { useState, useEffect } from 'react';
import { supabaseHelpers } from '@/lib/supabase';
import { iconPacks, IconPackIcon } from '@/components/ui/IconPacks';

interface Section {
  id: string;
  name: string;
  icon: string;
  description: string;
  created_at: string;
  updated_at: string;
}

interface IconMapping {
  [key: string]: string; // section name -> icon
}

export function useDynamicIcons() {
  const [sections, setSections] = useState<Section[]>([]);
  const [currentIconPack, setCurrentIconPack] = useState<string>('default');
  const [loading, setLoading] = useState(false);

  // Default icon mappings for each section
  const defaultIconMappings: IconMapping = {
    'General Ledger': '📊',
    'WordPress': '🌐',
    'Google Accounts': '🔍',
    'iCloud': '☁️',
    'Mobile Phones': '📱',
    'Notes': '📝',
    'Domains': '🌍',
    'Emails': '📧',
    'ChatGPT': '🤖',
    'Fingerprint Data': '👆',
    'Microsoft Accounts': '🏢',
    'Social Media': '📱',
    'Users Database': '👥',
    'Subscriptions': '💳'
  };

  // Icon pack mappings
  const iconPackMappings: Record<string, IconMapping> = {
    default: defaultIconMappings,
    emoji: {
      'General Ledger': '📊',
      'WordPress': '🌐',
      'Google Accounts': '🔍',
      'iCloud': '☁️',
      'Mobile Phones': '📱',
      'Notes': '📝',
      'Domains': '🌍',
      'Emails': '📧',
      'ChatGPT': '🤖',
      'Fingerprint Data': '👆',
      'Microsoft Accounts': '🏢',
      'Social Media': '📱',
      'Users Database': '👥',
      'Subscriptions': '💳'
    },
    lucide: {
      'General Ledger': '📈',
      'WordPress': '🌐',
      'Google Accounts': '🔍',
      'iCloud': '☁️',
      'Mobile Phones': '📱',
      'Notes': '📝',
      'Domains': '🌍',
      'Emails': '📧',
      'ChatGPT': '🤖',
      'Fingerprint Data': '👆',
      'Microsoft Accounts': '🏢',
      'Social Media': '📱',
      'Users Database': '👥',
      'Subscriptions': '💳'
    },
    fancy: {
      'General Ledger': '✨',
      'WordPress': '🌟',
      'Google Accounts': '🔍',
      'iCloud': '☁️',
      'Mobile Phones': '📱',
      'Notes': '📝',
      'Domains': '🌍',
      'Emails': '📧',
      'ChatGPT': '🤖',
      'Fingerprint Data': '👆',
      'Microsoft Accounts': '🏢',
      'Social Media': '📱',
      'Users Database': '👥',
      'Subscriptions': '💳'
    }
  };

  useEffect(() => {
    loadSections();
    loadCurrentIconPack();
  }, []);

  const loadSections = async () => {
    try {
      setLoading(true);
      const sectionsData = await supabaseHelpers.getSections();
      setSections(sectionsData || []);
    } catch (error) {
      console.error('Error loading sections:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCurrentIconPack = () => {
    const savedPack = localStorage.getItem('selectedIconPack') || 'default';
    setCurrentIconPack(savedPack);
  };

  const updateSectionIcons = async (newIconPack: string) => {
    try {
      setLoading(true);
      
      const iconMapping = iconPackMappings[newIconPack] || iconPackMappings.default;
      
      // Update each section with new icon
      const updatePromises = sections.map(async (section) => {
        const newIcon = iconMapping[section.name] || section.icon;
        
        if (newIcon !== section.icon) {
          const { error } = await supabaseHelpers.supabase
            .from('sections')
            .update({ 
              icon: newIcon,
              updated_at: new Date().toISOString()
            })
            .eq('id', section.id);

          if (error) {
            console.error(`Error updating icon for ${section.name}:`, error);
            return section;
          }

          return { ...section, icon: newIcon };
        }
        
        return section;
      });

      const updatedSections = await Promise.all(updatePromises);
      setSections(updatedSections);
      
      // Save the new icon pack preference
      localStorage.setItem('selectedIconPack', newIconPack);
      setCurrentIconPack(newIconPack);
      
      return updatedSections;
    } catch (error) {
      console.error('Error updating section icons:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getIconForSection = (sectionName: string): string => {
    const iconMapping = iconPackMappings[currentIconPack] || iconPackMappings.default;
    return iconMapping[sectionName] || defaultIconMappings[sectionName] || '📁';
  };

  const previewIconChange = (newIconPack: string) => {
    const iconMapping = iconPackMappings[newIconPack] || iconPackMappings.default;
    
    return sections.map(section => ({
      ...section,
      icon: iconMapping[section.name] || section.icon
    }));
  };

  const resetToDefaultIcons = async () => {
    return await updateSectionIcons('default');
  };

  return {
    sections,
    currentIconPack,
    loading,
    updateSectionIcons,
    getIconForSection,
    previewIconChange,
    resetToDefaultIcons,
    iconPackMappings,
    availableIconPacks: Object.keys(iconPackMappings)
  };
}
