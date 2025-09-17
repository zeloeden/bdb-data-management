import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { supabaseHelpers } from '@/lib/supabase';

export default function LoadingDebug() {
  const [debugInfo, setDebugInfo] = useState<any>({});
  const [showDebug, setShowDebug] = useState(false);
  const { user, loading } = useSupabaseAuth();

  useEffect(() => {
    const checkStatus = async () => {
      const info: any = {
        timestamp: new Date().toLocaleTimeString(),
        authLoading: loading,
        userExists: !!user,
        userEmail: user?.email || 'None'
      };

      if (user) {
        try {
          const sections = await supabaseHelpers.getSections();
          info.sectionsCount = sections?.length || 0;
          info.sectionsLoaded = 'Success';
        } catch (err) {
          info.sectionsLoaded = `Error: ${err}`;
        }
      }

      setDebugInfo(info);
    };

    checkStatus();
    const interval = setInterval(checkStatus, 2000);
    return () => clearInterval(interval);
  }, [user, loading]);

  if (!showDebug) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="fixed bottom-4 right-4 z-50"
        onClick={() => setShowDebug(true)}
      >
        Debug
      </Button>
    );
  }

  return (
    <Card className="fixed bottom-4 right-4 w-80 z-50 max-h-96 overflow-auto">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex justify-between">
          Loading Debug
          <Button variant="ghost" size="sm" onClick={() => setShowDebug(false)}>
            ×
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <pre className="text-xs">{JSON.stringify(debugInfo, null, 2)}</pre>
        
        {loading && (
          <div className="mt-4 p-2 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-xs text-yellow-800">
              🔄 Still loading... This might indicate an issue with auth or data loading.
            </p>
          </div>
        )}
        
        <div className="mt-4 space-y-2">
          <Button 
            size="sm" 
            variant="outline" 
            className="w-full text-xs"
            onClick={() => window.location.reload()}
          >
            Force Reload
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            className="w-full text-xs"
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
          >
            Clear Cache & Reload
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
