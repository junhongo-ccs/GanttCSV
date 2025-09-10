import React, { useRef, useState, useCallback } from 'react';

interface FileUploadProps {
  onFileUploaded: (file: File, content: string) => void;
  onProcessing: (isProcessing: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export default function FileUpload({ 
  onFileUploaded, 
  onProcessing, 
  disabled = false, 
  className = '' 
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const triggerFileInput = useCallback(() => {
    if (disabled) return;
    fileInputRef.current?.click();
  }, [disabled]);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    if (disabled) return;
    event.preventDefault();
    setIsDragOver(true);
    event.dataTransfer.dropEffect = 'copy';
  }, [disabled]);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    if (disabled) return;
    event.preventDefault();
    setIsDragOver(false);
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [disabled]);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    
    const files = event.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  }, [disabled]);

  const processFile = async (file: File) => {
    if (!file.name.endsWith('.csv') && file.type !== 'text/csv') {
      throw new Error('Please select a valid CSV file');
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error('File size must be less than 10MB');
    }

    try {
      onProcessing(true);
      
      const content = await readFileAsText(file);
      onFileUploaded(file, content);
      
    } catch (error) {
      onProcessing(false);
      throw error;
    }
  };

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  return (
    <div className={`bg-card rounded-lg border border-border p-6 shadow-sm ${className}`}>
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-foreground mb-2">Upload CSV File</h2>
        <p className="text-sm text-muted-foreground">
          Upload a CSV file containing your project tasks with columns for Task Name, Start Date, End Date, and optionally Progress and Dependencies.
        </p>
      </div>
      
      <div 
        className={`upload-zone border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-300 ${
          isDragOver 
            ? 'border-primary bg-primary/5 scale-102' 
            : disabled 
              ? 'opacity-50 cursor-not-allowed border-border' 
              : 'border-border hover:border-primary hover:bg-primary/2'
        }`}
        onClick={triggerFileInput}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="upload-zone"
      >
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
            <i className="fas fa-cloud-upload-alt text-2xl text-muted-foreground"></i>
          </div>
          <div className="space-y-2">
            <p className="text-lg font-medium text-foreground">Drop CSV file here or click to browse</p>
            <p className="text-sm text-muted-foreground">Supports .csv files up to 10MB</p>
          </div>
          <button 
            disabled={disabled}
            className={`inline-flex items-center px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md transition-colors ${
              disabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-primary/90'
            }`}
            data-testid="button-choose-file"
          >
            <i className="fas fa-folder-open mr-2"></i>
            Choose File
          </button>
        </div>
        <input 
          ref={fileInputRef}
          type="file" 
          accept=".csv" 
          className="hidden" 
          onChange={handleFileSelect}
          data-testid="input-file"
        />
      </div>

      <div className="mt-6 p-4 bg-muted/50 rounded-lg">
        <h3 className="text-sm font-medium text-foreground mb-2">Expected CSV Format:</h3>
        <div className="bg-card border border-border rounded text-sm font-mono overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Task Name</th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Start Date</th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">End Date</th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Progress</th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-muted-foreground">Dependencies</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border">
                <td className="px-3 py-2 text-xs">Project Planning</td>
                <td className="px-3 py-2 text-xs">2024-01-01</td>
                <td className="px-3 py-2 text-xs">2024-01-15</td>
                <td className="px-3 py-2 text-xs">100</td>
                <td className="px-3 py-2 text-xs">-</td>
              </tr>
              <tr className="border-t border-border">
                <td className="px-3 py-2 text-xs">Development</td>
                <td className="px-3 py-2 text-xs">2024-01-16</td>
                <td className="px-3 py-2 text-xs">2024-03-15</td>
                <td className="px-3 py-2 text-xs">75</td>
                <td className="px-3 py-2 text-xs">Project Planning</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}