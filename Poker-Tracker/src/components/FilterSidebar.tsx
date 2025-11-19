import type { FilterOptions } from '../types/handHistory';
import './FilterSidebar.css';

interface FilterSidebarProps {
  filters: FilterOptions;
  onFilterChange: (filterType: string, value: string) => void;
  availableStakes: string[];
}

export default function FilterSidebar({ filters, onFilterChange, availableStakes }: FilterSidebarProps) {
  const positions = [
    { value: '', label: 'All' },
    { value: 'UTG', label: 'Under The Gun' },
    { value: 'UTG+1', label: 'Under The Gun +1' },
    { value: 'UTG+2', label: 'Under The Gun +2' },
    { value: 'UTG+3', label: 'Under The Gun +3' },
    { value: 'BTN', label: 'Button' },
    { value: 'SB', label: 'Small Blind' },
    { value: 'BB', label: 'Big Blind' },
  ];
  const playerCounts = ['All', '2', '3', '4', '5', '6', '7', '8', '9', '10'];

  return (
    <div className="filter-sidebar">
      <h2 className="filter-title">Filters</h2>
      
      <div className="filter-group">
        <label className="filter-label">Hole Cards</label>
        <input
          type="text"
          className="filter-input"
          placeholder="e.g., AA, AKs, 22"
          value={filters.holeCards}
          onChange={(e) => onFilterChange('holeCards', e.target.value)}
        />
        <small className="filter-hint">Enter specific hole cards (e.g., AA, AK, 22)</small>
      </div>

      <div className="filter-group">
        <label className="filter-label">Position</label>
        <div className="position-buttons">
          {positions.map((pos) => (
            <button
              key={pos.value}
              className={`position-btn ${filters.position === pos.value ? 'active' : ''}`}
              onClick={() => onFilterChange('position', pos.value)}
            >
              {pos.label}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <label className="filter-label">Player Count</label>
        <select
          className="filter-select"
          value={filters.playerCount}
          onChange={(e) => onFilterChange('playerCount', e.target.value)}
        >
          {playerCounts.map((count) => (
            <option key={count} value={count === 'All' ? '' : count}>
              {count}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label className="filter-label">Blind Stakes</label>
        <select
          className="filter-select"
          value={filters.blindStakes}
          onChange={(e) => onFilterChange('blindStakes', e.target.value)}
        >
          <option value="">All</option>
          {availableStakes.map((stake) => (
            <option key={stake} value={stake}>
              {stake}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

