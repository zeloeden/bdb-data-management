import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Download, Eye, Folder, File, Image, FileText, Archive, Share2 } from 'lucide-react';
import { FileRecord } from '@/types/database';
import FileShareDialog from '@/components/files/FileShareDialog';

interface FileViewerProps {
  files: FileRecord[];
  onDownload?: (file: FileRecord) => void;
  onDelete?: (fileId: string) => void;
}

export default function FileViewer({ files, onDownload, onDelete }: FileViewerProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState<FileRecord | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (file.folder_path && file.folder_path.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getFileIcon = (fileName: string, size = 'h-5 w-5') => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    const iconClass = `${size} text-gray-600`;
    
    switch (ext) {
      case 'pdf':
        return <FileText className={iconClass} />;
      case 'doc':
      case 'docx':
        return <FileText className={`${iconClass} text-blue-600`} />;
      case 'xls':
      case 'xlsx':
        return <FileText className={`${iconClass} text-green-600`} />;
      case 'psd':
        return <Image className={`${iconClass} text-purple-600`} />;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'webp':
        return <Image className={`${iconClass} text-orange-600`} />;
      case 'zip':
      case 'rar':
      case '7z':
        return <Archive className={iconClass} />;
      case 'txt':
      case 'md':
        return <FileText className={iconClass} />;
      default:
        return <File className={iconClass} />;
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const canPreview = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'pdf', 'txt', 'md'].includes(ext || '');
  };

  const handlePreview = (file: FileRecord) => {
    setSelectedFile(file);
    setPreviewOpen(true);
  };

  const handleDownload = (file: FileRecord) => {
    if (onDownload) {
      onDownload(file);
    } else {
      // Create a temporary download link
      const link = document.createElement('a');
      link.href = file.url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const renderPreview = (file: FileRecord) => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) {
      return (
        <div className="flex justify-center">
          <img 
            src={file.url} 
            alt={file.name}
            className="max-w-full max-h-96 object-contain rounded-lg"
          />
        </div>
      );
    }
    
    if (ext === 'pdf') {
      return (
        <div className="w-full h-96">
          <iframe 
            src={file.url} 
            className="w-full h-full border rounded-lg"
            title={file.name}
          />
        </div>
      );
    }
    
    if (['txt', 'md'].includes(ext || '')) {
      return (
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-sm text-gray-600">
            Text file preview not available. Click download to view content.
          </p>
        </div>
      );
    }
    
    return (
      <div className="bg-gray-50 p-4 rounded-lg text-center">
        <File className="mx-auto h-16 w-16 text-gray-400 mb-2" />
        <p className="text-sm text-gray-600">Preview not available for this file type</p>
      </div>
    );
  };

  const groupedFiles = filteredFiles.reduce((acc, file) => {
    const folder = file.folder_path || 'Root';
    if (!acc[folder]) {
      acc[folder] = [];
    }
    acc[folder].push(file);
    return acc;
  }, {} as Record<string, FileRecord[]>);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <File className="h-5 w-5" />
            <span>File Browser</span>
          </CardTitle>
          <CardDescription>View and manage your uploaded files</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search files..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>

          {files.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <File className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p>No files uploaded yet. Upload some files to get started.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedFiles).map(([folder, folderFiles]) => (
                <div key={folder} className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Folder className="h-4 w-4 text-blue-600" />
                    <h3 className="font-medium text-sm text-gray-900">{folder}</h3>
                    <Badge variant="secondary">{folderFiles.length} files</Badge>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Size</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Uploaded</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {folderFiles.map((file) => (
                          <TableRow key={file.id}>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                {getFileIcon(file.name)}
                                <span className="font-medium text-sm">{file.name}</span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-gray-600">
                                {formatFileSize(file.size)}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {file.name.split('.').pop()?.toUpperCase() || 'Unknown'}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-gray-600">
                                {new Date(file.created_at).toLocaleDateString()}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end space-x-1">
                                {canPreview(file.name) && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handlePreview(file)}
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                )}
                                <FileShareDialog file={file}>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    title="Share file"
                                  >
                                    <Share2 className="h-4 w-4" />
                                  </Button>
                                </FileShareDialog>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDownload(file)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              {selectedFile && getFileIcon(selectedFile.name)}
              <span>{selectedFile?.name}</span>
            </DialogTitle>
            <DialogDescription>
              {selectedFile && (
                <div className="flex items-center space-x-4 text-sm">
                  <span>Size: {formatFileSize(selectedFile.size)}</span>
                  <span>Uploaded: {new Date(selectedFile.created_at).toLocaleDateString()}</span>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4">
            {selectedFile && renderPreview(selectedFile)}
          </div>
          <div className="flex justify-end space-x-2 mt-4">
            <Button variant="outline" onClick={() => setPreviewOpen(false)}>
              Close
            </Button>
            {selectedFile && (
              <Button onClick={() => handleDownload(selectedFile)}>
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}