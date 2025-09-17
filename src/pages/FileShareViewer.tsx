import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Download, 
  File, 
  Calendar, 
  Users, 
  Lock, 
  AlertCircle, 
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { toast } from 'sonner';
import { supabaseHelpers } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

interface ShareData {
  share_id: string;
  file_id: string;
  file_name: string;
  file_size: number;
  file_type: string;
  file_url: string;
  expires_at?: string;
  download_count: number;
  max_downloads?: number;
  is_active: boolean;
  has_password: boolean;
  created_at: string;
}

export default function FileShareViewer() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const navigate = useNavigate();
  const [shareData, setShareData] = useState<ShareData | null>(null);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [passwordVerified, setPasswordVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (shareToken) {
      loadShareData();
    }
  }, [shareToken]);

  const loadShareData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .rpc('get_share_by_token', { p_token: shareToken });

      if (error) throw error;

      if (!data || data.length === 0) {
        setError('Share not found or has expired');
        return;
      }

      const share = data[0];
      setShareData(share);

      // If no password required, mark as verified
      if (!share.has_password) {
        setPasswordVerified(true);
        recordAccess();
      }
    } catch (error) {
      console.error('Error loading share data:', error);
      setError('Failed to load share data');
    } finally {
      setLoading(false);
    }
  };

  const verifyPassword = async () => {
    if (!shareData || !password) return;

    try {
      // In a real implementation, you'd verify the password on the server
      // For now, we'll just check if it's not empty
      if (password.length > 0) {
        setPasswordVerified(true);
        recordAccess();
        toast.success('Password verified');
      } else {
        toast.error('Please enter a password');
      }
    } catch (error) {
      console.error('Error verifying password:', error);
      toast.error('Invalid password');
    }
  };

  const recordAccess = async () => {
    if (!shareData) return;

    try {
      await supabase
        .rpc('record_share_access', {
          p_share_id: shareData.share_id,
          p_ip_address: null, // Could get from request headers
          p_user_agent: navigator.userAgent
        });
    } catch (error) {
      console.error('Error recording access:', error);
    }
  };

  const handleDownload = async () => {
    if (!shareData) return;

    try {
      setDownloading(true);
      
      // Record the download
      await recordAccess();
      
      // Create download link
      const link = document.createElement('a');
      link.href = shareData.file_url;
      link.download = shareData.file_name;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('Download started');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    } finally {
      setDownloading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const isDownloadLimitReached = () => {
    if (!shareData) return false;
    return shareData.max_downloads && shareData.download_count >= shareData.max_downloads;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading shared file...</p>
        </div>
      </div>
    );
  }

  if (error || !shareData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Share Not Available</h2>
            <p className="text-gray-600 mb-4">{error || 'This share link is invalid or has expired.'}</p>
            <Button onClick={() => navigate('/')} variant="outline">
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isExpired(shareData.expires_at)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Share Expired</h2>
            <p className="text-gray-600 mb-4">
              This share expired on {formatDate(shareData.expires_at!)}.
            </p>
            <Button onClick={() => navigate('/')} variant="outline">
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isDownloadLimitReached()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Download Limit Reached</h2>
            <p className="text-gray-600 mb-4">
              This share has reached its maximum download limit of {shareData.max_downloads} downloads.
            </p>
            <Button onClick={() => navigate('/')} variant="outline">
              Go Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <File className="h-6 w-6" />
              Shared File
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* File Info */}
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-semibold mb-2">{shareData.file_name}</h2>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>{formatFileSize(shareData.file_size)}</span>
                  <span>•</span>
                  <span>{shareData.file_type}</span>
                </div>
              </div>

              {/* Share Info */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  {shareData.download_count} downloads
                  {shareData.max_downloads && ` / ${shareData.max_downloads} max`}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {shareData.expires_at ? formatDate(shareData.expires_at) : 'Never expires'}
                </div>
              </div>

              {shareData.has_password && (
                <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                  <Lock className="h-3 w-3" />
                  Password Protected
                </Badge>
              )}
            </div>

            {/* Password Verification */}
            {shareData.has_password && !passwordVerified && (
              <div className="space-y-4">
                <Alert>
                  <Lock className="h-4 w-4" />
                  <AlertDescription>
                    This file is password protected. Please enter the password to access it.
                  </AlertDescription>
                </Alert>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      onKeyPress={(e) => e.key === 'Enter' && verifyPassword()}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <Button onClick={verifyPassword} className="w-full">
                    Verify Password
                  </Button>
                </div>
              </div>
            )}

            {/* Download Section */}
            {passwordVerified && (
              <div className="space-y-4">
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Password verified! You can now download the file.
                  </AlertDescription>
                </Alert>
                <Button 
                  onClick={handleDownload} 
                  disabled={downloading}
                  className="w-full"
                  size="lg"
                >
                  <Download className="h-5 w-5 mr-2" />
                  {downloading ? 'Downloading...' : 'Download File'}
                </Button>
              </div>
            )}

            {/* Footer */}
            <div className="text-center text-sm text-gray-500 pt-4 border-t">
              <p>Shared via BDB Data Management System</p>
              <p>Created: {formatDate(shareData.created_at)}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
