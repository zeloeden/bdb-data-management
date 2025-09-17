import { useState, useEffect, useCallback } from 'react';
import { supabaseHelpers } from '@/lib/supabase';
import { AppUser } from '@/hooks/useSupabaseAuth';

interface UseOptimizedDataReturn {
  sections: any[];
  records: Record<string, any[]>;
  files: any[];
  loading: boolean;
  error: string | null;
  refreshData: () => void;
  loadSectionRecords: (sectionId: string) => Promise<void>;
}

export function useOptimizedData(user: AppUser | null): UseOptimizedDataReturn {
  const [sections, setSections] = useState<any[]>([]);
  const [records, setRecords] = useState<Record<string, any[]>>({});
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadedSections, setLoadedSections] = useState<Set<string>>(new Set());

  // Cache management
  const getCacheKey = (key: string) => `cache_${user?.id}_${key}`;
  const isValidCache = (timestamp: number) => Date.now() - timestamp < 300000; // 5 minutes

  const loadSections = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      setError(null);

      // Check cache first
      const cacheKey = getCacheKey('sections');
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (isValidCache(timestamp)) {
          setSections(data);
          setLoading(false);
          return;
        }
      }

      // Load fresh data
      const sectionsData = await supabaseHelpers.getSections();
      setSections(sectionsData || []);
      
      // Cache the data
      localStorage.setItem(cacheKey, JSON.stringify({
        data: sectionsData,
        timestamp: Date.now()
      }));

    } catch (err) {
      console.error('Error loading sections:', err);
      setError('Failed to load sections');
      
      // Try cached data even if expired
      const cacheKey = getCacheKey('sections');
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const { data } = JSON.parse(cached);
        setSections(data || []);
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  const loadSectionRecords = useCallback(async (sectionId: string) => {
    if (!user || loadedSections.has(sectionId)) return;

    try {
      const section = sections.find(s => s.id === sectionId);
      if (!section) return;

      const sectionKey = section.name.toLowerCase().replace(/\s+/g, '-');
      
      // Check cache
      const cacheKey = getCacheKey(`records_${sectionId}`);
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (isValidCache(timestamp)) {
          setRecords(prev => ({ ...prev, [sectionKey]: data }));
          setLoadedSections(prev => new Set([...prev, sectionId]));
          return;
        }
      }

      // Load fresh records
      const recordsData = await supabaseHelpers.getSectionRecords(sectionId);
      setRecords(prev => ({ ...prev, [sectionKey]: recordsData || [] }));
      setLoadedSections(prev => new Set([...prev, sectionId]));
      
      // Cache the records
      localStorage.setItem(cacheKey, JSON.stringify({
        data: recordsData,
        timestamp: Date.now()
      }));

    } catch (err) {
      console.warn(`Failed to load records for section ${sectionId}:`, err);
      const sectionKey = sections.find(s => s.id === sectionId)?.name.toLowerCase().replace(/\s+/g, '-');
      if (sectionKey) {
        setRecords(prev => ({ ...prev, [sectionKey]: [] }));
      }
    }
  }, [user, sections, loadedSections]);

  const loadFiles = useCallback(async () => {
    if (!user) return;

    try {
      // Check cache
      const cacheKey = getCacheKey('files');
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        const { data, timestamp } = JSON.parse(cached);
        if (isValidCache(timestamp)) {
          setFiles(data);
          return;
        }
      }

      // Load fresh files
      const filesData = await supabaseHelpers.getUserFiles();
      setFiles(filesData || []);
      
      // Cache files
      localStorage.setItem(cacheKey, JSON.stringify({
        data: filesData,
        timestamp: Date.now()
      }));

    } catch (err) {
      console.warn('Failed to load files:', err);
      setFiles([]);
    }
  }, [user]);

  const refreshData = useCallback(() => {
    // Clear all caches
    if (user) {
      const keys = ['sections', 'files'];
      keys.forEach(key => {
        localStorage.removeItem(getCacheKey(key));
      });
      
      // Clear section record caches
      sections.forEach(section => {
        localStorage.removeItem(getCacheKey(`records_${section.id}`));
      });
    }
    
    setLoadedSections(new Set());
    setRecords({});
    loadSections();
    loadFiles();
  }, [user, sections, loadSections, loadFiles]);

  // Initial load
  useEffect(() => {
    if (user) {
      loadSections();
      loadFiles();
    }
  }, [user, loadSections, loadFiles]);

  return {
    sections,
    records,
    files,
    loading,
    error,
    refreshData,
    loadSectionRecords
  };
}
