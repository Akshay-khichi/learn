'use client';
// components/dashboard/UploadDropzone.tsx

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { toast } from 'sonner';
import { Upload, FileText, X, Loader2 } from 'lucide-react';
import { uploadDocument } from '@/app/actions/documents';

type UploadState = 'idle' | 'uploading' | 'processing';

interface UploadDropzoneProps {
  onSuccess?: () => void;
}

export function UploadDropzone({ onSuccess }: UploadDropzoneProps) {
  const router = useRouter();
  const [state, setState] = useState<UploadState>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

const onDrop = useCallback(
  (accepted: File[], rejected: FileRejection[]) => {
    setError(null);

    if (rejected.length > 0) {
      const msg = rejected[0].errors[0]?.message ?? 'Invalid file';
      setError(msg);
      return;
    }

    if (accepted.length > 0) {
      setFile(accepted[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
    disabled: state !== 'idle',
  });

  const handleUpload = async () => {
    if (!file) return;
    setState('uploading');
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    const toastId = toast.loading('Uploading PDF...');

    try {
      const result = await uploadDocument(formData);

      if (!result.success) {
        toast.error(result.error, { id: toastId });
        setError(result.error);
        setState('idle');
        return;
      }

      setState('processing');
      toast.success('PDF uploaded! AI is processing your document.', {
        id: toastId,
        description: 'Notes, flashcards, and quizzes will be ready in ~60 seconds.',
        duration: 6000,
      });

      setFile(null);
      setState('idle');
      onSuccess?.();
      router.refresh();
    } catch {
      const msg = 'Upload failed. Please try again.';
      toast.error(msg, { id: toastId });
      setError(msg);
      setState('idle');
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-3">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`
          relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200
          ${isDragActive
            ? 'border-violet-500 bg-violet-500/10'
            : 'border-white/10 hover:border-white/20 hover:bg-white/2'
          }
          ${state !== 'idle' ? 'pointer-events-none opacity-60' : ''}
        `}
      >
        <input {...getInputProps()} />

        {file ? (
          <div className="flex items-center gap-3 justify-center">
            <div className="w-10 h-10 rounded-xl bg-violet-600/20 flex items-center justify-center flex-shrink-0">
              <FileText size={18} className="text-violet-400" />
            </div>
            <div className="text-left min-w-0">
              <p className="text-sm font-medium text-primary truncate">{file.name}</p>
              <p className="text-xs text-muted">{formatBytes(file.size)}</p>
            </div>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setFile(null); setError(null); }}
              className="ml-auto w-6 h-6 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/15 transition-colors"
            >
              <X size={12} className="text-secondary" />
            </button>
          </div>
        ) : (
          <>
            <div className="w-12 h-12 rounded-xl bg-violet-600/15 flex items-center justify-center mx-auto mb-4">
              <Upload size={20} className="text-violet-400" />
            </div>
            <p className="text-sm font-medium text-primary mb-1">
              {isDragActive ? 'Drop your PDF here' : 'Drop PDF here or click to browse'}
            </p>
            <p className="text-xs text-muted">PDF only · Max 10MB</p>
          </>
        )}
      </div>

      {/* Error */}
      {error && (
        <p className="text-xs text-red-400 text-center">{error}</p>
      )}

      {/* Upload button */}
      {file && state === 'idle' && (
        <button
          onClick={handleUpload}
          className="w-full btn-primary justify-center py-3"
        >
          <Upload size={15} />
          Upload & Process
        </button>
      )}

      {state === 'uploading' && (
        <div className="flex items-center justify-center gap-2 py-3 text-sm text-secondary">
          <Loader2 size={15} className="animate-spin text-violet-400" />
          Uploading...
        </div>
      )}

      {state === 'processing' && (
        <div className="flex items-center justify-center gap-2 py-3 text-sm text-secondary">
          <Loader2 size={15} className="animate-spin text-violet-400" />
          AI processing document...
        </div>
      )}
    </div>
  );
}
