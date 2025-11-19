import PokerCharts from './PokerCharts';
import type { FileDetails, PokerStats } from '../types/handHistory';
import './StatsView.css';

interface StatsViewProps {
  hasData: boolean;
  fileDetails: FileDetails[];
  stats: PokerStats;
}

export default function StatsView({ hasData, fileDetails, stats }: StatsViewProps) {
  if (!hasData) {
    return (
      <div className="stats-view empty">
        <div className="empty-state">
          <h2>No Data Available</h2>
          <p>Import file to view stats</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (value: number) => {
    return value >= 0 ? `$${value.toFixed(2)}` : `-$${Math.abs(value).toFixed(2)}`;
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="stats-view">
      <div className="stats-info">
        <p className="stats-hands">Total Hands: {stats.totalHands.toLocaleString()}</p>
      </div>
      
      <PokerCharts stats={stats} />
      
      <div className="stats-grid">
        {/* Pre-Flop Stats */}
        <div className="stat-section">
          <h3 className="stat-section-title">Pre-Flop Stats</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">VPIP</div>
              <div className="stat-value">{formatPercentage(stats.vpip)}</div>
              <div className="stat-description">Voluntarily Put In Pot</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">PFR</div>
              <div className="stat-value">{formatPercentage(stats.pfr)}</div>
              <div className="stat-description">Pre-Flop Raise</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">3Bet Frequency</div>
              <div className="stat-value">{formatPercentage(stats.threeBetFreq)}</div>
              <div className="stat-description">Three-Bet Frequency</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">3Bet Sizing</div>
              <div className="stat-value">{formatCurrency(stats.threeBetSize)}</div>
              <div className="stat-description">Average Three-Bet Size</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">4Bet Frequency</div>
              <div className="stat-value">{formatPercentage(stats.fourBetFreq)}</div>
              <div className="stat-description">Four-Bet Frequency</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">Fold to 3Bet</div>
              <div className="stat-value">{formatPercentage(stats.foldTo3Bet)}</div>
              <div className="stat-description">Fold to 3Bet %</div>
            </div>
          </div>
        </div>

        {/* Post-Flop Stats */}
        <div className="stat-section">
          <h3 className="stat-section-title">Post-Flop Stats</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">CBet Frequency</div>
              <div className="stat-value">{formatPercentage(stats.cbetFreq)}</div>
              <div className="stat-description">Continuation Bet Frequency</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">CBet Sizing</div>
              <div className="stat-value">{formatCurrency(stats.cbetSize)}</div>
              <div className="stat-description">Average CBet Size</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">Fold to CBet</div>
              <div className="stat-value">{formatPercentage(stats.foldToCBet)}</div>
              <div className="stat-description">Fold to CBet %</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">Saw Flop</div>
              <div className="stat-value">{formatPercentage(stats.sawFlop)}</div>
              <div className="stat-description">Saw Flop %</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">Saw Turn</div>
              <div className="stat-value">{formatPercentage(stats.sawTurn)}</div>
              <div className="stat-description">Saw Turn %</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">Saw River</div>
              <div className="stat-value">{formatPercentage(stats.sawRiver)}</div>
              <div className="stat-description">Saw River %</div>
            </div>
          </div>
        </div>

        {/* Showdown Stats */}
        <div className="stat-section">
          <h3 className="stat-section-title">Showdown Stats</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">WTSD</div>
              <div className="stat-value">{formatPercentage(stats.wtsd)}</div>
              <div className="stat-description">Went to Showdown %</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">WSD</div>
              <div className="stat-value">{formatPercentage(stats.wsd)}</div>
              <div className="stat-description">Won at Showdown %</div>
            </div>
          </div>
        </div>

        {/* Steal & All-In Stats */}
        <div className="stat-section">
          <h3 className="stat-section-title">Steal & All-In Stats</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Steal Attempts</div>
              <div className="stat-value">{stats.stealAttempts}</div>
              <div className="stat-description">Total Steal Attempts</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">Steal Success</div>
              <div className="stat-value">{formatPercentage(stats.stealSuccess)}</div>
              <div className="stat-description">Steal Success Rate</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">All-In Frequency</div>
              <div className="stat-value">{formatPercentage(stats.allInFreq)}</div>
              <div className="stat-description">All-In Frequency %</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">All-In Win Rate</div>
              <div className="stat-value">{formatPercentage(stats.allInWinRate)}</div>
              <div className="stat-description">All-In Win Rate %</div>
            </div>
          </div>
        </div>

        {/* Profit/Loss Stats */}
        <div className="stat-section">
          <h3 className="stat-section-title">Profit/Loss</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Profit/Loss</div>
              <div className={`stat-value ${stats.profitLoss >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(stats.profitLoss)}
              </div>
              <div className="stat-description">Total Profit/Loss</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-label">All-in EV</div>
              <div className={`stat-value ${stats.allInEV >= 0 ? 'positive' : 'negative'}`}>
                {formatCurrency(stats.allInEV)}
              </div>
              <div className="stat-description">All-in Expected Value</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

