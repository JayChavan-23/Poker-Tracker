import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { PokerStats } from '../types/handHistory';
import './PokerCharts.css';

interface PokerChartsProps {
  stats: PokerStats;
}

export default function PokerCharts({ stats }: PokerChartsProps) {
  const frequencyData = [
    { name: 'VPIP', value: stats.vpip },
    { name: 'PFR', value: stats.pfr },
    { name: '3Bet', value: stats.threeBetFreq },
    { name: '4Bet', value: stats.fourBetFreq },
    { name: 'CBet', value: stats.cbetFreq },
  ];

  const sizingData = [
    { name: '3Bet Size', value: stats.threeBetSize },
    { name: 'CBet Size', value: stats.cbetSize },
  ];

  const profitData = [
    { name: 'P/L', value: stats.profitLoss, color: stats.profitLoss >= 0 ? '#4ade80' : '#f87171' },
    { name: 'All-in EV', value: stats.allInEV, color: stats.allInEV >= 0 ? '#4ade80' : '#f87171' },
  ];

  const streetData = [
    { name: 'Saw Flop', value: stats.sawFlop },
    { name: 'Saw Turn', value: stats.sawTurn },
    { name: 'Saw River', value: stats.sawRiver },
    { name: 'WTSD', value: stats.wtsd },
  ];

  const showdownData = [
    { name: 'WTSD', value: stats.wtsd },
    { name: 'WSD', value: stats.wsd },
  ];

  return (
    <div className="poker-charts">
      <h2 className="charts-title">Statistics Charts</h2>
      
      <div className="charts-grid">
        {/* Frequency Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Frequencies (%)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={frequencyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
              <Bar dataKey="value" fill="#646cff" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sizing Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Bet Sizing ($)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={sizingData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
              <Bar dataKey="value" fill="#535bf2" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Profit/Loss Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Profit/Loss & EV ($)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={profitData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} />
              <Bar dataKey="value">
                {profitData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Street Progression Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Street Progression (%)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={streetData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
              <Bar dataKey="value" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Showdown Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Showdown Stats (%)</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={showdownData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
              <Bar dataKey="value" fill="#ec4899" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

