import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, QrCode, Share2, Eye, EyeOff, Calendar, Users, Lock } from 'lucide-react';
import { toast } from 'sonner';
import QRCode from 'qrcode';
import { FileRecord } from '@/types/database';
import { supabaseHelpers } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

interface FileShare {
  id: string;
  share_token: string;
  expires_at?: string;
  download_count: number;
  max_downloads?: number;
  is_active: boolean;
  has_password: boolean;
  created_at: string;
}

interface FileShareDialogProps {
  file: FileRecord;
  children: React.ReactNode;
}

export default function FileShareDialog({ file, children }: FileShareDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [shares, setShares] = useState<FileShare[]>([]);
  const [loading, setLoading] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [showPassword, setShowPassword] = useState(false);
  const [shareForm, setShareForm] = useState({
    expires_at: '',
    max_downloads: '',
    password: ''
  });

  // Load existing shares when dialog opens
  useEffect(() => {
    if (isOpen) {
      loadShares();
    }
  }, [isOpen, file.id]);

  const loadShares = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('file_shares')
        .select('*')
        .eq('file_id', file.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setShares(data || []);
    } catch (error) {
      console.error('Error loading shares:', error);
      toast.error('Failed to load shares');
    } finally {
      setLoading(false);
    }
  };

  const createShare = async () => {
    try {
      setLoading(true);
      
      const shareData = {
        p_file_id: file.id,
        p_expires_at: shareForm.expires_at || null,
        p_max_downloads: shareForm.max_downloads ? parseInt(shareForm.max_downloads) : null,
        p_password: shareForm.password || null
      };

      const { data, error } = await supabase
        .rpc('create_file_share', shareData);

      if (error) throw error;

      toast.success('Share created successfully!');
      setShareForm({ expires_at: '', max_downloads: '', password: '' });
      loadShares();
    } catch (error) {
      console.error('Error creating share:', error);
      toast.error('Failed to create share');
    } finally {
      setLoading(false);
    }
  };

  const generateQRCode = async (shareToken: string) => {
    try {
      const shareUrl = `${window.location.origin}/share/${shareToken}`;
      const qrCodeDataUrl = await QRCode.toDataURL(shareUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      setQrCodeUrl(qrCodeDataUrl);
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast.error('Failed to generate QR code');
    }
  };

  const copyShareLink = (shareToken: string) => {
    const shareUrl = `${window.location.origin}/share/${shareToken}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Share link copied to clipboard!');
  };

  const deactivateShare = async (shareId: string) => {
    try {
      const { error } = await supabase
        .from('file_shares')
        .update({ is_active: false })
        .eq('id', shareId);

      if (error) throw error;

      toast.success('Share deactivated');
      loadShares();
    } catch (error) {
      console.error('Error deactivating share:', error);
      toast.error('Failed to deactivate share');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share File: {file.name}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Create shareable links and QR codes for this file
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Create New Share */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold mb-4">Create New Share</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expires_at">Expires At (Optional)</Label>
                    <Input
                      id="expires_at"
                      type="datetime-local"
                      value={shareForm.expires_at}
                      onChange={(e) => setShareForm(prev => ({ ...prev, expires_at: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="max_downloads">Max Downloads (Optional)</Label>
                    <Input
                      id="max_downloads"
                      type="number"
                      placeholder="Unlimited"
                      value={shareForm.max_downloads}
                      onChange={(e) => setShareForm(prev => ({ ...prev, max_downloads: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="password">Password Protection (Optional)</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Leave empty for no password"
                      value={shareForm.password}
                      onChange={(e) => setShareForm(prev => ({ ...prev, password: e.target.value }))}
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
                </div>
                <Button onClick={createShare} disabled={loading} className="w-full">
                  {loading ? 'Creating...' : 'Create Share'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Existing Shares */}
          <div>
            <h3 className="font-semibold mb-4">Active Shares</h3>
            {loading ? (
              <div className="text-center py-4">Loading shares...</div>
            ) : shares.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">No active shares</div>
            ) : (
              <div className="space-y-3">
                {shares.map((share) => (
                  <Card key={share.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Badge variant={isExpired(share.expires_at) ? "destructive" : "default"}>
                            {isExpired(share.expires_at) ? 'Expired' : 'Active'}
                          </Badge>
                          {share.has_password && (
                            <Badge variant="secondary" className="flex items-center gap-1">
                              <Lock className="h-3 w-3" />
                              Password Protected
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => generateQRCode(share.share_token)}
                          >
                            <QrCode className="h-4 w-4 mr-1" />
                            QR Code
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyShareLink(share.share_token)}
                          >
                            <Copy className="h-4 w-4 mr-1" />
                            Copy Link
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => deactivateShare(share.id)}
                          >
                            Deactivate
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Download className="h-4 w-4" />
                          {share.download_count} downloads
                          {share.max_downloads && ` / ${share.max_downloads} max`}
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {share.expires_at ? formatDate(share.expires_at) : 'Never expires'}
                        </div>
                      </div>

                      <div className="mt-2 text-xs text-muted-foreground">
                        Created: {formatDate(share.created_at)}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* QR Code Display */}
          {qrCodeUrl && (
            <Card>
              <CardContent className="p-4 text-center">
                <h3 className="font-semibold mb-4">QR Code</h3>
                <div className="flex flex-col items-center gap-4">
                  <img src={qrCodeUrl} alt="QR Code" className="border rounded-lg" />
                  <p className="text-sm text-muted-foreground">
                    Scan this QR code to access the shared file
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = qrCodeUrl;
                      link.download = `qr-code-${file.name}.png`;
                      link.click();
                    }}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Download QR Code
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
