import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, CheckCircle, XCircle, AlertCircle, Loader, FileImage, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../components/Toast';

function UploadPage() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const { user } = useAuth();
  const { success, error: showError } = useToast();

  // Handle file drop
  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    // Handle accepted files
    const newFiles = acceptedFiles.map(file => ({
      id: Date.now() + Math.random(),
      file,
      preview: URL.createObjectURL(file),
      status: 'pending', // 'pending' | 'uploading' | 'success' | 'error'
      progress: 0,
      error: null,
      result: null
    }));

    setFiles(prev => [...prev, ...newFiles]);

    // Handle rejected files
    if (rejectedFiles.length > 0) {
      rejectedFiles.forEach(rejected => {
        const reason = rejected.errors[0]?.message || 'File rejected';
        showError(`${rejected.file.name}: ${reason}`);
      });
    }
  }, [showError]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    multiple: true,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: uploading
  });

  // Remove a file from queue
  const removeFile = (fileId) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === fileId);
      if (file?.preview) {
        URL.revokeObjectURL(file.preview);
      }
      return prev.filter(f => f.id !== fileId);
    });
  };

  // Upload a single file
  const uploadFile = async (fileItem) => {
    try {
      // Update status to uploading
      setFiles(prev => prev.map(f => 
        f.id === fileItem.id 
          ? { ...f, status: 'uploading', progress: 0 }
          : f
      ));

      const response = await api.uploadWardrobeItem(
        fileItem.file,
        (progress) => {
          setFiles(prev => prev.map(f =>
            f.id === fileItem.id
              ? { ...f, progress }
              : f
          ));
        }
      );

      // Update status to success
      setFiles(prev => prev.map(f =>
        f.id === fileItem.id
          ? { ...f, status: 'success', progress: 100, result: response.data }
          : f
      ));

      return { success: true, data: response.data };
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message || 'Upload failed';
      
      setFiles(prev => prev.map(f =>
        f.id === fileItem.id
          ? { ...f, status: 'error', error: errorMsg }
          : f
      ));

      return { success: false, error: errorMsg };
    }
  };

  // Upload all pending files
  const handleUploadAll = async () => {
    const pendingFiles = files.filter(f => f.status === 'pending');
    
    if (pendingFiles.length === 0) {
      showError('No files to upload');
      return;
    }

    setUploading(true);
    let successCount = 0; // Local counter to track ACTUAL successes

    try {
      // Upload sequentially to avoid overwhelming the server
      for (const file of pendingFiles) {
        const result = await uploadFile(file); // uploadFile returns { success: true/false }
        if (result.success) {
          successCount++;
        }
      }

      if (successCount > 0) {
        success(`Successfully uploaded ${successCount} item(s)!`);
      } else {
        showError('Uploads failed. Please check the errors below.');
      }
    } catch (err) {
      console.error('Upload batch error:', err);
    } finally {
      setUploading(false);
    }
  };

  // Clear completed uploads
  const clearCompleted = () => {
    setFiles(prev => {
      // Revoke URLs for completed files
      prev.filter(f => f.status === 'success' || f.status === 'error')
        .forEach(f => {
          if (f.preview) URL.revokeObjectURL(f.preview);
        });
      
      return prev.filter(f => f.status === 'pending' || f.status === 'uploading');
    });
  };

  const pendingCount = files.filter(f => f.status === 'pending').length;
  const successCount = files.filter(f => f.status === 'success').length;
  const errorCount = files.filter(f => f.status === 'error').length;

  return (
    <div className="max-w-6xl mx-auto animate-fade-in-up">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-4xl text-text-primary mb-2">Smart Uploader</h1>
        <p className="text-text-secondary font-light">
          Upload your clothing images. Our AI will analyze and categorize them automatically.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Upload Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`
              relative border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-300
              ${isDragActive && !isDragReject ? 'border-accent bg-accent/5 scale-[1.02]' : ''}
              ${isDragReject ? 'border-red-500 bg-red-50/5' : ''}
              ${!isDragActive && !isDragReject ? 'border-border-color hover:border-accent/50 hover:bg-accent/5' : ''}
              ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            <input {...getInputProps()} />
            
            <div className="flex flex-col items-center">
              <div className={`
                w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-all
                ${isDragActive ? 'bg-accent/20 scale-110' : 'bg-accent/10'}
              `}>
                {uploading ? (
                  <Loader className="w-8 h-8 text-accent animate-spin" />
                ) : (
                  <Upload className="w-8 h-8 text-accent" />
                )}
              </div>

              <p className="font-semibold text-text-primary mb-2">
                {isDragActive
                  ? 'Drop your files here...'
                  : 'Drag & drop images or click to browse'
                }
              </p>
              
              <p className="text-sm text-text-muted font-light mb-4">
                Supports: JPG, PNG, WEBP • Max 10MB per file
              </p>

              <div className="flex items-center gap-2 text-xs text-text-muted">
                <Sparkles className="w-4 h-4" />
                <span>AI-powered analysis included</span>
              </div>
            </div>
          </div>

          {/* Upload Queue */}
          {files.length > 0 && (
            <div className="bg-surface/50 border border-border-color rounded-lg overflow-hidden">
              {/* Queue Header */}
              <div className="px-4 py-3 border-b border-border-color flex items-center justify-between bg-background-alt">
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-text-primary font-medium">
                    {files.length} file{files.length !== 1 ? 's' : ''}
                  </span>
                  {successCount > 0 && (
                    <span className="text-green-500">✓ {successCount} uploaded</span>
                  )}
                  {errorCount > 0 && (
                    <span className="text-red-500">✗ {errorCount} failed</span>
                  )}
                </div>

                <div className="flex gap-2">
                  {(successCount > 0 || errorCount > 0) && (
                    <button
                      onClick={clearCompleted}
                      disabled={uploading}
                      className="text-xs text-text-muted hover:text-accent transition-colors disabled:opacity-50"
                    >
                      Clear completed
                    </button>
                  )}
                  
                  {pendingCount > 0 && (
                    <button
                      onClick={handleUploadAll}
                      disabled={uploading}
                      className="px-4 py-1 bg-accent hover:bg-accent-dark text-background text-xs tracking-wider uppercase transition-all disabled:opacity-50"
                    >
                      {uploading ? 'Uploading...' : `Upload ${pendingCount}`}
                    </button>
                  )}
                </div>
              </div>

              {/* File List */}
              <div className="max-h-96 overflow-y-auto">
                {files.map((fileItem) => (
                  <FileUploadItem
                    key={fileItem.id}
                    fileItem={fileItem}
                    onRemove={() => removeFile(fileItem.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Tips Sidebar */}
        <div className="space-y-6">
          {/* Upload Tips */}
          <div className="bg-surface/50 border border-border-color rounded-lg p-6">
            <h3 className="font-serif text-xl text-text-primary mb-4 flex items-center gap-2">
              <FileImage className="w-5 h-5 text-accent" />
              Best Practices
            </h3>
            <ul className="space-y-4">
              <TipItem
                icon="✓"
                title="Clear Photos"
                description="Well-lit images help AI identify details accurately"
              />
              <TipItem
                icon="✓"
                title="One Item Per Photo"
                description="Single clothing pieces work best for analysis"
              />
              <TipItem
                icon="✓"
                title="Simple Background"
                description="Plain backgrounds prevent AI confusion"
              />
              <TipItem
                icon="✓"
                title="Flat Lay or Hanger"
                description="Lay items flat or hang for best results"
              />
            </ul>
          </div>

          {/* Stats Card */}
          {user && (
            <div className="bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 rounded-lg p-6">
              <h3 className="font-serif text-lg text-text-primary mb-3">Your Activity</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Total Uploads</span>
                  <span className="font-medium text-text-primary">{successCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">In Progress</span>
                  <span className="font-medium text-text-primary">{pendingCount}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// File Upload Item Component
function FileUploadItem({ fileItem, onRemove }) {
  const statusIcons = {
    pending: <AlertCircle className="w-5 h-5 text-blue-500" />,
    uploading: <Loader className="w-5 h-5 text-accent animate-spin" />,
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
    error: <XCircle className="w-5 h-5 text-red-500" />
  };

  return (
    <div className="px-4 py-3 border-b border-border-color last:border-b-0 hover:bg-accent/5 transition-colors">
      <div className="flex items-center gap-3">
        {/* Preview */}
        <img
          src={fileItem.preview}
          alt="Preview"
          className="w-12 h-12 object-cover rounded border border-border-color"
        />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-text-primary font-medium truncate">
            {fileItem.file.name}
          </p>
          <p className="text-xs text-text-muted">
            {(fileItem.file.size / 1024).toFixed(1)} KB
          </p>

          {/* Progress Bar */}
          {fileItem.status === 'uploading' && (
            <div className="mt-2 h-1 bg-neutral-light rounded-full overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${fileItem.progress}%` }}
              />
            </div>
          )}

          {/* Error Message */}
          {fileItem.status === 'error' && (
            <p className="text-xs text-red-500 mt-1">{fileItem.error}</p>
          )}

          {/* Success Message */}
          {fileItem.status === 'success' && fileItem.result?.message && (
            <p className="text-xs text-green-500 mt-1">{fileItem.result.message}</p>
          )}
        </div>

        {/* Status Icon */}
        <div className="flex items-center gap-2">
          {statusIcons[fileItem.status]}
          
          {fileItem.status !== 'uploading' && (
            <button
              onClick={onRemove}
              className="p-1 text-text-muted hover:text-red-500 transition-colors"
              title="Remove"
            >
              <XCircle className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Tip Item Component
function TipItem({ icon, title, description }) {
  return (
    <li className="flex items-start gap-3">
      <span className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full bg-accent/10 text-accent text-sm">
        {icon}
      </span>
      <div>
        <h4 className="font-medium text-text-primary text-sm">{title}</h4>
        <p className="text-xs text-text-secondary font-light leading-relaxed mt-0.5">
          {description}
        </p>
      </div>
    </li>
  );
}

export default UploadPage;