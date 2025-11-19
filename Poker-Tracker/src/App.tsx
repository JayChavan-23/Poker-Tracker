import { useState, useMemo } from 'react';
import ViewToggle from './components/ViewToggle';
import FilterSidebar from './components/FilterSidebar';
import StatsView from './components/StatsView';
import ImportView from './components/ImportView';
import type { FileDetails, ParsedHand, FilterOptions } from './types/handHistory';
import { parseHandHistory } from './utils/handParser';
import { calculateStats } from './utils/statsCalculator';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState<'import' | 'stats'>('stats');
  const [hasData, setHasData] = useState(false);
  const [fileDetails, setFileDetails] = useState<FileDetails[]>([]);
  const [parsedHands, setParsedHands] = useState<ParsedHand[]>([]);
  const [filters, setFilters] = useState<FilterOptions>({
    holeCards: '',
    position: '',
    playerCount: '',
    playerId: '',
    blindStakes: '',
  });

  const handleFileUpload = async (files: FileList, details: FileDetails[]) => {
    setFileDetails(details);
    
    // Parse all hand histories
    const allHands: ParsedHand[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
        try {
          const text = await file.text();
          const hands = parseHandHistory(text);
          allHands.push(...hands);
        } catch (error) {
          console.error(`Error parsing file ${file.name}:`, error);
        }
      }
    }
    
    setParsedHands(allHands);
    setHasData(allHands.length > 0);
    setCurrentView('stats');
  };

  // Get unique stakes from parsed hands
  const availableStakes = useMemo(() => {
    const stakesSet = new Set<string>();
    parsedHands.forEach(hand => {
      if (hand.stakes) {
        stakesSet.add(hand.stakes);
      }
    });
    return Array.from(stakesSet).sort();
  }, [parsedHands]);

  // Calculate stats based on filtered hands
  const stats = useMemo(() => {
    return calculateStats(parsedHands, filters);
  }, [parsedHands, filters]);

  const handleFilterChange = (filterType: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [filterType]: value,
    }));
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">Poker Tracker</h1>
        <ViewToggle currentView={currentView} onViewChange={setCurrentView} />
      </header>
      
      <div className="app-content">
        {currentView === 'stats' && (
          <>
            <FilterSidebar 
              filters={filters} 
              onFilterChange={handleFilterChange}
              availableStakes={availableStakes}
            />
            <StatsView 
              hasData={hasData} 
              fileDetails={fileDetails}
              stats={stats}
            />
          </>
        )}
        {currentView === 'import' && (
          <ImportView onFileUpload={handleFileUpload} />
        )}
      </div>
    </div>
  );
}

export default App;
