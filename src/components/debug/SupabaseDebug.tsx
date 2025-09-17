import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function SupabaseDebug() {
  const [debugInfo, setDebugInfo] = useState<any>({});

  useEffect(() => {
    const checkSupabase = async () => {
      const info: any = {
        url: import.meta.env.VITE_SUPABASE_URL,
        anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Present' : 'Missing',
        timestamp: new Date().toISOString()
      };

      try {
        // Test database connection
        const { data, error } = await supabase.from('sections').select('count').limit(1);
        info.dbConnection = error ? `Error: ${error.message}` : 'Connected';
        info.sectionsCount = data?.length || 0;
      } catch (err) {
        info.dbConnection = `Exception: ${err}`;
      }

      try {
        // Test auth
        const { data: { session }, error: authError } = await supabase.auth.getSession();
        info.authStatus = authError ? `Error: ${authError.message}` : (session ? 'Logged in' : 'Not logged in');
      } catch (err) {
        info.authStatus = `Exception: ${err}`;
      }

      setDebugInfo(info);
    };

    checkSupabase();
  }, []);

  return (
    <div style={{ 
      position: 'fixed', 
      top: 10, 
      right: 10, 
      background: 'white', 
      border: '1px solid #ccc', 
      padding: '10px', 
      fontSize: '12px',
      zIndex: 9999,
      maxWidth: '300px'
    }}>
      <h4>Supabase Debug Info</h4>
      <pre>{JSON.stringify(debugInfo, null, 2)}</pre>
    </div>
  );
}
