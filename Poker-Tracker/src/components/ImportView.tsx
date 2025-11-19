import { useRef, useState } from 'react';
import { parseHandHistoryFile } from '../utils/fileParser';
import type { FileDetails } from '../types/handHistory';
import './ImportView.css';

interface ImportViewProps {
  onFileUpload: (files: FileList, fileDetails: FileDetails[]) => void;
}

export default function ImportView({ onFileUpload }: ImportViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const processFiles = async (files: FileList) => {
    setIsProcessing(true);
    const details: FileDetails[] = [];
    
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
          const detail = await parseHandHistoryFile(file);
          details.push(detail);
        }
      }
      
      onFileUpload(files, details);
    } catch (error) {
      console.error('Error processing files:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await processFiles(files);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processFiles(e.target.files);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="import-view">
      <div
        className={`upload-area ${isProcessing ? 'processing' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={handleClick}
      >
        <div className="upload-content">
          {isProcessing ? (
            <>
              <div className="spinner"></div>
              <p>Processing files...</p>
            </>
          ) : (
            <>
              <svg
                className="upload-icon"
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <p>Drop files here or click to browse</p>
            </>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".txt"
          multiple
          onChange={handleFileSelect}
          className="file-input"
          disabled={isProcessing}
        />
      </div>
    </div>
  );
}

