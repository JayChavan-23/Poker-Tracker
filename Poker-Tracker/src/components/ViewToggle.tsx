import './ViewToggle.css';

interface ViewToggleProps {
  currentView: 'import' | 'stats';
  onViewChange: (view: 'import' | 'stats') => void;
}

export default function ViewToggle({ currentView, onViewChange }: ViewToggleProps) {
  return (
    <div className="view-toggle">
      <button
        className={`toggle-btn ${currentView === 'import' ? 'active' : ''}`}
        onClick={() => onViewChange('import')}
      >
        Import Files
      </button>
      <button
        className={`toggle-btn ${currentView === 'stats' ? 'active' : ''}`}
        onClick={() => onViewChange('stats')}
      >
        View Stats
      </button>
    </div>
  );
}

