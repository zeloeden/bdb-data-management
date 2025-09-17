import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Upload, File, X, Eye, Folder } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onFileUpload: (files: File[], folderPath?: string) => void;
  acceptedTypes?: string;
  maxSize?: number; // in MB
  multiple?: boolean;
}

export default function FileUpload({ 
  onFileUpload, 
  acceptedTypes = "*", 
  maxSize = 10,
  multiple = true 
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [uploadedFiles, setUploadedFiles] = useState<{ file: File; folderPath?: string }[]>([]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const items = Array.from(e.dataTransfer.items);
    const files: { file: File; folderPath?: string }[] = [];
    
    const processItems = async () => {
      for (const item of items) {
        if (item.kind === 'file') {
          const entry = item.webkitGetAsEntry();
          if (entry) {
            await processEntry(entry, '', files);
          }
        }
      }
      
      const validFiles = files.filter(({ file }) => {
        if (file.size > maxSize * 1024 * 1024) {
          alert(`File ${file.name} is too large. Maximum size is ${maxSize}MB.`);
          return false;
        }
        return true;
      });

      setUploadedFiles(prev => [...prev, ...validFiles]);
      onFileUpload(validFiles.map(f => f.file), validFiles[0]?.folderPath);

      // Simulate upload progress
      validFiles.forEach(({ file }) => {
        let progress = 0;
        const interval = setInterval(() => {
          progress += 10;
          setUploadProgress(prev => ({
            ...prev,
            [file.name]: progress
          }));
          
          if (progress >= 100) {
            clearInterval(interval);
          }
        }, 100);
      });
    };

    processItems();
  }, [maxSize, onFileUpload]);

  const processEntry = async (entry: any, path: string, files: { file: File; folderPath?: string }[]) => {
    if (entry.isFile) {
      const file = await new Promise<File>((resolve) => {
        entry.file((file: File) => resolve(file));
      });
      files.push({ file, folderPath: path });
    } else if (entry.isDirectory) {
      const reader = entry.createReader();
      const entries = await new Promise<any[]>((resolve) => {
        reader.readEntries((entries: any[]) => resolve(entries));
      });
      
      for (const childEntry of entries) {
        await processEntry(childEntry, `${path}${entry.name}/`, files);
      }
    }
  };

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const fileObjects = files.map(file => ({ file }));
    handleFiles(fileObjects);
  }, []);

  const handleFolderSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const fileObjects = files.map(file => ({ 
      file, 
      folderPath: file.webkitRelativePath.split('/').slice(0, -1).join('/') 
    }));
    handleFiles(fileObjects);
  }, []);

  const handleFiles = (fileObjects: { file: File; folderPath?: string }[]) => {
    const validFiles = fileObjects.filter(({ file }) => {
      if (file.size > maxSize * 1024 * 1024) {
        alert(`File ${file.name} is too large. Maximum size is ${maxSize}MB.`);
        return false;
      }
      return true;
    });

    setUploadedFiles(prev => [...prev, ...validFiles]);
    onFileUpload(validFiles.map(f => f.file), validFiles[0]?.folderPath);

    // Simulate upload progress
    validFiles.forEach(({ file }) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        setUploadProgress(prev => ({
          ...prev,
          [file.name]: progress
        }));
        
        if (progress >= 100) {
          clearInterval(interval);
        }
      }, 100);
    });
  };

  const removeFile = (fileName: string) => {
    setUploadedFiles(prev => prev.filter(({ file }) => file.name !== fileName));
    setUploadProgress(prev => {
      const updated = { ...prev };
      delete updated[fileName];
      return updated;
    });
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return '📄';
      case 'doc':
      case 'docx': return '📝';
      case 'xls':
      case 'xlsx': return '📊';
      case 'psd': return '🎨';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return '🖼️';
      case 'zip':
      case 'rar': return '📦';
      case 'txt': return '📄';
      case 'js':
      case 'ts':
      case 'html':
      case 'css': return '💻';
      default: return '📁';
    }
  };

  return (
    <div className="space-y-4">
      <Card
        className={cn(
          "border-2 border-dashed transition-colors cursor-pointer",
          isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 hover:border-gray-400"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="p-8 text-center">
          <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-lg font-medium text-gray-900 mb-2">
            Drop files or folders here or click to browse
          </p>
          <p className="text-sm text-gray-500 mb-4">
            Supports PDF, Word, Excel, CorelDraw, PSD, images, and complete folders
          </p>
          <p className="text-xs text-gray-400 mb-4">
            Maximum file size: {maxSize}MB
          </p>
          <div className="flex gap-2 justify-center">
            <input
              type="file"
              multiple={multiple}
              accept={acceptedTypes}
              onChange={handleFileSelect}
              className="hidden"
              id="file-upload"
            />
            <Button asChild>
              <label htmlFor="file-upload" className="cursor-pointer">
                <File className="mr-2 h-4 w-4" />
                Select Files
              </label>
            </Button>
            
            <input
              type="file"
              multiple
              webkitdirectory=""
              onChange={handleFolderSelect}
              className="hidden"
              id="folder-upload"
            />
            <Button asChild variant="outline">
              <label htmlFor="folder-upload" className="cursor-pointer">
                <Folder className="mr-2 h-4 w-4" />
                Select Folder
              </label>
            </Button>
          </div>
        </CardContent>
      </Card>

      {uploadedFiles.length > 0 && (
        <div className="space-y-2">
          <h3 className="font-medium text-gray-900">Uploaded Files</h3>
          {uploadedFiles.map(({ file, folderPath }) => (
            <Card key={`${folderPath || ''}${file.name}`} className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-2xl">{getFileIcon(file.name)}</span>
                  <div>
                    <p className="font-medium text-sm">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.size)}
                      {folderPath && ` • ${folderPath}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">
                    {uploadProgress[file.name] || 0}%
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(file.name)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {uploadProgress[file.name] && uploadProgress[file.name] < 100 && (
                <Progress value={uploadProgress[file.name]} className="mt-2" />
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}