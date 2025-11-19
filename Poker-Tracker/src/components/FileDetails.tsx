import type { FileDetails } from '../types/handHistory';
import { formatFileSize, formatDate } from '../utils/fileParser';
import './FileDetails.css';

interface FileDetailsProps {
  fileDetails: FileDetails | null;
}

export default function FileDetailsComponent({ fileDetails }: FileDetailsProps) {
  if (!fileDetails) {
    return null;
  }

  return (
    <div className="file-details">
      <h2 className="details-title">File Details</h2>
      
      <div className="details-grid">
        <div className="detail-item">
          <span className="detail-label">File Name</span>
          <span className="detail-value">{fileDetails.fileName}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">File Size</span>
          <span className="detail-value">{formatFileSize(fileDetails.fileSize)}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Total Hands</span>
          <span className="detail-value">{fileDetails.handCount.toLocaleString()}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Stakes</span>
          <span className="detail-value">{fileDetails.stakes || 'N/A'}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Table Type</span>
          <span className="detail-value">{fileDetails.tableType || 'N/A'}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Total Players</span>
          <span className="detail-value">{fileDetails.totalPlayers}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Start Date</span>
          <span className="detail-value">{formatDate(fileDetails.dateRange.start)}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">End Date</span>
          <span className="detail-value">{formatDate(fileDetails.dateRange.end)}</span>
        </div>
        
        <div className="detail-item">
          <span className="detail-label">Upload Date</span>
          <span className="detail-value">{formatDate(fileDetails.uploadDate)}</span>
        </div>
      </div>
    </div>
  );
}

