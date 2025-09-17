import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from '@/components/ui/ThemeProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useSimpleAuth } from '@/hooks/useSimpleAuth';
import Dashboard from '@/pages/Dashboard';
import Profile from '@/pages/Profile';
import Settings from '@/pages/Settings';
import FileShareViewer from '@/pages/FileShareViewer';
import SimpleLogin from '@/components/auth/SimpleLogin';
import NotFound from '@/pages/NotFound';
import LoadingDebug from '@/components/debug/LoadingDebug';
import AIAssistant from '@/components/ai/AIAssistant';
import { Loader2 } from 'lucide-react';

const queryClient = new QueryClient();

function AppContent() {
  const { user, loading } = useSimpleAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
          <p className="text-xs text-gray-500 mt-2">
            If this takes more than 10 seconds, check the debug panel
          </p>
        </div>
        <LoadingDebug />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public share route - no authentication required */}
        <Route path="/share/:shareToken" element={<FileShareViewer />} />
        
        {/* Protected routes - require authentication */}
        {!user ? (
          <Route path="*" element={<SimpleLogin />} />
        ) : (
          <>
            <Route path="/" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </>
        )}
      </Routes>
      {user && <AIAssistant />}
    </BrowserRouter>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <Toaster />
        <AppContent />
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;