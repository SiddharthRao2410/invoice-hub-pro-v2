import { useState, useRef, ChangeEvent, DragEvent } from 'react';
import { Upload, File, CheckCircle, AlertCircle, X } from 'lucide-react';
import { uploadInvoice } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface UploadState {
  status: 'idle' | 'uploading' | 'success' | 'error';
  progress: number;
  file: File | null;
  message: string;
}

interface FileUploadProps {
  onUploadComplete?: (file: File) => void;
}

export function FileUpload({ onUploadComplete }: FileUploadProps) {
  const [uploadState, setUploadState] = useState<UploadState>({
    status: 'idle',
    progress: 0,
    file: null,
    message: '',
  });

  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (file: File) => {
    if (file.type !== 'application/pdf') {
      setUploadState({
        status: 'error',
        progress: 0,
        file: null,
        message: 'Only PDF files are allowed',
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadState({
        status: 'error',
        progress: 0,
        file: null,
        message: 'File size must be less than 10MB',
      });
      return;
    }

    setUploadState({
      status: 'idle',
      progress: 0,
      file,
      message: '',
    });
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleUpload = async () => {
    if (!uploadState.file) return;

    setUploadState((prev) => ({
      ...prev,
      status: 'uploading',
      progress: 0,
    }));

    const result = await uploadInvoice(uploadState.file, (progress) => {
      setUploadState((prev) => ({
        ...prev,
        progress,
      }));
    });

    if (result.success) {
      setUploadState((prev) => ({
        ...prev,
        status: 'success',
        message: `Invoice "${result.data?.filename}" uploaded successfully!`,
      }));

      // 🔥 Call parent if provided
      if (onUploadComplete) {
        onUploadComplete(uploadState.file);
      }

    } else {
      setUploadState((prev) => ({
        ...prev,
        status: 'error',
        message: result.error || 'Upload failed',
      }));
    }
  };

  const handleReset = () => {
    setUploadState({
      status: 'idle',
      progress: 0,
      file: null,
      message: '',
    });

    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Drop zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all ${
          isDragging
            ? 'border-primary bg-primary/5'
            : uploadState.status === 'success'
            ? 'border-success bg-success/5'
            : uploadState.status === 'error'
            ? 'border-destructive bg-destructive/5'
            : 'border-border hover:border-primary hover:bg-muted/50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleInputChange}
          className="hidden"
        />

        {uploadState.status === 'success' ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <CheckCircle className="h-8 w-8 text-success" />
            </div>
            <div>
              <p className="text-lg font-medium text-foreground">Upload Complete!</p>
              <p className="text-sm text-muted-foreground">{uploadState.message}</p>
            </div>
          </div>
        ) : uploadState.status === 'error' ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <div>
              <p className="text-lg font-medium text-foreground">Upload Failed</p>
              <p className="text-sm text-destructive">{uploadState.message}</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="text-lg font-medium text-foreground">
                {uploadState.file ? uploadState.file.name : 'Drop your invoice here'}
              </p>
              <p className="text-sm text-muted-foreground">
                {uploadState.file
                  ? `${(uploadState.file.size / 1024 / 1024).toFixed(2)} MB`
                  : 'PDF files only, max 10MB'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Progress */}
      {uploadState.status === 'uploading' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Uploading...</span>
            <span className="font-medium">{Math.round(uploadState.progress)}%</span>
          </div>
          <Progress value={uploadState.progress} className="h-2" />
        </div>
      )}

      {/* File Info */}
      {uploadState.file && uploadState.status === 'idle' && (
        <div className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <File className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{uploadState.file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(uploadState.file.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleReset();
            }}
            className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        {uploadState.status === 'idle' && uploadState.file && (
          <Button onClick={handleUpload} className="flex-1">
            <Upload className="mr-2 h-4 w-4" />
            Upload Invoice
          </Button>
        )}
        {(uploadState.status === 'success' || uploadState.status === 'error') && (
          <Button onClick={handleReset} variant="outline" className="flex-1">
            Upload Another
          </Button>
        )}
      </div>
    </div>
  );
}