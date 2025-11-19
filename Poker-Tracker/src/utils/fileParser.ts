import type { FileDetails, ParsedHand } from '../types/handHistory';

export async function parseHandHistoryFile(file: File): Promise<FileDetails> {
  const text = await file.text();
  const lines = text.split('\n');
  
  let handCount = 0;
  let stakes: string | null = null;
  let tableType: string | null = null;
  const dates: string[] = [];
  const allPlayers = new Set<string>();
  
  // Parse each hand
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Check for hand start
    if (line.startsWith('Ignition Hand #')) {
      handCount++;
      
      // Extract timestamp from hand header
      const timestampMatch = line.match(/- (\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})/);
      if (timestampMatch) {
        dates.push(timestampMatch[1]);
      }
    }
    
    // Extract stakes from table info
    if (line.startsWith('Table Info:') && !stakes) {
      const stakesMatch = line.match(/Stakes: (.+)/);
      if (stakesMatch) {
        stakes = stakesMatch[1];
      }
      
      // Extract table type (6 max, etc.)
      const typeMatch = line.match(/Type: (.+?),/);
      if (typeMatch) {
        tableType = typeMatch[1];
      }
    }
    
    // Extract players from seat info
    if (line.startsWith('Seat ')) {
      const seatMatch = line.match(/Seat \d+: (.+?) \(\$/);
      if (seatMatch) {
        allPlayers.add(seatMatch[1]);
      }
    }
  }
  
  // Get date range
  const sortedDates = dates.sort();
  const startDate = sortedDates.length > 0 ? sortedDates[0] : null;
  const endDate = sortedDates.length > 0 ? sortedDates[sortedDates.length - 1] : null;
  
  return {
    fileName: file.name,
    fileSize: file.size,
    handCount,
    dateRange: {
      start: startDate,
      end: endDate,
    },
    stakes,
    tableType,
    totalPlayers: allPlayers.size,
    uploadDate: new Date().toISOString(),
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

export function formatDate(dateString: string | null): string {
  if (!dateString) return 'N/A';
  try {
    // Handle ISO format or Ignition format (YYYY-MM-DD HH:MM:SS)
    let date: Date;
    if (dateString.includes('T')) {
      // ISO format
      date = new Date(dateString);
    } else {
      // Ignition format: "2025-06-15 07:03:15"
      date = new Date(dateString.replace(' ', 'T'));
    }
    return date.toLocaleString();
  } catch {
    return dateString;
  }
}

