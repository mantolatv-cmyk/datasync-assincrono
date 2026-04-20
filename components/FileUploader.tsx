'use client';

import React, { useState, useRef, useCallback } from 'react';
import type { DocumentType } from '@/lib/firestore-schema';
import { DOCUMENT_LABELS } from '@/lib/firestore-schema';

interface FileUploaderProps {
  docType: DocumentType;
  onUpload: (docType: DocumentType, file: File) => Promise<void>;
  uploaded: boolean;
  fileName?: string;
}

export default function FileUploader({ docType, onUpload, uploaded, fileName }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const info = DOCUMENT_LABELS[docType];

  const handleFile = useCallback(async (file: File) => {
    // Validate file type
    if (file.type !== 'application/pdf') {
      setError('Apenas arquivos PDF são aceitos.');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('O arquivo excede o tamanho máximo de 10MB.');
      return;
    }

    setError(null);
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + Math.random() * 20;
      });
    }, 200);

    try {
      await onUpload(docType, file);
      setUploadProgress(100);
    } catch {
      setError('Erro ao enviar o arquivo. Tente novamente.');
    } finally {
      clearInterval(progressInterval);
      setIsUploading(false);
    }
  }, [docType, onUpload]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleClick = () => {
    if (!uploaded && !isUploading) {
      fileInputRef.current?.click();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div
      className={`upload-zone ${isDragging ? 'dragging' : ''} ${uploaded ? 'uploaded' : ''} ${error ? 'error' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleClick}
      id={`upload-zone-${docType}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf"
        onChange={handleInputChange}
        style={{ display: 'none' }}
        id={`file-input-${docType}`}
      />

      {/* Icon */}
      <div className="upload-icon">
        {uploaded ? '✅' : isUploading ? '⏳' : '📄'}
      </div>

      {/* Label */}
      <div className="upload-label">{info.label}</div>
      <div className="upload-hint">
        {uploaded
          ? `✓ ${fileName} enviado com sucesso`
          : isUploading
            ? 'Enviando arquivo...'
            : info.description
        }
      </div>

      {/* Upload Hint */}
      {!uploaded && !isUploading && (
        <div className="upload-hint" style={{ marginTop: '12px', color: 'var(--accent-primary)' }}>
          Arraste o PDF aqui ou clique para selecionar
        </div>
      )}

      {/* Progress Bar */}
      {isUploading && (
        <div className="upload-progress">
          <div
            className="upload-progress-bar"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {/* File Size */}
      {uploaded && fileName && (
        <div className="upload-hint" style={{ marginTop: '8px' }}>
          PDF • Verificado
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="form-error" style={{ marginTop: '8px' }}>
          ⚠ {error}
        </div>
      )}
    </div>
  );
}
